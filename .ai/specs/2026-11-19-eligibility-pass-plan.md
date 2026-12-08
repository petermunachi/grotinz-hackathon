# Eligibility Pass Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Gate `createVirtualMarket` / `commitToVirtualMarket` / `challengeSetResult` with an always-on EIP-712 eligibility pass issued by a new `apps/verify-backend` after Concordium Verify & Access + CCD ownership + SIWE.

**Architecture:** OpenZeppelin EIP-712 mixin on `MarketCore` (breaking ABI); Express verify-backend orchestrates Credential Verification Service + ownership + SIWE and signs passes; Next.js app runs `@concordium/verification-web-ui` then attaches pass to txs. Local Docker verifier only; no contract or Coolify deploy.

**Tech Stack:** Solidity 0.8.30, OZ upgradeable 4.5 (`draft-EIP712Upgradeable` + `ECDSAUpgradeable`), Hardhat, Express + TypeScript, viem (EIP-712/SIWE), `@concordium/web-sdk`, `@concordium/verification-web-ui`, wagmi v2, pnpm/turbo.

**Design doc:** `.ai/specs/2026-11-19-eligibility-pass-design.md`

## Global Constraints

- Chains: ARC testnet `5042002` + local Ganache; EIP-712 `chainId` must match the active network.
- Do **not** deploy contracts to any network as part of this work.
- `apps/verify-backend` is a first-party monorepo package (not a submodule).
- Breaking ABI: gated functions always take `EligibilityPass` + `bytes signature`.
- No `eligibilityRequired` kill-switch — always verify cryptographically.
- Hardhat tests use a fixture eligibility signer + helper (no Concordium).
- Full Concordium Verify & Access path in app + backend; local compose only for verifier.
- No Coolify Dockerfiles in this work.
- Do **not** commit unless the user explicitly asks; skip commit steps otherwise.
- Submodule remotes: contracts changes live in `packages/stpm-contracts`; app changes in `apps/app`; parent gets compose + `apps/verify-backend`.
- Package manager: pnpm only; Node 22.18.0.
- Never commit secrets (`.env`, `private.export`, private keys).

---

## File structure (create / modify)

| Path | Responsibility |
|------|----------------|
| `packages/stpm-contracts/platform/contracts/EligibilityGate.sol` | EIP-712 pass struct, storage, `_requireEligible`, admin setters |
| `packages/stpm-contracts/platform/contracts/MarketCore.sol` | Inherit gate; change create/commit signatures; call `_requireEligible` |
| `packages/stpm-contracts/platform/contracts/MarketOutcomeOracle.sol` | Change `challengeSetResult` signature; call `_requireEligible` |
| `packages/stpm-contracts/platform/helpers/eligibility.ts` | Sign EIP-712 passes for tests |
| `packages/stpm-contracts/platform/helpers/deployment.ts` | After deploy, `setEligibilitySigner` + `setAcceptedPolicyId` |
| `packages/stpm-contracts/platform/helpers/index.ts` | Re-export eligibility helper |
| `packages/stpm-contracts/platform/test/unit-test/EligibilityPass.test.ts` | Focused gate tests |
| `packages/stpm-contracts/platform/test/unit-test/0-CreateVirtualMarket.test.ts` (and other create/commit/challenge callers) | Pass helper on every gated call |
| `apps/verify-backend/**` | New Express service |
| `infra/docker-compose.concordium-verifier.yml` | Local Credential Verification Service |
| `apps/app/lib/eligibility/**` | Client API + pass cache |
| `apps/app/components/eligibility/**` | Client-only Verify UI wrapper |
| `apps/app/web3Api/platformContract.ts` | Append pass + signature |
| `apps/app/connectors/index.ts` + `config/networkConfig.ts` | ARC + local chain support |
| Call sites: `BetReviewDetails.tsx`, `ActiveBet.tsx`, `BettingBox/ActiveBet/Body.tsx`, `ChallengeResult/Body.tsx` | Obtain pass before tx |

---

### Task 1: EligibilityGate mixin + focused Hardhat tests (TDD)

**Files:**
- Create: `packages/stpm-contracts/platform/contracts/EligibilityGate.sol`
- Create: `packages/stpm-contracts/platform/helpers/eligibility.ts`
- Create: `packages/stpm-contracts/platform/test/unit-test/EligibilityPass.test.ts`
- Modify: `packages/stpm-contracts/platform/helpers/index.ts` (export helper)
- Modify: `packages/stpm-contracts/platform/contracts/MarketCore.sol` (inherit + storage init hook + create/commit signatures)
- Modify: `packages/stpm-contracts/platform/contracts/MarketOutcomeOracle.sol` (`challengeSetResult` signature)
- Modify: `packages/stpm-contracts/platform/helpers/deployment.ts` (set signer + policy after deploy)

**Interfaces:**
- Produces: `struct EligibilityPass { address wallet; uint256 deadline; bytes32 policyId; }`
- Produces: `_requireEligible(EligibilityPass calldata pass, bytes calldata signature)`
- Produces: `setEligibilitySigner(address)`, `setAcceptedPolicyId(bytes32)`
- Produces: TS `signEligibilityPass({ signer, verifyingContract, chainId, wallet, deadline, policyId }) → { pass, signature }`
- Produces: policy constant `POLICY_ID = keccak256("grotinz-age18-denylist-v1")` mirrored in TS

- [ ] **Step 1: Write failing Hardhat tests** in `EligibilityPass.test.ts`

```typescript
import { expect } from 'chai';
import { ethers } from 'hardhat';
import { BigNumber } from 'ethers';
import {
  deployMarketCreatorManager,
  deployDummyUSDCoin,
  deployMarketReferralModule,
  resetHardhatNetwork,
  SignerWithAddress,
  toFp18,
  toTimestamp,
  signEligibilityPass,
  ELIGIBILITY_POLICY_ID,
} from '../../helpers';
import { MarketOperationsManager, VirtualMarketCreationParamsStruct } from '../../lib/contracts';

describe('EligibilityPass gate', function () {
  let admin: SignerWithAddress;
  let user: SignerWithAddress;
  let eligibilitySigner: SignerWithAddress;
  let otherSigner: SignerWithAddress;
  let beneficiary: SignerWithAddress;
  let contract: MarketOperationsManager;
  let token: any;
  const vmId = '0x0000000000000000000000000000000000000000000000000ead000000000001';

  async function freshPass(wallet: string, overrides: Partial<{ deadline: number; policyId: string; signer: SignerWithAddress }> = {}) {
    const network = await ethers.provider.getNetwork();
    const deadline = overrides.deadline ?? (await ethers.provider.getBlock('latest')).timestamp + 900;
    return signEligibilityPass({
      signer: overrides.signer ?? eligibilitySigner,
      verifyingContract: contract.address,
      chainId: network.chainId,
      wallet,
      deadline,
      policyId: overrides.policyId ?? ELIGIBILITY_POLICY_ID,
    });
  }

  before(async () => {
    await resetHardhatNetwork();
    [admin, beneficiary, user, eligibilitySigner, otherSigner] = await ethers.getSigners();
    token = await deployDummyUSDCoin(admin);
    const marketReferralModule = await deployMarketReferralModule({
      deployer: admin,
      deployArgs: [],
      initializeArgs: [{ bettorReferralFeePercent: toFp18(0), creatorReferralFeePercent: toFp18(0), referralExpiryWindow: 86400 * 30 }],
    });
    contract = await deployMarketCreatorManager({
      deployer: admin,
      deployArgs: [],
      initializeArgs: [
        {
          tokenMetadataUriTemplate: 'http://example.com/{id}.json',
          protocolFeeBeneficiary: beneficiary.address,
          protocolFeeRate_e18: toFp18(0),
          contractURI: 'http://example.com/contract.json',
        },
        token.address,
      ],
      eligibilitySigner: eligibilitySigner.address,
      acceptedPolicyId: ELIGIBILITY_POLICY_ID,
    });
    await (await contract.setPaymentTokenWhitelist(token.address, true)).wait();
  });

  it('allows createVirtualMarket with valid pass', async () => {
    const { pass, signature } = await freshPass(user.address);
    const tOpen = toTimestamp('2032-01-01T00:00:00');
    const params: VirtualMarketCreationParamsStruct = {
      vmId,
      tOpen,
      tClose: toTimestamp('2032-01-01T12:00:00'),
      tResolve: toTimestamp('2032-01-02T00:00:00'),
      nOutcomes: 2,
      paymentToken: token.address,
      bonusAmount: 0,
      optionalMinCommitmentAmount: 0,
      optionalMaxCommitmentAmount: 0,
      metadata: '0x',
      creatorFeeRate_e18: 0,
      totalFeeRate_e18: 0,
      betaOpen_e18: BigNumber.from(10).pow(18),
    };
    // Adjust fields to match existing VirtualMarketCreationParamsStruct in this repo exactly.
    await expect(contract.connect(user).createVirtualMarket(params, ethers.constants.AddressZero, pass, signature)).to.not.be.reverted;
  });

  it('reverts when msg.sender != pass.wallet', async () => {
    const { pass, signature } = await freshPass(user.address);
    await expect(
      contract.connect(otherSigner).createVirtualMarket(
        /* same params as above with unique vmId */,
        ethers.constants.AddressZero,
        pass,
        signature
      )
    ).to.be.revertedWithCustomError(contract, 'EligibilityWalletMismatch');
  });

  it('reverts when deadline expired', async () => {
    const ts = (await ethers.provider.getBlock('latest')).timestamp;
    const { pass, signature } = await freshPass(user.address, { deadline: ts - 1 });
    await expect(
      contract.connect(user).createVirtualMarket(/* params */, ethers.constants.AddressZero, pass, signature)
    ).to.be.revertedWithCustomError(contract, 'EligibilityPassExpired');
  });

  it('reverts on wrong policyId', async () => {
    const { pass, signature } = await freshPass(user.address, {
      policyId: ethers.utils.id('wrong-policy'),
    });
    await expect(
      contract.connect(user).createVirtualMarket(/* params */, ethers.constants.AddressZero, pass, signature)
    ).to.be.revertedWithCustomError(contract, 'EligibilityBadPolicy');
  });

  it('reverts on bad signer', async () => {
    const { pass, signature } = await freshPass(user.address, { signer: otherSigner });
    await expect(
      contract.connect(user).createVirtualMarket(/* params */, ethers.constants.AddressZero, pass, signature)
    ).to.be.revertedWithCustomError(contract, 'EligibilityBadSigner');
  });
});
```

**Note for implementer:** Copy `VirtualMarketCreationParamsStruct` field layout from `0-CreateVirtualMarket.test.ts` verbatim (do not invent fields). Use distinct `vmId`s per test. Wire `deployMarketCreatorManager` optional args as shown in Step 3.

- [ ] **Step 2: Run tests — expect FAIL**

```bash
cd "packages/stpm-contracts/platform" && pnpm exec hardhat test test/unit-test/EligibilityPass.test.ts
```

Expected: compile errors and/or missing `EligibilityPass` args / custom errors.

- [ ] **Step 3: Implement `EligibilityGate.sol`**

```solidity
// SPDX-License-Identifier: UNLICENSED
pragma solidity 0.8.30;

import "@openzeppelin/contracts-upgradeable/utils/cryptography/draft-EIP712Upgradeable.sol";
import "@openzeppelin/contracts-upgradeable/utils/cryptography/ECDSAUpgradeable.sol";
import "@openzeppelin/contracts-upgradeable/access/AccessControlUpgradeable.sol";

abstract contract EligibilityGate is EIP712Upgradeable, AccessControlUpgradeable {
    using ECDSAUpgradeable for bytes32;

    bytes32 private constant ELIGIBILITY_PASS_TYPEHASH =
        keccak256("EligibilityPass(address wallet,uint256 deadline,bytes32 policyId)");

    struct EligibilityPass {
        address wallet;
        uint256 deadline;
        bytes32 policyId;
    }

    address public eligibilitySigner;
    bytes32 public acceptedPolicyId;

    error EligibilityWalletMismatch();
    error EligibilityPassExpired();
    error EligibilityBadPolicy();
    error EligibilityBadSigner();
    error EligibilityZeroSigner();

    event EligibilitySignerUpdated(address indexed signer);
    event AcceptedPolicyIdUpdated(bytes32 indexed policyId);

    function __EligibilityGate_init(string memory name, string memory version)
        internal
        onlyInitializing
    {
        __EIP712_init(name, version);
    }

    function _requireEligible(EligibilityPass calldata pass, bytes calldata signature) internal view {
        if (msg.sender != pass.wallet) revert EligibilityWalletMismatch();
        if (block.timestamp > pass.deadline) revert EligibilityPassExpired();
        if (pass.policyId != acceptedPolicyId) revert EligibilityBadPolicy();
        bytes32 structHash = keccak256(
            abi.encode(ELIGIBILITY_PASS_TYPEHASH, pass.wallet, pass.deadline, pass.policyId)
        );
        address recovered = _hashTypedDataV4(structHash).recover(signature);
        if (recovered != eligibilitySigner) revert EligibilityBadSigner();
    }

    function setEligibilitySigner(address signer) external onlyRole(DEFAULT_ADMIN_ROLE) {
        if (signer == address(0)) revert EligibilityZeroSigner();
        eligibilitySigner = signer;
        emit EligibilitySignerUpdated(signer);
    }

    function setAcceptedPolicyId(bytes32 policyId) external onlyRole(DEFAULT_ADMIN_ROLE) {
        acceptedPolicyId = policyId;
        emit AcceptedPolicyIdUpdated(policyId);
    }

    uint256[48] private __gap;
}
```

- [ ] **Step 4: Wire inheritance + breaking signatures**

In `MarketCore.sol`:
- Add `EligibilityGate` to the inheritance list (before `MarketInitializerMixin` or as appropriate for C3 linearization — match existing style; resolve any diamond issues with `AccessControlUpgradeable`).
- In `__MarketCore_init`, call `__EligibilityGate_init("GrotinzEligibility", "1");`
- Change signatures:

```solidity
function createVirtualMarket(
    VirtualMarketCreationParams calldata params,
    address optionalReferrer,
    EligibilityPass calldata pass,
    bytes calldata signature
) public whenNotPaused {
    _requireEligible(pass, signature);
    // ... existing body unchanged
}

function commitToVirtualMarket(
    uint256 vmId,
    uint8 outcomeIndex,
    uint256 amount,
    uint256 optionalDeadline,
    address optionalReferrer,
    EligibilityPass calldata pass,
    bytes calldata signature
) public whenNotPaused nonReentrant {
    _requireEligible(pass, signature);
    // ... existing body unchanged
}
```

In `MarketOutcomeOracle.sol`:

```solidity
function challengeSetResult(
    uint256 vmId,
    uint8 challengeOutcomeIndex,
    EligibilityPass calldata pass,
    bytes calldata signature
) external whenNotPaused {
    _requireEligible(pass, signature);
    // ... existing body unchanged
}
```

- [ ] **Step 5: Implement `helpers/eligibility.ts`**

```typescript
import { SignerWithAddress } from './index'; // or hardhat ethers type used in repo
import { BigNumberish, utils } from 'ethers';

export const ELIGIBILITY_POLICY_ID = utils.id('grotinz-age18-denylist-v1');

export async function signEligibilityPass(args: {
  signer: SignerWithAddress;
  verifyingContract: string;
  chainId: number;
  wallet: string;
  deadline: BigNumberish;
  policyId: string;
}): Promise<{ pass: { wallet: string; deadline: BigNumberish; policyId: string }; signature: string }> {
  const pass = {
    wallet: args.wallet,
    deadline: args.deadline,
    policyId: args.policyId,
  };
  const domain = {
    name: 'GrotinzEligibility',
    version: '1',
    chainId: args.chainId,
    verifyingContract: args.verifyingContract,
  };
  const types = {
    EligibilityPass: [
      { name: 'wallet', type: 'address' },
      { name: 'deadline', type: 'uint256' },
      { name: 'policyId', type: 'bytes32' },
    ],
  };
  const signature = await args.signer._signTypedData(domain, types, pass);
  return { pass, signature };
}
```

Export from `helpers/index.ts`.

- [ ] **Step 6: Update `deployMarketCreatorManager` / UUPS helper**

Extend options with optional `eligibilitySigner?: string` and `acceptedPolicyId?: string`. After deploy + role grants:

```typescript
if (eligibilitySigner) {
  await (await contract.setEligibilitySigner(eligibilitySigner)).wait();
}
if (acceptedPolicyId) {
  await (await contract.setAcceptedPolicyId(acceptedPolicyId)).wait();
}
```

Default in tests: if omitted, set signer to `deployer.address` and policy to `ELIGIBILITY_POLICY_ID` so existing suites can adopt the helper uniformly in Task 2.

- [ ] **Step 7: Run eligibility tests — expect PASS**

```bash
pnpm --filter @stpm/contracts exec hardhat test test/unit-test/EligibilityPass.test.ts
```

Expected: all EligibilityPass tests green.

- [ ] **Step 8: Commit (only if user asked)**

```bash
# inside packages/stpm-contracts
git add contracts/EligibilityGate.sol contracts/MarketCore.sol contracts/MarketOutcomeOracle.sol helpers/eligibility.ts helpers/deployment.ts helpers/index.ts test/unit-test/EligibilityPass.test.ts
git commit -m "$(cat <<'EOF'
feat: add EIP-712 eligibility gate on create/commit/challenge

EOF
)"
```

---

### Task 2: Update existing Hardhat suites for breaking ABI

**Files:**
- Modify: all tests calling `createVirtualMarket` / `commitToVirtualMarket` / `challengeSetResult` under `packages/stpm-contracts/platform/test/` (at least `unit-test/0-CreateVirtualMarket.test.ts`, `1-CommitToVirtualMarket.test.ts`, `2-ResolveVirtualMarket.test.ts`, `5-MarketReferralModule.test.ts`, `MarketCreatorManager.test.ts`, `vm-creation.test.ts`, and any navi tests that call these).

**Interfaces:**
- Consumes: `signEligibilityPass`, `ELIGIBILITY_POLICY_ID`, deploy helper signer wiring
- Produces: green full `@stpm/contracts` test suite

- [ ] **Step 1: Grep call sites**

```bash
rg -n "createVirtualMarket|commitToVirtualMarket|challengeSetResult" packages/stpm-contracts/platform/test packages/stpm-contracts/platform/scripts --glob '!**/generated/**'
```

- [ ] **Step 2: For each call, add pass + signature**

Pattern in `before` / per-call:

```typescript
const network = await ethers.provider.getNetwork();
const deadline = (await ethers.provider.getBlock('latest')).timestamp + 3600;
const { pass, signature } = await signEligibilityPass({
  signer: eligibilitySigner, // same key set on contract
  verifyingContract: contract.address,
  chainId: network.chainId,
  wallet: caller.address,
  deadline,
  policyId: ELIGIBILITY_POLICY_ID,
});
await contract.connect(caller).createVirtualMarket(params, referrer, pass, signature);
```

Prefer a tiny local helper `async function eligible(caller)` in each describe to avoid duplication.

- [ ] **Step 3: Run full contract tests**

```bash
pnpm --filter @stpm/contracts test
```

Expected: PASS. Fix any remaining call sites until green.

- [ ] **Step 4: `pnpm contracts:build`** from monorepo root

Expected: Hardhat compile + graph codegen succeed; Typechain ABIs include new args.

- [ ] **Step 5: Commit (only if user asked)** in contracts submodule.

---

### Task 3: Scaffold `@grotinz/verify-backend` + config + health (TDD)

**Files:**
- Create: `apps/verify-backend/package.json`, `tsconfig.json`, `.env.example`, `AGENTS.md`
- Create: `apps/verify-backend/src/index.ts`, `src/config.ts`, `src/app.ts`
- Create: `apps/verify-backend/src/routes/health.ts`
- Create: `apps/verify-backend/src/services/verifierClient.ts`
- Create: `apps/verify-backend/test/health.test.ts` (or `src/**/*.test.ts` with vitest/jest — pick **vitest** for speed)

**Interfaces:**
- Produces: Express app export `createApp(deps)` for testing
- Produces: `GET /health` → `{ status: "ok"|"degraded", verifier: ... }`
- Package name: `@grotinz/verify-backend`
- Scripts: `dev`, `build`, `start`, `test`, `lint`

- [ ] **Step 1: Write failing health test**

```typescript
import { describe, it, expect, vi } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app';

describe('GET /health', () => {
  it('returns ok when verifier healthy', async () => {
    const fetchVerifierHealth = vi.fn().mockResolvedValue({ status: 'healthy' });
    const app = createApp({ fetchVerifierHealth, /* other stubs */ });
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
  });

  it('returns degraded when verifier down', async () => {
    const fetchVerifierHealth = vi.fn().mockRejectedValue(new Error('ECONNREFUSED'));
    const app = createApp({ fetchVerifierHealth });
    const res = await request(app).get('/health');
    expect(res.status).toBe(503);
    expect(res.body.status).toBe('degraded');
  });
});
```

- [ ] **Step 2: Run test — expect FAIL**

```bash
pnpm --filter @grotinz/verify-backend test
```

- [ ] **Step 3: Scaffold package + minimal implementation**

`package.json` essentials:

```json
{
  "name": "@grotinz/verify-backend",
  "private": true,
  "version": "0.1.0",
  "scripts": {
    "dev": "tsx watch src/index.ts",
    "build": "tsc -p tsconfig.json",
    "start": "node dist/index.js",
    "test": "vitest run",
    "lint": "echo 'no lint yet'"
  },
  "dependencies": {
    "cors": "^2.8.5",
    "dotenv": "^16.4.5",
    "express": "^4.19.2",
    "viem": "^2.21.0"
  },
  "devDependencies": {
    "@types/cors": "^2.8.17",
    "@types/express": "^4.17.21",
    "@types/supertest": "^6.0.2",
    "supertest": "^7.0.0",
    "tsx": "^4.19.0",
    "typescript": "^5.6.0",
    "vitest": "^2.1.0"
  }
}
```

Implement `createApp`, `config.ts` reading env with defaults from the design doc, `verifierClient.fetchHealth(baseUrl)`.

- [ ] **Step 4: `pnpm install` from repo root; re-run tests — expect PASS**

- [ ] **Step 5: Commit in parent repo only if user asked.**

---

### Task 4: Pass signer + SIWE + session store + `POST /v1/pass` (TDD)

**Files:**
- Create: `apps/verify-backend/src/services/passSigner.ts`
- Create: `apps/verify-backend/src/services/siwe.ts`
- Create: `apps/verify-backend/src/services/sessionStore.ts`
- Create: `apps/verify-backend/src/routes/pass.ts`
- Create: `apps/verify-backend/test/passSigner.test.ts`, `test/passRoute.test.ts`

**Interfaces:**
- Produces: `signEligibilityPass({ wallet, deadline, policyId }) → signature` using `ELIGIBILITY_SIGNER_PRIVATE_KEY`
- Domain: `{ name: "GrotinzEligibility", version: "1", chainId: ELIGIBILITY_CHAIN_ID, verifyingContract: ELIGIBILITY_VERIFYING_CONTRACT }`
- Session flags: `vpVerified`, `ccdOwnershipVerified`, `ethAddress`, `expiresAt`
- `POST /v1/pass` body: `{ sessionId, siweMessage, siweSignature }` → `{ pass, signature, deadline, policyId }`

- [ ] **Step 1: Golden digest test (must match Hardhat helper)**

```typescript
import { describe, it, expect } from 'vitest';
import { privateKeyToAccount } from 'viem/accounts';
import { signEligibilityPassViem, hashEligibilityPass } from '../src/services/passSigner';

describe('passSigner', () => {
  it('matches known EIP-712 digest', async () => {
    // Use the same private key + domain + message as a Hardhat fixture snapshot
    // recorded in comments from Task 1 helper output (run once, paste digest).
    const pk = '0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80'; // hardhat #0 — test only
    const account = privateKeyToAccount(pk);
    const domain = {
      name: 'GrotinzEligibility',
      version: '1',
      chainId: 31337,
      verifyingContract: '0x5FbDB2315678afecb367f032d93F642f64180aa3' as `0x${string}`,
    };
    const pass = {
      wallet: '0x70997970C51812dc3A010C7d01b50e0d17dc79C8' as `0x${string}`,
      deadline: 2000000000n,
      policyId: '0x...' as `0x${string}`, // ELIGIBILITY_POLICY_ID
    };
    const sig = await signEligibilityPassViem({ account, domain, pass });
    expect(sig).toMatch(/^0x[0-9a-fA-F]{130}$/);
    // Optionally recover and assert account.address
  });
});
```

Cross-check: run Hardhat `_signTypedData` with identical inputs; signatures must recover to the same address (or store expected digest from `hashTypedData`).

- [ ] **Step 2: Run — expect FAIL; implement `passSigner.ts` with viem `signTypedData`; re-run PASS**

- [ ] **Step 3: Session + SIWE tests**

```typescript
it('refuses /v1/pass without vp+ccd', async () => {
  const store = createSessionStore();
  const id = store.create();
  const app = createApp({ sessionStore: store, /* signer, siwe */ });
  const res = await request(app).post('/v1/pass').send({
    sessionId: id,
    siweMessage: '...',
    siweSignature: '0x',
  });
  expect(res.status).toBe(403);
});

it('issues pass when vp+ccd+siwe ok', async () => {
  const store = createSessionStore();
  const id = store.create();
  store.markVpVerified(id);
  store.markCcdVerified(id, 'ccd-account-placeholder');
  // craft valid SIWE for wallet W using test account
  const res = await request(app).post('/v1/pass').send({ sessionId: id, siweMessage, siweSignature });
  expect(res.status).toBe(200);
  expect(res.body.pass.wallet.toLowerCase()).toBe(W.toLowerCase());
  expect(res.body.signature).toMatch(/^0x/);
});
```

- [ ] **Step 4: Implement SIWE verify (viem `verifyMessage` or `siwe` package), TTL deadline = now + `ELIGIBILITY_PASS_TTL_SECONDS`, rate-limit stub (simple in-memory counter per IP)**

- [ ] **Step 5: Tests PASS**

```bash
pnpm --filter @grotinz/verify-backend test
```

---

### Task 5: Verification create/verify routes (TDD)

**Files:**
- Create: `apps/verify-backend/src/routes/verification.ts`
- Create: `apps/verify-backend/src/services/claims.ts` (`getDobUpperBound`, denylist statements)
- Create: `apps/verify-backend/test/claims.test.ts`, `test/verificationRoutes.test.ts`

**Interfaces:**
- `POST /v1/verification/create` → proxies to `POST {VERIFIER_SERVICE_URL}/verifiable-presentations/create-verification-request`
- Body includes `connectionId`, `resourceId`, `contextString`, `requestedClaims` with age + denylist
- `POST /v1/verification/verify` → proxy verify; on success `sessionStore.markVpVerified(sessionId)`

- [ ] **Step 1: Unit-test claim shape**

```typescript
it('builds age AttributeInRange and country AttributeNotInSet', () => {
  const claims = buildRequestedClaims({
    requiredAge: 18,
    blockedCountries: ['US', 'KP'],
    now: new Date('2026-11-19T00:00:00Z'),
  });
  expect(claims.statements).toEqual(
    expect.arrayContaining([
      expect.objectContaining({ type: 'AttributeInRange', attributeTag: 'dob', lower: '19000101' }),
      expect.objectContaining({ type: 'AttributeNotInSet', attributeTag: 'countryOfResidence', set: ['US', 'KP'] }),
    ])
  );
  // upper bound = 20081119 for age 18 on 2026-11-19
  expect(claims.statements.find((s) => s.type === 'AttributeInRange').upper).toBe('20081119');
});
```

- [ ] **Step 2: FAIL → implement `claims.ts` → PASS**

- [ ] **Step 3: Route tests with mocked `verifierClient.createVerificationRequest` / `verifyPresentation`**

- [ ] **Step 4: Implement routes; mount in `createApp`; tests PASS**

---

### Task 6: CCD ownership challenge/verify routes (TDD)

**Files:**
- Create: `apps/verify-backend/src/routes/ccdOwnership.ts`
- Create: `apps/verify-backend/src/services/ccdGrpc.ts`
- Create: `apps/verify-backend/test/ccdOwnership.test.ts`

**Interfaces:**
- `POST /v1/ccd/challenge` body `{ sessionId, accountAddress }` → `{ challenge, expiresAt }` (60–90s)
- `POST /v1/ccd/verify-ownership` body `{ sessionId, accountAddress, signature }` → uses injected `verifyCcdOwnership(account, challenge, signature)`
- On success: `sessionStore.markCcdVerified(sessionId, accountAddress)`
- Never trust client-only verification

- [ ] **Step 1: Write tests for expired challenge, success path, missing session (mock gRPC)**

- [ ] **Step 2: FAIL → implement in-memory challenge map + `ccdGrpc` wrapper around `@concordium/web-sdk` / node client → PASS**

Dependencies to add: `@concordium/web-sdk`, `@grpc/grpc-js` as required by SDK node entry.

---

### Task 7: Local Concordium verifier compose + backend `.env.example`

**Files:**
- Create: `infra/docker-compose.concordium-verifier.yml`
- Create/update: `apps/verify-backend/.env.example`
- Create: `infra/concordium-verifier/README.md` (how to obtain `private.export`, fund CCD, health curl) — short

- [ ] **Step 1: Write compose file** exactly as design (image `0.1.0`, ports 8000/8001, volume mount path `./keys/private.export` documented; add `infra/concordium-verifier/keys/.gitignore` ignoring `private.export`)

- [ ] **Step 2: Document commands in README**

```bash
docker compose -f infra/docker-compose.concordium-verifier.yml up -d
curl -s http://localhost:8000/health
```

- [ ] **Step 3: Manual check if key available; otherwise leave noted as optional for CI**

- [ ] **Step 4: Commit parent only if user asked**

---

### Task 8: App eligibility client + Verify UI shell

**Files:**
- Create: `apps/app/lib/eligibility/types.ts`
- Create: `apps/app/lib/eligibility/api.ts` (fetch wrappers for verify-backend)
- Create: `apps/app/lib/eligibility/passCache.ts`
- Create: `apps/app/components/eligibility/ConcordiumVerifyGate.tsx` (client-only)
- Create: `apps/app/hooks/useEligibilityPass.ts`
- Modify: `apps/app/package.json` — add `@concordium/verification-web-ui` and any Reown peer deps required by the tutorial

**Interfaces:**
- `useEligibilityPass()` → `{ pass, signature, ensurePass(): Promise<{pass, signature}>, clear() }`
- `ensurePass` runs create→verify→ccd→SIWE→`/v1/pass` if cache miss/expired (`deadline - 60s`)
- `ConcordiumVerifyGate` dynamically imported with `{ ssr: false }`

- [ ] **Step 1: Implement API client typed to backend routes from Tasks 4–6**

- [ ] **Step 2: Implement pass cache (module-level Map keyed by checksummed ETH address)**

- [ ] **Step 3: Implement UI wrapper per Concordium docs (`ConcordiumVerificationWebUI`, import CSS, WalletConnect project id from env)**

- [ ] **Step 4: SIWE message: use `SIWE_DOMAIN` / app URL; sign via `useEthersSigner` / wagmi

- [ ] **Step 5: Smoke: `pnpm --filter grotinz-app typecheck` or `build` (may need contracts build first)

Env additions to `public.env.local` / `.env.example` patterns:

```
NEXT_PUBLIC_VERIFY_BACKEND_URL=http://localhost:8787
NEXT_PUBLIC_CONCORDIUM_NETWORK=testnet
NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID=...
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

---

### Task 9: Wire pass into `platformContract` + create/commit/challenge call sites

**Files:**
- Modify: `apps/app/web3Api/platformContract.ts`
- Modify: `apps/app/components/createBetPage/Main/make-prediction/ReviewDetails/BetReviewDetails.tsx`
- Modify: `apps/app/components/betPage/SPA/ActiveBet.tsx`
- Modify: `apps/app/components/betPage/shared/BettingBox/ActiveBet/Body.tsx`
- Modify: `apps/app/components/betPage/shared/BettingBox/ChallengeResult/Body.tsx`

**Interfaces:**
- Consumes: ABI after `contracts:build` with new args
- Produces: all three txs include `pass` + `signature`

- [ ] **Step 1: Extend helpers**

```typescript
export type EligibilityPassArgs = {
  wallet: string;
  deadline: BigNumber | number | bigint;
  policyId: string;
};

export const createNewVirtualMarket = async (
  signer: Signer,
  params: VirtualMarketCreationParamsStruct,
  optionalReferrer: string,
  eligibility: { pass: EligibilityPassArgs; signature: string },
  wagmiParams?: WagmiParams
): Promise<string | null> => {
  const args = [params, optionalReferrer, eligibility.pass, eligibility.signature];
  // both wagmi + ethers paths use args
};
```

Same pattern for `commitToVirtualMarket` and `challengeSetResult`.

- [ ] **Step 2: At each call site, `const { pass, signature } = await ensurePass()` before tx; handle errors with existing toast/error UX**

- [ ] **Step 3: Update any `simulateContract` arg lists to match

- [ ] **Step 4: `pnpm contracts:build && pnpm --filter grotinz-app build`

Expected: build PASS.

---

### Task 10: ARC + local Ganache chain config (no deploy)

**Files:**
- Modify: `apps/app/connectors/index.ts`
- Modify: `apps/app/config/networkConfig.ts`
- Modify: `apps/app/public.env.local` template comments (do not commit secrets)
- Optionally document ARC chain params in `apps/app/AGENTS.md` (short)

**Interfaces:**
- Wagmi chains include local (existing) + custom ARC chain `id: 5042002`
- `ELIGIBILITY_CHAIN_ID` for backend must match selected network when issuing passes for that network

- [ ] **Step 1: Define ARC chain**

```typescript
export const arcTestnet = {
  id: 5042002,
  name: 'ARC Testnet',
  nativeCurrency: { name: 'Ether', symbol: 'ETH', decimals: 18 },
  rpcUrls: { default: { http: [process.env.NEXT_PUBLIC_ARC_RPC_URL || ''] } },
} as const;
```

(Fill RPC URL from team env; if unknown, leave placeholder env var and document.)

- [ ] **Step 2: Ensure local Ganache chain id used in EIP-712 matches Hardhat/Ganache config used by `pnpm dev:stack`**

- [ ] **Step 3: Build app again — PASS**

---

### Task 11: End-to-end verification gate

**Files:** none new (checklist)

- [ ] **Step 1: Run verification commands**

```bash
pnpm --filter @grotinz/verify-backend test
pnpm --filter @grotinz/verify-backend build
pnpm --filter @stpm/contracts test
pnpm contracts:build
pnpm --filter grotinz-app build
pnpm lint
```

- [ ] **Step 2: Optional manual** (if `private.export` present)

1. Start verifier compose + verify-backend + app
2. Unverified wallet → gated tx fails
3. Full Concordium path → pass → create/commit works on local
4. Blocked country / ownership fail → no pass
5. Expired pass → revert

- [ ] **Step 3: Use verification-before-completion — do not claim done without command evidence**

- [ ] **Step 4: Remind user:** push contracts submodule + app submodule separately if committing; parent commit for `apps/verify-backend` + compose + submodule pointers — only when asked.

---

## Plan self-review

| Spec requirement | Task |
|------------------|------|
| EligibilityGate mixin + always-on verify | Task 1 |
| Breaking ABI create/commit/challenge | Tasks 1–2, 9 |
| Admin setEligibilitySigner / setAcceptedPolicyId | Task 1 |
| Hardhat fixture signer + helper | Tasks 1–2 |
| No kill-switch / no deploy | Global + Task 10–11 |
| verify-backend package in monorepo | Task 3 |
| EIP-712 pass + SIWE | Task 4 |
| V&A create/verify + denylist claims | Task 5 |
| CCD ownership required | Task 6 |
| Local docker compose verifier | Task 7 |
| App Verify UI + pass cache | Task 8 |
| Wire web3Api + call sites | Task 9 |
| ARC + Ganache config | Task 10 |
| Verification commands | Task 11 |
| No Coolify / no bot-backend / no dual signers | Out of scope (omitted) |

**Placeholder scan:** EligibilityPass.test.ts notes say “adjust struct fields to match repo” — implementer must copy from `0-CreateVirtualMarket.test.ts` (explicit). ARC RPC URL may be env-only placeholder — documented in Task 10.

**Type consistency:** `EligibilityPass` fields `wallet` / `deadline` / `policyId` consistent across Solidity, Hardhat helper, viem signer, and app `EligibilityPassArgs`.
