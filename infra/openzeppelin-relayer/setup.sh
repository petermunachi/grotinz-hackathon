#!/usr/bin/env bash
# Bootstrap OpenZeppelin Relayer for local Polygon dev.
# Usage: from infra/openzeppelin-relayer: ./setup.sh
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR"

OZ_RELAYER_REPO="https://github.com/OpenZeppelin/openzeppelin-relayer.git"
DEFAULT_OZ_VERSION="v1.5.0"

log() {
  printf '\n[oz-relayer-setup] %s\n' "$1"
}

die() {
  printf '[oz-relayer-setup] ERROR: %s\n' "$1" >&2
  exit 1
}

require_cmd() {
  command -v "$1" >/dev/null 2>&1 || die "Missing required command: $1"
}

generate_api_key() {
  openssl rand -hex 32
}

generate_webhook_key() {
  if command -v uuidgen >/dev/null 2>&1; then
    uuidgen | tr '[:upper:]' '[:lower:]'
  else
    openssl rand -hex 16
  fi
}

# Compliant with OZ keystore password rules (12+ chars, upper, lower, digit, special).
generate_keystore_passphrase() {
  printf 'GrotinzRelayer!%s' "$(openssl rand -hex 4)"
}

# OZ requires base64-encoded 32-byte AES key for Redis storage encryption.
generate_storage_encryption_key() {
  openssl rand -base64 32
}

read_env_value() {
  local key="$1"
  if [[ ! -f .env ]]; then
    return 0
  fi
  grep -E "^${key}=" .env | tail -1 | cut -d= -f2- | sed 's/^"//;s/"$//'
}

write_env_value() {
  local key="$1"
  local value="$2"
  if grep -q "^${key}=" .env 2>/dev/null; then
    return 0
  fi
  printf '%s="%s"\n' "$key" "$value" >> .env
}

ensure_env_file() {
  if [[ ! -f .env ]]; then
    log "Creating .env from .env.example"
    cp .env.example .env
  fi

  local updated=false

  if [[ -z "$(read_env_value API_KEY)" ]]; then
    write_env_value API_KEY "$(generate_api_key)"
    updated=true
  fi

  if [[ -z "$(read_env_value WEBHOOK_SIGNING_KEY)" ]]; then
    write_env_value WEBHOOK_SIGNING_KEY "$(generate_webhook_key)"
    updated=true
  fi

  if [[ -z "$(read_env_value KEYSTORE_PASSPHRASE)" ]]; then
    write_env_value KEYSTORE_PASSPHRASE "$(generate_keystore_passphrase)"
    updated=true
  fi

  if [[ -z "$(read_env_value STORAGE_ENCRYPTION_KEY)" ]]; then
    write_env_value STORAGE_ENCRYPTION_KEY "$(generate_storage_encryption_key)"
    updated=true
  fi

  if [[ -z "$(read_env_value OZ_RELAYER_VERSION)" ]]; then
    write_env_value OZ_RELAYER_VERSION "$DEFAULT_OZ_VERSION"
    updated=true
  fi

  if [[ "$updated" == true ]]; then
    log "Generated secrets in .env (API_KEY, WEBHOOK_SIGNING_KEY, KEYSTORE_PASSPHRASE, STORAGE_ENCRYPTION_KEY)"
  fi

  API_KEY="$(read_env_value API_KEY)"
  WEBHOOK_SIGNING_KEY="$(read_env_value WEBHOOK_SIGNING_KEY)"
  KEYSTORE_PASSPHRASE="$(read_env_value KEYSTORE_PASSPHRASE)"
  OZ_RELAYER_VERSION="$(read_env_value OZ_RELAYER_VERSION)"
  POLYGON_RPC_URL="$(read_env_value POLYGON_RPC_URL)"
  GROTINZ_PLATFORM_CONTRACT_ADDRESS="$(read_env_value GROTINZ_PLATFORM_CONTRACT_ADDRESS)"
  GROTINZ_PLATFORM_REFERRAL_CONTRACT_ADDRESS="$(read_env_value GROTINZ_PLATFORM_REFERRAL_CONTRACT_ADDRESS)"
  GROTINZ_PAYMENT_TOKEN_ADDRESS="$(read_env_value GROTINZ_PAYMENT_TOKEN_ADDRESS)"
}

clone_vendor() {
  local version="${OZ_RELAYER_VERSION:-$DEFAULT_OZ_VERSION}"

  if [[ -d vendor/openzeppelin-relayer/.git ]]; then
    log "Vendor already present at vendor/openzeppelin-relayer (skip clone)"
    return
  fi

  require_cmd git
  mkdir -p vendor
  log "Cloning OpenZeppelin Relayer ${version} into vendor/openzeppelin-relayer"
  git clone --depth 1 --branch "$version" "$OZ_RELAYER_REPO" vendor/openzeppelin-relayer
}

generate_keystore() {
  mkdir -p config/keys
  local keyfile="config/keys/local-signer.json"

  if [[ -f "$keyfile" ]]; then
    log "Keystore already exists at ${keyfile} (skip generation)"
    return
  fi

  log "Generating local signer keystore (first run may take several minutes)"

  if command -v cargo >/dev/null 2>&1; then
    (
      cd vendor/openzeppelin-relayer
      cargo run --example create_key -- \
        --password "$KEYSTORE_PASSPHRASE" \
        --output-dir "$SCRIPT_DIR/config/keys" \
        --filename local-signer.json
    )
    return
  fi

  require_cmd docker
  log "Installing libsodium in container (required by OZ relayer; see docs.openzeppelin.com/relayer)"
  docker run --rm \
    -v "$SCRIPT_DIR/config/keys:/keys" \
    -v "$SCRIPT_DIR/vendor/openzeppelin-relayer:/src" \
    -w /src \
    rust:1.91-bookworm \
    bash -c 'set -euo pipefail
      apt-get update -qq
      DEBIAN_FRONTEND=noninteractive apt-get install -y -qq libsodium-dev pkg-config
      cargo run --example create_key -- \
        --password "'"$KEYSTORE_PASSPHRASE"'" \
        --output-dir /keys \
        --filename local-signer.json'

  [[ -f "$keyfile" ]] || die "Keystore generation failed"
}

patch_polygon_rpc() {
  local rpc_url="${POLYGON_RPC_URL:-}"
  [[ -n "$rpc_url" ]] || return 0

  require_cmd python3
  log "Setting primary Polygon RPC in config/networks/polygon.json"
  POLYGON_RPC_URL="$rpc_url" python3 <<'PY'
import json
import os
from pathlib import Path

path = Path("config/networks/polygon.json")
data = json.loads(path.read_text())
rpc = os.environ["POLYGON_RPC_URL"]
for network in data.get("networks", []):
    if network.get("network") == "polygon":
        urls = network.get("rpc_urls", [])
        network["rpc_urls"] = [rpc] + [u for u in urls if u != rpc]
path.write_text(json.dumps(data, indent=2) + "\n")
PY
}

print_next_steps() {
  cat <<EOF

Setup complete.

Next steps:
  1. Fund the relayer signer wallet with POL on Polygon mainnet (chain 137).
     After starting the relayer, inspect the wallet address via:
       curl -s http://localhost:8080/api/v1/relayers/grotinz-polygon \\
         -H "Authorization: Bearer \${API_KEY}"
  2. Start the stack from repo root:
       pnpm dev:relayer
  3. Verify:
       curl -s http://localhost:8080/api/v1/relayers \\
         -H "Authorization: Bearer \${API_KEY}"
  4. After editing config/config.json whitelist, sync to the running relayer:
       pnpm dev:relayer:sync

Keep .env and config/keys/ out of git. Do not expose port 8080 publicly.

EOF
}

main() {
  require_cmd openssl
  ensure_env_file
  clone_vendor
  generate_keystore
  patch_polygon_rpc
  print_next_steps
}

main "$@"
