# Eligibility pass — technical design (approved)

> Status: **Approved for planning** (2026-11-19)  
> Source draft: [`eligibility-pass.md`](./eligibility-pass.md)  
> Hackathon piece: **#2** from [`Doc.md`](../../Doc.md)

This document records the design agreed in brainstorming. Where it differs from the draft spec, **this file wins**.

## Problem

Anyone can call `createVirtualMarket`, `commitToVirtualMarket`, and `challengeSetResult` today. For the Concordium Trusted Agents demo, only users who prove **age 18+** and a **non-blocked country** via Concordium Verify & Access may create, bet, or challenge. Concordium verification is off-chain; a short-lived **EIP-712 eligibility pass** signed by `apps/verify-backend` is what the Ethereum contract checks.

## Locked product decisions

| Topic | Choice |
|-------|--------|
| Chains | **ARC testnet `5042002`** + **local Ganache**; EIP-712 `chainId` must match the network in use |
| Contract deploy | **Out of scope** for this work (implement + Hardhat tests only) |
| `apps/verify-backend` | First-party package in **grotinz-hackathon** (not a git submodule) |
| Contract API | **Breaking**: create / commit / challenge **always** take `EligibilityPass` + `signature` |
| Kill-switch | **None** — always cryptographically verify the pass |
| Tests without Concordium | Fixture **eligibility signer** + Hardhat helper mints valid passes |
| Concordium depth | **Full** Verify & Access: Docker verifier + backend + app UI |
| Infra | **Local compose only**; no Coolify Dockerfiles/deploys in this work |
| Architecture approach | **Approach 1**: EIP-712 mixin on `MarketCore` + in-memory verify sessions |

## Scope

### In scope

- New `apps/verify-backend` (`@grotinz/verify-backend`)
- Local `infra/docker-compose.concordium-verifier.yml` for Credential Verification Service `0.1.0`
- Verify & Access: create VPR → VP → verify (age `AttributeInRange` + country denylist `AttributeNotInSet`)
- Required Concordium account-ownership signature proofs
- SIWE bind of ETH wallet before pass issue
- EIP-712 pass `{ wallet, deadline, policyId }` signed by backend hot key
- Contract mixin + breaking ABI on create / commit / challenge
- Admin `setEligibilitySigner` / `setAcceptedPolicyId`
- `apps/app`: Concordium Verify UI + attach pass to gated txs; wagmi/network support for ARC + Ganache
- Hardhat + verify-backend unit tests; env examples

### Out of scope

- Deploying contracts to ARC (or anywhere)
- Coolify services / production Dockerfiles for verifier or verify-backend
- Dual / multi-signer passes
- Pieces #3–#6 (registry, x402, evidence, verified-host UI, host-cannot-challenge-self)
- Company LEI identity for end users
- Fallback `requestVerifiablePresentation` primary path
- Storing DOB / national ID / revealed PII
- Changes to `apps/bot-backend` / `apps/bot-frontend`
- Redis / multi-instance session store

## Affected packages

- [x] `apps/verify-backend` — new
- [x] `apps/grotinz-contracts` — gate + ABI
- [x] `apps/app` — Verify UI + pass on txs + ARC/local chain config
- [x] `grotinz-hackathon` — compose file, workspace wiring, env docs
- [ ] `apps/bot-frontend` — none
- [ ] `apps/bot-backend` — none

## Architecture

```text
apps/app (Next.js)
  │  @concordium/verification-web-ui (WalletConnect / Concordium ID)
  │  wagmi: ARC 5042002 + local Ganache
  ▼
apps/verify-backend (Express :8787)
  ├─ create/verify → Credential Verification Service (:8000)
  ├─ CCD account ownership (gRPC)
  ├─ SIWE bind ETH wallet
  └─ EIP-712 EligibilityPass sign
  ▼
concordium/credential-verification-service (Docker, local)
  └─ Concordium testnet gRPC (VRA/VAA)

apps/app ── create/commit/challenge(pass, sig) ──► MarketOperationsManager
         (local Ganache in tests/dev; ARC ABI/config ready; no deploy in this work)
```

**Trust model:** Concordium ZK + VRA/VAA prove the age/country check; CCD ownership proves Concordium key control; SIWE binds the betting address; the ETH contract trusts only the Grotinz eligibility signer.

## Contracts

### Placement

- New abstract mixin (e.g. `EligibilityGate.sol`) using OpenZeppelin EIP-712 + ECDSA.
- Inherited into `MarketCore` so `createVirtualMarket` / `commitToVirtualMarket` and `challengeSetResult` (via `MarketOutcomeOracle` → `MarketOperationsManager`) share one check.

### Types

```solidity
struct EligibilityPass {
    address wallet;
    uint256 deadline;
    bytes32 policyId;
}
```

EIP-712:

- Domain: `name = "GrotinzEligibility"`, `version = "1"`, `chainId` = active chain, `verifyingContract` = gated contract (MOM proxy address in real deploys; fixture address in tests).
- Type: `EligibilityPass(address wallet,uint256 deadline,bytes32 policyId)`.

### `_requireEligible(pass, signature)` (always)

1. `msg.sender == pass.wallet`
2. `block.timestamp <= pass.deadline`
3. `pass.policyId == acceptedPolicyId`
4. `ECDSA.recover(digest, signature) == eligibilitySigner`

### Breaking API

```text
createVirtualMarket(VirtualMarketCreationParams, address optionalReferrer, EligibilityPass pass, bytes signature)
commitToVirtualMarket(uint256, uint8, uint256, uint256, address, EligibilityPass pass, bytes signature)
challengeSetResult(uint256, uint8, EligibilityPass pass, bytes signature)
```

No ungated originals. No `eligibilityRequired` / `setEligibilityRequired`.

### Admin

- `setEligibilitySigner(address)` — `DEFAULT_ADMIN_ROLE`
- `setAcceptedPolicyId(bytes32)` — `DEFAULT_ADMIN_ROLE`
- Initialized in existing deploy helpers used by Hardhat (fixture signer + policy id).

### App / Typechain impact

- Regenerate ABIs via `pnpm contracts:build`.
- Update `apps/app/web3Api/platformContract.ts` and create/commit/challenge call sites.

## `apps/verify-backend`

### Package

- Name: `@grotinz/verify-backend`
- Lives in parent monorepo under `apps/verify-backend` (auto-included by `pnpm-workspace.yaml`).

### Skeleton

```text
apps/verify-backend/
  package.json
  tsconfig.json
  .env.example
  AGENTS.md
  src/
    index.ts
    config.ts
    routes/verification.ts
    routes/ccdOwnership.ts
    routes/pass.ts
    services/verifierClient.ts
    services/passSigner.ts
    services/siwe.ts
    services/ccdGrpc.ts
    services/sessionStore.ts   # in-memory Map
```

### HTTP API

| Method | Path | Purpose |
|--------|------|---------|
| `POST` | `/v1/verification/create` | Proxy create-verification-request (age + denylist claims) |
| `POST` | `/v1/verification/verify` | Proxy verify VP; mark session VP-ok |
| `POST` | `/v1/ccd/challenge` | Ownership challenge (60–90s TTL) |
| `POST` | `/v1/ccd/verify-ownership` | `getAccountInfo` + `verifyMessageSignature` |
| `POST` | `/v1/pass` | After VP-ok + CCD-ok + SIWE → `{ pass, signature, deadline, policyId }` |
| `GET` | `/health` | Liveness; also probe verifier `/health` |

`/v1/pass` must refuse if any of the three gates failed or session expired.

### Concordium policy (ZK)

- Policy id example: `keccak256("grotinz-age18-denylist-v1")` (or env string hashed server-side).
- Age: `AttributeInRange` on `dob`, `lower: "19000101"`, `upper: getDobUpperBound()` for `REQUIRED_AGE` (default 18).
- Country: `AttributeNotInSet` on `countryOfResidence`, set from `BLOCKED_COUNTRIES` (ISO-3166-1 alpha-2).
- Trusted issuers (testnet): `did:ccd:testnet:idp:0` … `idp:3`.
- Do **not** request `RevealAttribute` for dob/country.

### Env (backend)

`PORT`, `VERIFIER_SERVICE_URL`, `ELIGIBILITY_SIGNER_PRIVATE_KEY`, `ELIGIBILITY_CHAIN_ID`, `ELIGIBILITY_VERIFYING_CONTRACT`, `ELIGIBILITY_POLICY_ID`, `ELIGIBILITY_PASS_TTL_SECONDS` (default 900), `REQUIRED_AGE`, `BLOCKED_COUNTRIES`, `CONCORDIUM_NETWORK`, `CONCORDIUM_GRPC_ENDPOINT`, `CORS_ORIGIN`, `SIWE_DOMAIN`, `SIWE_URI`.

## Local verifier infra

`infra/docker-compose.concordium-verifier.yml`:

- Image `concordium/credential-verification-service:0.1.0`, `platform: linux/amd64`
- Ports 8000/8001
- Mount `private.export` read-only (never commit); fund with testnet CCD for anchors

## `apps/app`

### UX sequence

1. Before create / commit / challenge: if no unexpired cached pass (`deadline > now + 60s`) → open Verify UI.
2. Client-only component: `dynamic(..., { ssr: false })` + `@concordium/verification-web-ui`.
3. create → wallet VP → verify → CCD ownership → ETH SIWE → `POST /v1/pass` → cache.
4. Pass `pass` + `signature` into `platformContract` helpers.

### Call sites to update

- `web3Api/platformContract.ts`
- Create: `components/createBetPage/.../BetReviewDetails.tsx`
- Commit: `ActiveBet.tsx`, `BettingBox/ActiveBet/Body.tsx`
- Challenge: `BettingBox/ChallengeResult/Body.tsx`

### Chain / env

- Wagmi + `networkConfig`: support **ARC `5042002`** and **local Ganache**.
- Public env: `NEXT_PUBLIC_VERIFY_BACKEND_URL`, `NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID`, `NEXT_PUBLIC_CONCORDIUM_NETWORK`, `NEXT_PUBLIC_APP_URL`.
- Polygon env profiles may remain unused by this demo path.

### Errors

User-facing: wallet reject, expired credential, blocked country / underage, ownership fail, SIWE mismatch, expired pass, verifier unhealthy.  
On-chain: custom errors from `_requireEligible` (wallet / deadline / policy / signer).

## Testing strategy (TDD)

1. **Contracts:** Write eligibility unit tests first (happy path + wrong wallet / expired / bad policy / bad signature) → implement mixin + ABI → update existing create/commit/challenge suites via pass helper → `pnpm --filter @grotinz/contracts test`.
2. **verify-backend:** Claim body shape, SIWE recovery, EIP-712 digest parity with Hardhat helper, session gating for `/v1/pass`, health probe (verifier mocked).
3. **App:** Build/typecheck after wiring; manual E2E checklist when Docker keys available.
4. **Completion gate:** evidence from commands below before claiming done (no deploy).

```bash
# optional when private.export available
docker compose -f infra/docker-compose.concordium-verifier.yml up -d
curl -s http://localhost:8000/health

pnpm --filter @grotinz/verify-backend test
pnpm --filter @grotinz/verify-backend build
pnpm --filter @grotinz/contracts test
pnpm contracts:build
pnpm --filter grotinz-app build
pnpm lint
```

## Implementation order (high level)

1. Contracts mixin + tests + `contracts:build` (fixture signer).
2. Scaffold verify-backend + pass signer / SIWE / session (TDD) + health.
3. Verification + CCD ownership routes (mocked upstream in unit tests).
4. Docker compose for Concordium verifier.
5. App: Verify UI + session cache + wire pass into web3Api/call sites + ARC/local chain config.
6. Cross-check EIP-712 digests (backend ↔ Hardhat); manual smoke if verifier keys present.

## Honest limits

- ETH trust root is the Grotinz eligibility signer, not a Concordium light client on Ethereum.
- In-memory sessions are single-process only.
- Dual independent signers remain a later hardening path.

## Spec self-review (2026-11-19)

- [x] No TBD/TODO placeholders left for MVP decisions
- [x] Consistent with Approach 1 and user choices (breaking ABI, no kill-switch, local-only infra, no deploy)
- [x] Scope fits one implementation plan (cross-package but single feature)
- [x] Ambiguities resolved: chain targets, package location, always-on crypto verify, full Concordium path
