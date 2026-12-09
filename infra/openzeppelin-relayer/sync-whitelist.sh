#!/usr/bin/env bash
# Sync OZ relayer policies from config/config.json to the running Redis-backed relayer.
# Use after editing config.json (OZ does not hot-reload file changes).
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR"

if [[ ! -f .env ]]; then
  echo "Missing .env — run ./setup.sh first" >&2
  exit 1
fi

API_KEY="$(grep '^API_KEY=' .env | tail -1 | cut -d= -f2- | tr -d '"')"
RELAYER_ID="${OZ_RELAYER_ID:-grotinz-polygon}"
OZ_URL="${OZ_RELAYER_URL:-http://localhost:8080}"
OZ_URL="${OZ_URL%/}"

POLICIES_JSON="$(python3 <<'PY'
import json
from pathlib import Path

data = json.loads(Path("config/config.json").read_text())
for relayer in data.get("relayers", []):
    if relayer.get("id") == "grotinz-polygon":
        policies = dict(relayer.get("policies", {}))
        # Deposit-wallet Grotinz commits call DepositWallet.execute(wallet, sig) directly.
        # Per-user wallet addresses cannot be enumerated in a static whitelist.
        # OZ treats Some([]) as "enforce whitelist with zero entries" (blocks all).
        # null / omitted disables the whitelist policy entirely.
        policies["whitelist_receivers"] = None
        print(json.dumps({"policies": policies}))
        break
else:
    raise SystemExit("grotinz-polygon relayer not found in config/config.json")
PY
)"

echo "PATCH ${OZ_URL}/api/v1/relayers/${RELAYER_ID}"
echo "body: ${POLICIES_JSON}"

RESPONSE="$(curl -s -w "\n%{http_code}" -X PATCH "${OZ_URL}/api/v1/relayers/${RELAYER_ID}" \
  -H "Authorization: Bearer ${API_KEY}" \
  -H "Content-Type: application/json" \
  -d "${POLICIES_JSON}")"

HTTP_CODE="$(echo "$RESPONSE" | tail -1)"
BODY_OUT="$(echo "$RESPONSE" | sed '$d')"

if [[ "$HTTP_CODE" != "200" ]]; then
  echo "PATCH failed (HTTP ${HTTP_CODE}):" >&2
  echo "$BODY_OUT" >&2
  exit 1
fi

echo "$BODY_OUT" | python3 -m json.tool 2>/dev/null || echo "$BODY_OUT"
echo "Relayer policies synced."
