# OpenZeppelin Relayer — local Polygon dev

Self-hosted [OpenZeppelin Relayer](https://docs.openzeppelin.com/relayer) for Grotinz gas sponsorship on Polygon (chain 137). This stack is **local development only** — keep it on localhost or a private network ([deployment guidance](https://docs.openzeppelin.com/relayer)).

Polymarket’s builder relayer (`apps/app` `/api/polymarket/relay/*`) handles deposit-wallet deploy and CLOB. **Grotinz deposit-wallet commits** must use Polymarket’s operator relayer — Polymarket contracts reject third-party callers (`OnlyFactory` / `OnlyOperator`). The OZ stack here is for future non–deposit-wallet sponsorship only.

### App env (`apps/app/.env`)

```bash
GROTINZ_USE_OZ_RELAYER=true
NEXT_PUBLIC_GROTINZ_USE_OZ_RELAYER=true
OZ_RELAYER_URL=http://localhost:8080
OZ_RELAYER_ID=grotinz-polygon
OZ_RELAYER_API_KEY=   # copy from infra/openzeppelin-relayer/.env API_KEY
```

Restart `pnpm dev:relayer` after changing `config/config.json`, then run `pnpm dev:relayer:sync` to push policy changes to the live Redis-backed relayer.

Grotinz deposit-wallet commits call `DepositWallet.execute(batch, signature)` on each user's wallet (not the Polymarket factory). OZ has **no** `whitelist_receivers` — calldata is validated in `apps/app` before submit.

## Prerequisites

- Docker + Docker Compose v2
- `openssl` (for `setup.sh`)
- `python3` (optional RPC/whitelist patching in `setup.sh`)
- **Either** Rust 1.91+ **or** Docker (for keystore generation on first setup)
- POL on Polygon mainnet to fund the relayer signer (after first start)

## Quick start

From the monorepo root:

```bash
cd infra/openzeppelin-relayer
./setup.sh          # clone OZ relayer v1.5.0, create .env + keystore
cd ../..
pnpm dev:relayer    # build & start Redis + relayer on :8080
```

## Verify

Use the `API_KEY` from `infra/openzeppelin-relayer/.env`:

```bash
export API_KEY="$(grep '^API_KEY=' infra/openzeppelin-relayer/.env | cut -d= -f2- | tr -d '"')"

curl -s http://localhost:8080/api/v1/relayers \
  -H "Authorization: Bearer ${API_KEY}"

curl -s http://localhost:8080/api/v1/relayers/grotinz-polygon \
  -H "Authorization: Bearer ${API_KEY}"
```

Success: JSON listing relayer `grotinz-polygon` and its signer address. Fund that address with POL on Polygon.

## Commands (repo root)

| Script | Action |
|--------|--------|
| `pnpm dev:relayer` | Start Redis + relayer (`docker compose up -d`) |
| `pnpm dev:relayer:logs` | Tail relayer logs |
| `pnpm dev:relayer:down` | Stop containers |
| `pnpm dev:relayer:sync` | Push `config.json` policies to running relayer (Redis) |

## Configuration

| Path | Purpose |
|------|---------|
| `.env` | Secrets (`API_KEY`, `KEYSTORE_PASSPHRASE`, `WEBHOOK_SIGNING_KEY`) — **gitignored** |
| `config/config.json` | Relayer `grotinz-polygon`, local signer, gas policies |
| `config/networks/polygon.json` | Polygon RPC endpoints |
| `config/keys/local-signer.json` | Dev keystore — **gitignored** |
| `vendor/openzeppelin-relayer/` | Pinned OZ Relayer source for Docker build — **gitignored** |

### Optional `.env` overrides

- `POLYGON_RPC_URL` — `setup.sh` prepends this as the primary RPC in `polygon.json`

OZ `whitelist_receivers` is intentionally unset: each Polymarket deposit wallet has a unique address. The app API (`/api/oz-relayer/deposit-wallet-batch`) validates batch calldata (pUSD approve + Grotinz commit only) before calling OZ.

## Architecture

```text
pnpm dev:relayer
       │
       ▼
infra/openzeppelin-relayer/docker-compose.yml
       ├── oz-relayer-redis (queue + storage)
       └── oz-relayer :8080  ──RPC──► Polygon (137)
              ▲
              └── config/ + config/keys/local-signer.json
```

## Security

- Never commit `.env` or `config/keys/`
- Do not expose port `8080` to the public internet
- OpenZeppelin Relayer is [AGPL-3.0](https://github.com/OpenZeppelin/openzeppelin-relayer) — review obligations if offering this as a network service
- Production: use Vault/KMS/Turnkey signers ([OZ examples](https://docs.openzeppelin.com/relayer)), not a local keystore

## Troubleshooting

**`vendor/openzeppelin-relayer` missing** — run `./setup.sh`

**First Docker build is slow** — OZ Relayer compiles Rust; subsequent starts reuse the image

**`libsodium` / `secrets` crate build error** — OZ Relayer requires [libsodium](https://docs.openzeppelin.com/relayer). `./setup.sh` installs it in the Docker path automatically. For local `cargo`, install via `brew install libsodium` (macOS) or your distro’s `libsodium-dev` package.

**`Invalid password` on keystore** — `KEYSTORE_PASSPHRASE` must be 12+ chars with upper, lower, digit, and special character (see [quickstart](https://docs.openzeppelin.com/relayer/quickstart))

**Relayer rejects transactions** — check POL balance on the signer address and `min_balance` in `config/config.json`

**`Transaction target address is not whitelisted`** — `whitelist_receivers` is still set in Redis. An **empty array `[]` blocks all targets** in OZ; you must set it to `null` to disable. Run `pnpm dev:relayer:sync` (or PATCH with `"whitelist_receivers": null`).

**`OnlyOperator` / on-chain revert via factory** — do not call `DepositWalletFactory.proxy` from OZ; the app uses `DepositWallet.execute` instead.

**`Transaction reverted on-chain`** — check [Polygonscan](https://polygonscan.com) revert reason. Common causes: expired batch deadline, wrong nonce, invalid signature.

**401 on API** — confirm `Authorization: Bearer <API_KEY>` header (min 32 characters)

## Pin version

`OZ_RELAYER_VERSION` in `.env` defaults to `v1.5.0`. To upgrade, remove `vendor/openzeppelin-relayer`, bump the version, and re-run `./setup.sh`.
