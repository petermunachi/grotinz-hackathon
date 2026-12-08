# Local Concordium Credential Verification Service

Runs [Credential Verification Service](https://hub.docker.com/r/concordium/credential-verification-service) `0.1.0` against Concordium **testnet** for local eligibility verification.

## Prerequisites

1. **`private.export`** — Concordium wallet export for a testnet account that will pay transaction costs for on-chain anchors. **Never commit this file** (see `keys/.gitignore`).
   - Create or export via [Concordium Wallet](https://wallet.concordium.com/) / Concordium Client (`concordium-client account export …`).
   - Place the file at: `infra/concordium-verifier/keys/private.export`
2. **Fund the account** with testnet CCD (faucet / testnet transfer) so anchor transactions can be submitted.

## Start and health check

From the **monorepo root**:

```bash
docker compose -f infra/docker-compose.concordium-verifier.yml up -d
curl -s http://localhost:8000/health
```

API: `http://localhost:8000` · Monitoring: `http://localhost:8001`

Point `apps/verify-backend` at `VERIFIER_SERVICE_URL=http://localhost:8000` (see `apps/verify-backend/.env.example`).

## Stop

```bash
docker compose -f infra/docker-compose.concordium-verifier.yml down
```

## Timeouts (important on Apple Silicon)

Image is `linux/amd64` only. CVS defaults `CREDENTIAL_VERIFICATION_GRPC_NODE_REQUEST_TIMEOUT` to **1000ms**, which frequently fails under Docker Desktop emulation with:

- `create and submit request anchor: … Timeout expired`
- `get block slot time: … Timeout expired`

`infra/docker-compose.concordium-verifier.yml` raises node/API timeouts (60s / 90s). After changing compose env, recreate:

```bash
docker compose -f infra/docker-compose.concordium-verifier.yml down
docker compose -f infra/docker-compose.concordium-verifier.yml up -d
curl -s http://localhost:8001/health
```

Without `private.export`, the container will not start; backend unit tests use a mocked verifier and do not require Docker.