# Eligibility pass (Concordium Verify & Access → on-chain gate)

> Status: **Draft — revised against Concordium docs (Nov 2026)**  
> Hackathon piece: **#2** from [`Doc.md`](../../Doc.md)  
> Deadline context: Week 1 (19–25 Nov); Checkpoint 1 Sun 22 Nov  
> Related later pieces: #4 challenge gates, #6 verified hosts (reuse verify session; separate specs)

## Doc sources (read / followed)

| Topic | Canonical docs |
|-------|----------------|
| Verify & Access overview + tutorial | [Verify & Access index](https://docs.concordium.com/en/mainnet/tutorials/verify-access/index.html) · [Introduction](https://docs.concordium.com/en/mainnet/tutorials/verify-access/introduction.html) · [Scaffolding](https://docs.concordium.com/en/mainnet/tutorials/verify-access/scaffolding.html) · [UI Integration](https://docs.concordium.com/en/mainnet/tutorials/verify-access/ui-integration.html) · [Additional Steps](https://docs.concordium.com/en/mainnet/tutorials/verify-access/additional-steps.html) |
| Production how-to | [Verify and Access](https://docs.concordium.com/en/mainnet/how-to/concordium-id/verify-and-access/index.html) · [Integrate verification flow](https://docs.concordium.com/en/mainnet/how-to/concordium-id/verify-and-access/integrate-verification-flow.html) |
| Wallet + ZK (lower-level alternative) | [Using ID in dApps](https://docs.concordium.com/en/mainnet/tutorials/using-ID-in-dApps/index.html) · [Wallet connectors](https://docs.concordium.com/en/mainnet/tutorials/using-ID-in-dApps/wallet-connectors-tutorial.html) · [ZK proof generation](https://docs.concordium.com/en/mainnet/tutorials/using-ID-in-dApps/zk-proofs-tutorial.html) |
| Concordium account ownership (not age/country) | [Signature proofs](https://docs.concordium.com/en/mainnet/tutorials/verify-account-ownership-signature-proofs/signature-proofs.html) |
| Company / LEI identity | [Company identities](https://docs.concordium.com/en/mainnet/tutorials/company-identity/company-identities.html) — **not** used for end-user eligibility; path-to-production only |

## Problem

Anyone can call `createVirtualMarket`, `commitToVirtualMarket`, and `challengeSetResult` on the Ethereum betting contracts today. For the Concordium Trusted Agents demo, only users who prove **age 18+** and an **allowed (or not-blocked) country** via Concordium **Verify & Access** (zero-knowledge ID proofs) may create markets, bet, or challenge. The Concordium proof is verified off ETH; a short-lived **EIP-712 eligibility pass** signed by `apps/verify-backend` is what the Ethereum contract checks, so users cannot skip the gate by calling the contract directly.

## TL;DR

| Layer | What |
|-------|------|
| Concordium Credential Verification Service | Official Docker image; creates VPRs, verifies VPs, anchors VRA/VAA on Concordium |
| `apps/verify-backend` | **New** Express service: orchestrates Verify & Access + binds ETH wallet → issues EIP-712 pass |
| `apps/app` | `@concordium/verification-web-ui` + Reown/WalletConnect → then attach pass to gated txs |
| `packages/stpm-contracts` | Verify pass on create / commit / challenge; admin-set signer |
| `apps/bot-backend` | **Not used** |

Demo path: user proves age + denylist country via Concordium ID wallet (ZK) → verifier returns verified → Concordium account ownership signature → SIWE binds ETH address on ARC (`5042002`) → verify-backend signs pass → gated create/bet/challenge → ETH contract recovers signer.

## Scope

### In scope

- New package `apps/verify-backend` (workspace `apps/*`)
- Run / compose **Concordium Credential Verification Service** (`concordium/credential-verification-service:0.1.0`) against testnet gRPC
- Verify & Access flow: create VPR → wallet presents VP → verify VP (age `AttributeInRange` + country **denylist** `AttributeNotInSet`)
- Frontend: `@concordium/verification-web-ui`, WalletConnect/Reown Project ID, Concordium ID mobile app QR flow
- Bind verified session to **Ethereum** `msg.sender` (SIWE / `personal_sign`) before issuing pass
- **Required:** Concordium **account ownership** signature proof (challenge → `signMessage` → `verifyMessageSignature`) linking Concordium account ↔ ETH wallet
- EIP-712 pass `{ wallet, deadline, policyId }` signed by backend hot key; EIP-712 `chainId` = **5042002** (ARC testnet)
- Country policy: ZK **denylist** (`AttributeNotInSet` on `countryOfResidence`)
- Contract gate on `createVirtualMarket`, `commitToVirtualMarket`, `challengeSetResult`
- Admin `setEligibilitySigner` / `setEligibilityRequired(bool)` kill-switch
- Hardhat tests; `.env.example`; Credential Verification Service as **separate Coolify service**; `apps/verify-backend` separate Coolify service

### Out of scope

- Dual / multi-signer passes (Doc.md “if time allows”)
- Agent Registry, x402, evidence timestamps (pieces #3–#5)
- Verified-host badge UI (piece #6) — may reuse pass issuer later
- Host-cannot-challenge-self (piece #4)
- **Company identity / Global FinReg / LEI** for end users (submission “path to production” / resolver company account later)
- Implementing the lower-level `requestVerifiablePresentation` path as the primary flow (documented as fallback only)
- Storing DOB, national ID, or other revealed PII
- Replacing or modifying `apps/bot-backend`
- Reward token / buybacks

## Affected packages

- [x] `apps/verify-backend` — **new**; pass issuer + Verify & Access orchestration
- [x] `packages/stpm-contracts` — on-chain pass verify + ABI change for gated fns
- [x] `apps/app` — Verify & Access UI + attach pass to txs
- [x] `grotinz-hackathon` parent — compose/Docker for credential-verification-service, env docs
- [ ] `apps/bot-frontend` — none
- [ ] `apps/bot-backend` — none (explicitly excluded)

## Design decisions (locked for hackathon)

| Decision | Choice | Rationale |
|----------|--------|-----------|
| Primary Concordium path | **Verify & Access** + Docker **Credential Verification Service** | Matches Doc.md; official tutorial; VRA/VAA audit anchors; no custom ZKP crypto in our code |
| Frontend SDK | `@concordium/verification-web-ui` | Official Verify & Access UI; WalletConnect QR + deep link |
| Wallet bridge | **Reown (WalletConnect)** Project ID | Required by Verify & Access tutorial / 2026 how-to |
| Age proof | ZK `AttributeInRange` on `dob` (`lower: "19000101"`, `upper: getDobUpperBound()`) | Prove 18+ without revealing DOB ([Additional Steps](https://docs.concordium.com/en/mainnet/tutorials/verify-access/additional-steps.html)) |
| Country proof | ZK **denylist** `AttributeNotInSet` on `countryOfResidence` | ISO-3166-1 alpha-2 via `BLOCKED_COUNTRIES`; fewer testnet ID false failures than allowlist |
| Target ETH chain | **ARC testnet `chainId` 5042002** | Locked for EIP-712 domain + contract deploy |
| Issuer service | **New `apps/verify-backend`** | Owns ETH pass signer; proxies/calls verifier service; never put signer key in Next.js |
| Pass format | **EIP-712** on Ethereum | Contract-checkable; no Concordium light client on ETH |
| Pass fields | `wallet`, `deadline`, `policyId` | Bind to ETH `msg.sender`; TTL; version policy |
| TTL | **15 minutes** default for ETH pass | Separate from Concordium challenge/VPR lifetime |
| ETH bind | SIWE / `personal_sign` of session id after VP verified | Concordium ID ≠ ETH address; pass must bind the betting wallet |
| Concordium account ownership | **Required** via [signature proofs](https://docs.concordium.com/en/mainnet/tutorials/verify-account-ownership-signature-proofs/signature-proofs.html) | Proves key control of Concordium account before pass issue; not a substitute for age/country ZK |
| Deploy topology | **Separate Coolify services**: Credential Verification Service and `apps/verify-backend` | Independent scale/restart; verifier CCD keys isolated from pass signer |
| Fallback ZK path | Manual `requestVerifiablePresentation` + recent-block challenge ([ZK tutorial](https://docs.concordium.com/en/mainnet/tutorials/using-ID-in-dApps/zk-proofs-tutorial.html)) | Only if Verify & Access Docker path is blocked; still **must** verify VP on backend |
| Contract API | Gated overloads + ungated originals revert when `eligibilityRequired` | No silent bypass |
| Company LEI ID | Out of eligibility | [Company identities](https://docs.concordium.com/en/mainnet/tutorials/company-identity/company-identities.html) for Grotinz entity / submission later |

## Architecture

```text
┌──────────────┐  @concordium/verification-web-ui   ┌─────────────────────┐
│  apps/app    │  (WalletConnect / Concordium ID)   │ apps/verify-backend  │
│  Next.js     │ ─────────────────────────────────► │ Express :8787        │
└──────┬───────┘  create/verify + CCD ownership      │  - orchestrate V&A  │
       │          + ETH SIWE                         │  - EIP-712 pass sign │
       │                                            └──────────┬──────────┘
       │                                                       │ HTTP (Coolify ↔ Coolify)
       │                                            ┌──────────▼──────────┐
       │                                            │ Credential          │
       │                                            │ Verification Service│
       │                                            │ Coolify :8000       │
       │                                            └──────────┬──────────┘
       │                                                       │ gRPC :20000
       │                                            ┌──────────▼──────────┐
       │                                            │ Concordium testnet  │
       │                                            │ VRA / VAA anchors   │
       │                                            └─────────────────────┘
       │
       └──── create/commit/challenge + EIP-712 pass ──► ARC testnet (5042002)
```

Verify & Access sequence (from Concordium intro, adapted):

1. App → verify-backend → verifier: **create verification request** (statements: age + country).
2. Verifier anchors **VRA** on Concordium; returns **VPR** + `auditRecordId`.
3. App sends VPR to Concordium ID wallet via WalletConnect (`@concordium/verification-web-ui`).
4. User approves; wallet returns **VP** (ZK proof).
5. App → verify-backend → verifier: **verify** VP; service anchors **VAA**.
6. **Required:** Concordium account ownership — verify-backend issues challenge; user `signMessage` in Concordium wallet; backend `getAccountInfo` + `verifyMessageSignature`.
7. User signs SIWE (ETH wallet ownership of address that will `msg.sender`).
8. verify-backend issues EIP-712 **EligibilityPass** for that ETH address (`chainId` 5042002).
9. App attaches pass to gated Ethereum txs.

See also [`docs/ARCHITECTURE.md`](../../docs/ARCHITECTURE.md) for existing ETH / subgraph layout.

## Concordium policy (ZK statements)

Hackathon policy id example: `keccak256("grotinz-age18-denylist-v1")`.

```ts
// Age ≥ REQUIRED_AGE (default 18) — zero-knowledge range on dob (YYYYMMDD)
{
  type: "AttributeInRange",
  attributeTag: "dob",
  lower: "19000101",
  upper: getDobUpperBound(), // today − REQUIRED_AGE years, YYYYMMDD
}

// Locked: denylist — prove countryOfResidence is NOT in blocked set (ZK)
{
  type: "AttributeNotInSet",
  attributeTag: "countryOfResidence",
  set: BLOCKED_COUNTRIES, // ISO-3166-1 alpha-2, from env
}
```

Trusted issuers (testnet) from Verify & Access UI tutorial:

```text
did:ccd:testnet:idp:0 … did:ccd:testnet:idp:3
```

Claim shape sent to verifier (`requestedClaims`):

```json
{
  "type": "identity",
  "source": ["identityCredential"],
  "issuers": ["did:ccd:testnet:idp:0", "..."],
  "statements": [ /* age + country as above */ ]
}
```

Do **not** request `RevealAttribute` for `dob` or country in the eligibility MVP.

## Pass schema (Ethereum)

### EIP-712

```text
domain:
  name: "GrotinzEligibility"
  version: "1"
  chainId: 5042002          // ARC testnet
  verifyingContract: <MarketOperationsManager / gated contract address>

type EligibilityPass:
  address wallet
  uint256 deadline      // unix seconds; require block.timestamp <= deadline
  bytes32 policyId      // e.g. keccak256("grotinz-age18-denylist-v1")
```

### HTTP (`apps/verify-backend`)

| Method | Path | Purpose |
|--------|------|---------|
| `POST` | `/v1/verification/create` | Proxy to verifier `POST /verifiable-presentations/create-verification-request`; body includes `connectionId`, `resourceId`, `contextString`, age + denylist claims |
| `POST` | `/v1/verification/verify` | Proxy to verifier `POST /verifiable-presentations/verify` with `auditRecordId`, `presentation`, `verificationRequest` |
| `POST` | `/v1/ccd/challenge` | **Required** Concordium account-ownership challenge ([signature proofs](https://docs.concordium.com/en/mainnet/tutorials/verify-account-ownership-signature-proofs/signature-proofs.html)) |
| `POST` | `/v1/ccd/verify-ownership` | **Required** `getAccountInfo` + `verifyMessageSignature` |
| `POST` | `/v1/pass` | After VP verified + CCD ownership verified + ETH SIWE: return `{ pass, signature, deadline, policyId }` |
| `GET` | `/health` | Liveness (also check verifier `/health`) |

Verifier service endpoints (upstream Docker):

| Method | Path |
|--------|------|
| `GET` | `/health` → `{"status":"healthy"}` |
| `POST` | `/verifiable-presentations/create-verification-request` |
| `POST` | `/verifiable-presentations/verify` |

Auth / binding (all required before `/v1/pass`):

1. VP result verified (age + denylist).
2. Concordium account ownership verified (challenge 60–90s expiry; fresh `getAccountInfo`; never client-only).
3. SIWE signature recovers `pass.wallet` (ETH betting address).

Rate-limit create/verify/ownership/pass per IP + ETH wallet + Concordium account.

### Env

#### `apps/verify-backend`

| Var | Purpose |
|-----|---------|
| `PORT` | Default `8787` |
| `VERIFIER_SERVICE_URL` | Default `http://localhost:8000` |
| `ELIGIBILITY_SIGNER_PRIVATE_KEY` | Signs ETH passes (never commit) |
| `ELIGIBILITY_CHAIN_ID` | **`5042002`** (ARC testnet) |
| `ELIGIBILITY_VERIFYING_CONTRACT` | Domain `verifyingContract` |
| `ELIGIBILITY_POLICY_ID` | `bytes32` or string hashed server-side (e.g. `grotinz-age18-denylist-v1`) |
| `ELIGIBILITY_PASS_TTL_SECONDS` | Default `900` |
| `REQUIRED_AGE` | Default `18` |
| `BLOCKED_COUNTRIES` | Comma-separated ISO alpha-2 denylist (e.g. `US,KP,...`) |
| `CONCORDIUM_NETWORK` | `testnet` \| `mainnet` |
| `CONCORDIUM_GRPC_ENDPOINT` | For optional ownership proofs, e.g. `grpc.testnet.concordium.com:20000` |
| `CORS_ORIGIN` | `apps/app` origin |
| `SIWE_DOMAIN` / `SIWE_URI` | ETH bind |

#### `apps/app` (public)

| Var | Purpose |
|-----|---------|
| `NEXT_PUBLIC_CONCORDIUM_NETWORK` | `testnet` (hackathon) |
| `NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID` | Reown Cloud Project ID |
| `NEXT_PUBLIC_VERIFY_BACKEND_URL` | e.g. `http://localhost:8787` |
| `NEXT_PUBLIC_APP_URL` | App origin for WalletConnect metadata |

#### Credential Verification Service (Docker)

| Var | Purpose |
|-----|---------|
| `CREDENTIAL_VERIFICATION_SERVICE_NODE_GRPC_ENDPOINT` | `https://grpc.testnet.concordium.com:20000` |
| `CREDENTIAL_VERIFICATION_SERVICE_API_ADDRESS` | `0.0.0.0:8000` |
| `CREDENTIAL_VERIFICATION_SERVICE_MONITORING_ADDRESS` | `0.0.0.0:8001` |
| `CREDENTIAL_VERIFICATION_SERVICE_ACCOUNT` | Mounted `private.export` (testnet account with CCD for anchors) |

Anchor cost note (how-to): ~€0.02 per VRA/VAA; keep CCD on the verifier account or verifications halt.

## Contract changes (`packages/stpm-contracts`)

Unchanged intent from prior draft:

```solidity
struct EligibilityPass {
    address wallet;
    uint256 deadline;
    bytes32 policyId;
}
```

`_requireEligible(pass, signature)`:

1. `msg.sender == pass.wallet`
2. `block.timestamp <= pass.deadline`
3. `pass.policyId == acceptedPolicyId`
4. EIP-712 recover == `eligibilitySigner`

Gated overloads for create / commit / challenge; when `eligibilityRequired`, ungated originals revert `EligibilityRequired()`.

Admin: `setEligibilitySigner`, `setEligibilityRequired`, `setAcceptedPolicyId`.

## `apps/verify-backend` skeleton

```text
apps/verify-backend/
  package.json          # @grotinz/verify-backend
  tsconfig.json
  .env.example
  src/
    index.ts
    routes/verification.ts   # create + verify proxies
    routes/pass.ts
    routes/ccdOwnership.ts   # required signature-proof flow
    services/verifierClient.ts
    services/passSigner.ts
    services/siwe.ts
    services/ccdGrpc.ts      # ConcordiumGRPCNodeClient for ownership
    config.ts
  AGENTS.md
```

Deps (indicative): `express`, `cors`, `viem` or `ethers` (EIP-712 + SIWE), `@concordium/web-sdk` (+ `/nodejs` for gRPC ownership), `@grpc/grpc-js`.

In-memory maps for challenge/session OK for hackathon; Redis later.

## Infra: verifier Docker

Add under monorepo (e.g. `infra/docker-compose.concordium-verifier.yml` or extend `infra/docker-compose.yml`):

```yaml
services:
  concordium-verifier:
    image: concordium/credential-verification-service:0.1.0
    platform: linux/amd64
    ports:
      - "8000:8000"
      - "8001:8001"
    environment:
      CREDENTIAL_VERIFICATION_SERVICE_NODE_GRPC_ENDPOINT: "https://grpc.testnet.concordium.com:20000"
      CREDENTIAL_VERIFICATION_SERVICE_API_ADDRESS: "0.0.0.0:8000"
      CREDENTIAL_VERIFICATION_SERVICE_MONITORING_ADDRESS: "0.0.0.0:8001"
      CREDENTIAL_VERIFICATION_SERVICE_ACCOUNT: "/keys/private.export"
    volumes:
      - ./keys/private.export:/keys/private.export:ro
```

Never commit `private.export`. Fund the account with testnet CCD.

## `apps/app` UX (minimal)

1. Before create / bet / challenge: if no unexpired ETH pass → open Verify & Access UI (`ConcordiumVerificationWebUI` from `@concordium/verification-web-ui`; import styles; dynamic import for SSR safety — pages router: client-only component).
2. Flow: create VPR via verify-backend → QR / deep link → user approves in Concordium ID app → verify VP via verify-backend (age + denylist).
3. **Required:** Concordium account ownership — challenge → `signMessage` → `/v1/ccd/verify-ownership`.
4. Prompt MetaMask (or existing wagmi connector) SIWE for the connected ETH address on ARC testnet (`5042002`).
5. `POST /v1/pass` → cache until `deadline - 60s`.
6. Pass `pass` + `signature` into gated `web3Api` calls.
7. Errors: user rejected wallet, expired ID credential, blocked country, ownership fail, expired pass, verifier unhealthy.

Packages to add in app (as needed): `@concordium/verification-web-ui`, WalletConnect/Reown client deps per tutorial.

## Fallback path (only if blocked)

If Credential Verification Service cannot run in the demo environment, use the **Using ID in dApps** pattern:

- Challenge = `sha256(recentBlockHash || CONTEXT_STRING)` with `RECENT_BLOCK_DURATION` (~10 blocks)
- `provider.requestVerifiablePresentation(challenge, [credentialStatement])`
- **Must** verify presentation on `apps/verify-backend` (never trust frontend-only “proof returned”)
- Same ownership + SIWE + EIP-712 pass issuance after success (`chainId` 5042002)

Reference demos: [ZK_Proof_Demo](https://github.com/DOBEN/ZK_Proof_Demo), web3id-verifier / compliant-reward-distribution (linked from Using ID docs).

## Plan

1. **Deploy Credential Verification Service** as its own Coolify service (local compose for dev); export testnet keys; `curl :8000/health`.
2. **Scaffold** `apps/verify-backend` + health that also probes verifier URL; deploy as **separate Coolify service**.
3. **Verification routes**: create + verify with age + **denylist** statements; unit-test request body shape.
4. **CCD ownership routes**: challenge + verify (`signMessage` / `verifyMessageSignature`); 60–90s challenge TTL.
5. **Pass signer** + SIWE bind; EIP-712 `chainId` **5042002**; golden digest test vs Hardhat helper.
6. **Contracts**: EligibilityPass gates on ARC testnet; tests; `pnpm contracts:build`.
7. **`apps/app`**: client-only Verify button; wire create→verify→**ownership**→SIWE→pass→web3Api.
8. **Deploy** contracts to ARC (`5042002`); set signer; fund CCD verifier account; end-to-end create→commit.
9. **Checkpoint 1**: document Verify & Access + eligibility in project page.

## Verification

```bash
# verifier
docker compose -f infra/docker-compose.concordium-verifier.yml up -d
curl -s http://localhost:8000/health

pnpm --filter @grotinz/verify-backend build
pnpm --filter @stpm/contracts test
pnpm contracts:build
pnpm --filter grotinz-app build
pnpm lint
```

Manual demo:

1. Unverified ETH wallet on ARC → gated tx blocked / reverts.  
2. Concordium ID: prove 18+ + not in `BLOCKED_COUNTRIES` → VP verifies (VAA anchored).  
3. Concordium account ownership signature succeeds.  
4. SIWE on ETH → pass issued (`chainId` 5042002) → create/commit mines.  
5. Blocked country / underage / ownership fail → no pass.  
6. Expired pass → revert; re-verify works.

## Rollout / deploy

| Piece | Notes |
|-------|--------|
| Credential Verification Service | **Separate Coolify service**; CCD-funded `private.export`; ports 8000/8001 |
| `apps/verify-backend` | **Separate Coolify service**; `VERIFIER_SERVICE_URL` points at verifier Coolify URL |
| Contracts | Deploy/target **ARC testnet `5042002`**; `packages/stpm-contracts` submodule → bump parent pointer |
| `apps/app` | Submodule → bump parent pointer; wagmi/chain config includes ARC `5042002` |
| Secrets | ETH signer key, CCD export, WalletConnect Project ID — env only per Coolify service |

## Honest limits (submission)

- ETH trust root is the **Grotinz eligibility signer**, not a Concordium light client on Ethereum.
- Concordium ZK + VRA/VAA prove the check happened; account-ownership signature proves Concordium key control; Grotinz attests “this ETH address passed policy at time T.”
- Dual independent signers remain the hardening path (out of scope).
- Company LEI identity (Global FinReg) is for the **business entity** (resolver accountability), not retail bettors.

## Locked answers (was: open questions)

| # | Question | Answer |
|---|----------|--------|
| 1 | Country policy | **Denylist** — `AttributeNotInSet` + `BLOCKED_COUNTRIES` |
| 2 | ETH `chainId` | **5042002** (ARC testnet) |
| 3 | Concordium account ownership | **Required** before issuing pass |
| 4 | Hosting | **Separate Coolify services** for Credential Verification Service and `apps/verify-backend` |
