# Verified Challenge + Checker Majority Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Verified users challenge with CCD-anchored evidence; hosts cannot challenge their own markets; three allowlisted AI checkers vote on-chain; contract auto-finalizes at 2-of-3.

**Architecture:** Upgrade `MarketOutcomeOracle` (host block, evidence hash, `authorizedCheckers`, `submitChallengeVote`, auto-finalize). Extend `resolver-agent` with `POST /v1/challenge-evidence`. Add `apps/checker-agent` (Gemini + badge → vote). Thin app challenge UX.

**Tech Stack:** Solidity 0.8.30, Hardhat, The Graph AS, Express, vitest, viem, Gemini REST, Concordium `RegisterData`, Next.js app.

## Global Constraints

- Design: `.ai/specs/2026-11-26-verified-challenge-design.md` (approved)
- Jury: on-chain multi-submit; finalize at **2-of-3** agreeing `outcomeIndex`
- Checkers: exactly **3** admin-set ETH addresses; badge fail-closed **off-chain** only
- Challenge evidence: parallel CCD via resolver-agent API; hash passed into `challengeSetResult`
- Keep operator `finalizeChallenge` as emergency fallback
- Out of scope: x402 (#5), verified-host UI (#6), on-chain badge oracle
- No commits unless the user asks
- Submodules: contracts in `packages/stpm-contracts`; app in `apps/app`; parent for resolver/checker packages
- After ABI change: `pnpm contracts:build` then refresh app types

---

## File map

| File | Responsibility |
|------|----------------|
| `MarketOutcomeOracle.sol` | Host block, evidence hash, checkers, votes, auto-finalize |
| `lib/helpers/sol-enums.ts` + subgraph schema/mapping | `CheckerFinalizedChallenge` (+ vote entity if needed) |
| Hardhat tests | Host block, votes, 2-of-3, operator fallback |
| `apps/resolver-agent` challenge-evidence route | CCD fingerprint for challengers |
| `apps/checker-agent/**` | New package: review + `submitChallengeVote` |
| `apps/app` ChallengeResult + platformContract | Evidence UX + new ABI args |
| Upgrade script | Arc UUPS + `setAuthorizedCheckers` |

---

### Task 1: Contracts — host block + evidence hash + checker votes

**Files:**
- Modify: `packages/stpm-contracts/platform/contracts/MarketOutcomeOracle.sol`
- Modify: `packages/stpm-contracts/platform/lib/helpers/sol-enums.ts`
- Modify: enum wrappers / subgraph mirrors as required by existing patterns
- Create/Modify: `packages/stpm-contracts/platform/test/unit-test/ChallengeCheckers.test.ts`
- Update: helpers that call `challengeSetResult` (e.g. `helpers/gated-market-calls.ts`, demo scripts) to pass `bytes32 evidenceHash`

**Interfaces:**
- Produces:
  - `error CreatorCannotChallenge();`
  - `challengeSetResult(uint256 vmId, uint8 challengeOutcomeIndex, EligibilityPass pass, bytes signature, bytes32 evidenceHash)`
  - `address[3] public authorizedCheckers;`
  - `function setAuthorizedCheckers(address[3] calldata checkers) external onlyRole(DEFAULT_ADMIN_ROLE);`
  - `function submitChallengeVote(uint256 vmId, uint8 outcomeIndex) external;`
  - `ResultUpdateAction.CheckerFinalizedChallenge` (enum value **6**)
  - Optional event `ChallengeVote(uint256 indexed vmId, address indexed checker, uint8 outcomeIndex);`
- Internal: `_finalizeChallenged(uint256 vmId, uint8 finalOutcomeIndex, ResultUpdateAction action)` shared by vote path + operator `finalizeChallenge`

**Storage sketch (append; shrink `__gap`):**

```solidity
struct Resolution {
    ResolutionState state;
    uint8 setOutcomeIndex;
    uint32 tResultChallengeMax;
    uint8 challengeOutcomeIndex;
    address challenger;
    bytes32 challengeEvidenceHash; // NEW
}

address[3] public authorizedCheckers;
mapping(uint256 => mapping(address => bool)) private _challengeVoted;
mapping(uint256 => mapping(uint8 => uint8)) private _challengeVoteCount; // outcome → count
```

- [ ] **Step 1: Write failing Hardhat tests**

Create `test/unit-test/ChallengeCheckers.test.ts` covering:

1. Creator cannot `challengeSetResult` (expect `CreatorCannotChallenge`)
2. Non-creator can challenge with `evidenceHash`
3. Non-checker `submitChallengeVote` reverts
4. Checker can vote once; second vote from same checker reverts
5. Two checkers voting same outcome auto-finalizes (`state == Complete`); bond rules match challenger-correct path when outcome == `challengeOutcomeIndex`
6. Operator `finalizeChallenge` still works if still `Challenged`

Follow existing fixtures from `AuthorizedResolver.test.ts` / `NativeChallengeBond.test.ts` (eligibility helpers, create market, setResult, etc.).

- [ ] **Step 2: Run tests — expect FAIL**

```bash
cd packages/stpm-contracts/platform && pnpm exec hardhat test test/unit-test/ChallengeCheckers.test.ts
```

- [ ] **Step 3: Implement Oracle changes**

Key logic:

```solidity
error CreatorCannotChallenge();
error UnauthorizedChecker();
error AlreadyVoted();
error InvalidCheckerSet();

function challengeSetResult(..., bytes32 evidenceHash) external payable {
    _requireEligible(pass, signature);
    // ... existing state checks ...
    if (_msgSender() == getVirtualMarketCreator(vmId)) revert CreatorCannotChallenge();
    resolution.challengeEvidenceHash = evidenceHash;
    // ... existing challenger / bond ...
}

function setAuthorizedCheckers(address[3] calldata checkers) external onlyRole(DEFAULT_ADMIN_ROLE) {
    for (uint256 i = 0; i < 3; i++) {
        if (checkers[i] == address(0)) revert InvalidCheckerSet();
    }
    authorizedCheckers = checkers;
}

function submitChallengeVote(uint256 vmId, uint8 outcomeIndex) external whenNotPaused {
    Resolution storage resolution = resolutions[vmId];
    if (resolution.state != ResolutionState.Challenged) revert WrongResolutionState(resolution.state);
    address sender = _msgSender();
    if (!_isAuthorizedChecker(sender)) revert UnauthorizedChecker();
    if (_challengeVoted[vmId][sender]) revert AlreadyVoted();
    CreatedVirtualMarketParams memory vmParams = getVirtualMarketParams(vmId);
    if (outcomeIndex >= vmParams.nOutcomes) revert OutcomeIndexOutOfRange();

    _challengeVoted[vmId][sender] = true;
    uint8 count = _challengeVoteCount[vmId][outcomeIndex] + 1;
    _challengeVoteCount[vmId][outcomeIndex] = count;
    emit ChallengeVote(vmId, sender, outcomeIndex);

    if (count >= 2) {
        _finalizeChallenged(vmId, outcomeIndex, ResultUpdateAction.CheckerFinalizedChallenge);
    }
}
```

Refactor `finalizeChallenge` body into `_finalizeChallenged` (bond + `_resolve` + emit).

Add `CheckerFinalizedChallenge` to Solidity enum, `sol-enums.ts`, and AS wrappers.

Shrink `__gap` (e.g. 49 → account for `address[3]` + mappings live elsewhere; for upgradeable OZ pattern, new state vars consume gap slots — set gap to leave room after new vars).

- [ ] **Step 4: Run tests — expect PASS**

```bash
cd packages/stpm-contracts/platform && pnpm exec hardhat test test/unit-test/ChallengeCheckers.test.ts
```

Also run related challenge tests that break on ABI change; fix call sites.

- [ ] **Step 5: Commit (only if user asked)**

---

### Task 2: Subgraph — enum + challengeEvidenceHash + votes

**Files:**
- Modify: `packages/stpm-contracts/platform/subgraph/schema.graphql`
- Modify: `packages/stpm-contracts/platform/subgraph/assemblyscript/result-update-action.ts`
- Modify: `packages/stpm-contracts/platform/subgraph/assemblyscript/mapping.ts` (`handleResultUpdate` + new `ChallengeVote` handler)
- Modify: `subgraph.template.yaml` eventHandlers
- Modify: app `lib/helpers/sol-enums.ts` / generated schema after codegen

**Interfaces:**
- Schema: `ResultUpdateAction.CheckerFinalizedChallenge`
- `VirtualMarket.challengeEvidenceHash: Bytes` (optional)
- Entity `ChallengeVote { id, vm, checker, outcomeIndex, txHash, timestamp }`
- Mapping: case `6` → `CheckerFinalizedChallenge` in ordinal switch (critical — avoid 1.1.2-style abort)

- [ ] **Step 1: Extend schema + AS ordinal case 6**

```graphql
enum ResultUpdateAction {
  # ...existing...
  ResolverSetResult
  CheckerFinalizedChallenge
}
```

```ts
case 6:
  return ResultUpdateAction.CheckerFinalizedChallenge;
```

- [ ] **Step 2: Wire ChallengeVote handler + store evidence hash on challenge**

On `SomeoneChallengedSetResult`, if ABI/event exposes hash via resolution load from contract call **or** pass through a new event field — prefer reading `resolutions(vmId)` in mapping after challenge if already the pattern; else add `challengeEvidenceHash` to a dedicated event. Simplest: contract already stores it; mapping `resolutions` eth_call after challenge to set VM field.

- [ ] **Step 3: `graph codegen` + `graph build`**

```bash
pnpm --filter @stpm/contracts graph:codegen
# or package script used in repo
```

- [ ] **Step 4: Commit (only if user asked)**

---

### Task 3: Challenge evidence API on resolver-agent

**Files:**
- Create: `apps/resolver-agent/src/services/challengeEvidence.ts`
- Create: `apps/resolver-agent/src/routes/challengeEvidence.ts`
- Modify: `apps/resolver-agent/src/app.ts`, `src/index.ts`
- Create: `apps/resolver-agent/test/challengeEvidence.test.ts`

**Interfaces:**
- `POST /v1/challenge-evidence`
- Body: `{ vmId, challenger, proposedOutcomeIndex, evidenceText?, evidenceUrl? }`
- Returns: `{ evidenceHash, concordiumTxHash, concordiumExplorerUrl }`
- Reuse `createConcordiumAnchor` + sorted-key fingerprint (`kind: "challenge"`)

- [ ] **Step 1: Failing route tests** (mock anchor)

Assert 400 without evidence; 200 with mocked anchor returns 64-char hash.

- [ ] **Step 2: Implement service + route**

Canonical JSON per design; fetch URL if provided (reuse `fetchSourceBody` truncate); `sha256` text/body fields.

- [ ] **Step 3: `pnpm --filter @grotinz/resolver-agent test` PASS**

- [ ] **Step 4: Commit (only if user asked)**

---

### Task 4: `apps/checker-agent` package

**Files:**
- Create: `apps/checker-agent/package.json` (`@grotinz/checker-agent`), `src/index.ts`, `src/config.ts`, `src/services/review.ts`, `src/services/vote.ts`, `test/*.ts`
- Modify: root `pnpm-workspace` / `package.json` if needed (workspace already `apps/*`)

**Interfaces:**
- `POST /v1/review { vmId }` → badge check → Gemini → `submitChallengeVote` via viem
- Env: `CHECKER_PRIVATE_KEY`, `AGENT_BADGE`, `PLATFORM_CONTRACT_ADDRESS`, `GEMINI_*`, `GRAPHQL_QUERIES_URL`, `AGENT_REGISTRY_BASE_URL`, `RESOLVER_ETH_ADDRESS` (checker address)

Reuse/copy patterns from resolver-agent (`badgeCheck`, `geminiJudge`) — prefer thin local wrappers importing shared logic **or** duplicate minimal copies to avoid premature shared package (YAGNI: duplicate small helpers OK for hackathon).

Gemini prompt: given market title, set outcome, challenge outcome, resolver rationale, challenger evidence → `{ outcomeIndex, rationale }`.

- [ ] **Step 1: Scaffold + failing review test with mocks**
- [ ] **Step 2: Implement review + vote**
- [ ] **Step 3: `pnpm --filter @grotinz/checker-agent test` PASS**
- [ ] **Step 4: Commit (only if user asked)**

---

### Task 5: App — challenge UX + ABI

**Files:**
- Modify: `apps/app/web3Api/platformContract.ts` — add `evidenceHash: string` arg to `challengeSetResult`
- Modify: `apps/app/components/betPage/shared/BettingBox/ChallengeResult/Body.tsx` — evidence fields, call evidence API, host disable
- Create: `apps/app/lib/challenge/anchorEvidence.ts` (fetch `NEXT_PUBLIC_RESOLVER_AGENT_URL/v1/challenge-evidence`)
- After contracts build: refresh `@stpm/contracts` / typechain consumed by app

**Interfaces:**
- `challengeSetResult(..., evidenceHash: \`0x${string}\`)`
- Host: if `address === virtualMarket.creator` → disable challenge button + message

- [ ] **Step 1: Wire API + form fields (evidence text/url)**
- [ ] **Step 2: Pass hash into contract helper**
- [ ] **Step 3: Host cannot challenge in UI**
- [ ] **Step 4: Manual smoke checklist in report (no full e2e required in CI)**
- [ ] **Step 5: Commit in app submodule (only if user asked)**

---

### Task 6: Arc upgrade + demo wiring

**Files:**
- Create/Modify: `packages/stpm-contracts/platform/scripts/upgrade-mom-challenge-checkers.ts` (upgrade + `setAuthorizedCheckers`)
- Update demo scripts ABI calls with `evidenceHash`
- Docs: short `apps/checker-agent/README.md` — run 3 instances

- [ ] **Step 1: Script upgrades MOM, sets three checker addresses from env**
- [ ] **Step 2: Deploy subgraph version bump (e.g. `1.1.4`) with case 6 — **do not leave live indexer without CheckerFinalizedChallenge**
- [ ] **Step 3: Manual demo notes**

```text
1. Upgrade + setAuthorizedCheckers([c1,c2,c3])
2. Resolve market (existing Gemini resolver)
3. Challenger: evidence API → challengeSetResult
4. Run three checker-agents /v1/review
5. Confirm 2-of-3 → Complete + bond routing
```

- [ ] **Step 4: Commit (only if user asked)**

---

## Spec coverage checklist

| Spec requirement | Task |
|------------------|------|
| Host cannot challenge | 1, 5 |
| Evidence hash on challenge + CCD API | 1, 3, 5 |
| 3 authorized checkers | 1, 6 |
| submitChallengeVote + 2-of-3 | 1 |
| Operator finalize fallback | 1 |
| Subgraph enum 6 / no abort | 2, 6 |
| Checker-agent badge + Gemini | 4 |
| App UX | 5 |
| x402 / host badges | Out of scope |

## Plan self-review

- No TBD placeholders; ABI break called out for helpers/app
- Enum ordinal **6** documented for subgraph (learned from 1.1.2 failure)
- Types aligned across tasks for `evidenceHash` and vote API
