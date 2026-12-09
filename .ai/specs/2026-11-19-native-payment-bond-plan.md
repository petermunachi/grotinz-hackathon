# Native Payment + Challenge Bond Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Support Arc native USDC as virtual-market payment token and challenge bond (EEEE sentinel), including native fee settlement, with a new Arc deploy, Goldsky update, and app payable/skip-approve UX — without migrating old dummy-USDC markets.

**Architecture:** `PaymentAssetLib` provides `pull`/`push` for ERC-20 or native (`NATIVE_TOKEN = 0xEeee…EEeE`). MOM/oracle/referral use the lib; FeeRouter/PRV/NaviBuyback accept native when the fee asset is `NATIVE_TOKEN`. Measure EIP-170 after library extraction; split manager only if still over 24KB. Exact `msg.value` or revert.

**Tech Stack:** Solidity 0.8.30, Hardhat, OpenZeppelin upgradeable, Graph subgraph, Next.js app (wagmi 3 / viem), pnpm/turbo.

**Design doc:** `.ai/specs/2026-11-19-native-payment-bond-design.md`

## Scope note (execution waves)

User chose **full stack** in one initiative. Execute as **three waves** (can be separate PRs, same plan):

| Wave | Deliverable |
|------|-------------|
| A | Lib + MOM/oracle/referral native + Hardhat + size gate |
| B | FeeRouter / PRV / NaviBuyback native + fee E2E |
| C | Subgraph + app + Arc deploy + Goldsky + env |

Do not start Wave C until Waves A–B are green.

## Global Constraints

- Sentinel: `NATIVE_TOKEN = 0xEeeeeEeeeEeEeeEeEeEeeEEEeeeeEeeeeeeeEEeE` (never `address(0)` for native).
- Both payment and bond may be native; ERC-20 paths must keep working.
- `msg.value` must **exactly** equal required native amount; else revert.
- Native decimals / bond scaling: **18**.
- New MOM (+ related) deploy only; **no** migration of existing Arc dummy-USDC VMs.
- Full native fees in v1; on Arc `buybackUsdc` may be `NATIVE_TOKEN` (1:1, no swap).
- EIP-170: library-first; if MOM runtime bytecode > `24576`, split manager (same sentinel API).
- Do **not** commit unless the user explicitly asks; skip commit steps otherwise.
- Work in submodules: contracts in `apps/grotinz-contracts`, app in `apps/app`.
- Package manager: pnpm; Node 22.18.0.
- Never commit secrets.

---

## File structure (create / modify)

| Path | Responsibility |
|------|----------------|
| `apps/grotinz-contracts/platform/contracts/library/PaymentAssetLib.sol` | `NATIVE_TOKEN`, `isNative`, `pull`, `push` |
| `apps/grotinz-contracts/platform/test/unit-test/PaymentAssetLib.test.ts` | Lib unit tests (via harness) |
| `apps/grotinz-contracts/platform/contracts/dev/test/PaymentAssetLibHarness.sol` | Expose lib for Hardhat |
| `MarketCore.sol` | Whitelist + create/commit/claim/fees via lib; payable |
| `MarketOutcomeOracle.sol` | Native bond pull/push |
| `library/VirtualMarkets.sol` | Refunds via lib |
| `MarketReferralModule.sol` | Rewards/sweeps via lib |
| `navi/FeeRouter.sol` (+ interfaces) | Native-aware settle |
| `navi/ProtocolReserveVault.sol` | Native deposit |
| `navi/NaviBuyback.sol` | Native USDC deposit when `buybackUsdc == NATIVE_TOKEN` |
| `helpers/deployment.ts` | Native deploy flags; skip dummy USDC when both native |
| Size script / Hardhat check | Fail CI if MOM > 24KB without split |
| Subgraph mappings + `schema.graphql` | Sentinel payment token metadata |
| `apps/app/utils/nativeAsset.ts` (+ tests) | `isNativePaymentToken`, value helpers |
| App bet/create/challenge call sites | `value` + skip approve |
| App env / network config | New Arc addresses after deploy |

---

### Task 1: PaymentAssetLib + harness + unit tests (TDD)

**Files:**
- Create: `apps/grotinz-contracts/platform/contracts/library/PaymentAssetLib.sol`
- Create: `apps/grotinz-contracts/platform/contracts/dev/test/PaymentAssetLibHarness.sol`
- Create: `apps/grotinz-contracts/platform/test/unit-test/PaymentAssetLib.test.ts`
- Modify: Hardhat compile path already includes `contracts/`

**Interfaces:**
- Produces:
```solidity
library PaymentAssetLib {
  address constant NATIVE_TOKEN = 0xEeeeeEeeeEeEeeEeEeEeeEEEeeeeEeeeeeeeEEeE;
  function isNative(address token) internal pure returns (bool);
  function pull(IERC20Upgradeable token, address from, uint256 amount) internal;
  function push(IERC20Upgradeable token, address to, uint256 amount) internal;
}
```
- Harness: `payable` functions `pullNative(uint256 amount)`, `pushNative(address to, uint256 amount)`, `pullErc20(...)`, plus `receive() external payable`.
- Errors: `NativeValueMismatch`, `NativeTransferFailed`, `UnexpectedMsgValue`

- [ ] **Step 1: Write failing Hardhat tests** covering:
  - `isNative(NATIVE_TOKEN) == true`, random address false
  - Native pull: send exact `value` → harness balance increases by amount
  - Native pull wrong value → revert `NativeValueMismatch`
  - Native push → recipient balance increases
  - ERC-20 pull/push still work; ERC-20 pull with nonzero `msg.value` → `UnexpectedMsgValue`

- [ ] **Step 2: Run tests — expect FAIL** (lib/harness missing)

```bash
pnpm --filter @grotinz/contracts test -- --grep PaymentAssetLib
```

- [ ] **Step 3: Implement library + harness** (minimal)

Native pull pattern for harness/tests: require `msg.value == amount` then retain ETH/native on harness.  
Native push: `(bool ok,) = to.call{value: amount}(""); if (!ok) revert NativeTransferFailed();`  
ERC-20: `SafeERC20Upgradeable` transferFrom/transfer; if `msg.value != 0` revert `UnexpectedMsgValue`.

- [ ] **Step 4: Run tests — expect PASS**

- [ ] **Step 5: Commit** (only if user asked)

```bash
cd apps/grotinz-contracts
git add platform/contracts/library/PaymentAssetLib.sol platform/contracts/dev/test/PaymentAssetLibHarness.sol platform/test/unit-test/PaymentAssetLib.test.ts
git commit -m "$(cat <<'EOF'
feat: add PaymentAssetLib for native and ERC-20 asset moves

EOF
)"
```

---

### Task 2: Wire MarketCore create/commit/claim to PaymentAssetLib

**Files:**
- Modify: `MarketCore.sol` (bonus pull, commit pull, payout/fee/creator pushes)
- Modify: `library/VirtualMarkets.sol` (cancel/refund pushes)
- Test: extend create/commit tests + new `NativePaymentMarket.test.ts`

**Interfaces:**
- Consumes: `PaymentAssetLib`
- `createVirtualMarket` / `commitToVirtualMarket` become `payable`
- After all native pulls in a function, assert `msg.value` accounting: simplest approach — **single** native pull per call with `require(msg.value == amount)` inside lib when native; for create with bonus, required value = `bonusAmount` if payment native

- [ ] **Step 1: Failing tests** — create VM with `paymentToken = NATIVE_TOKEN` (whitelist first), commit with `value`, claim payout; ERC-20 regression still passes

- [ ] **Step 2: Implement** — replace `safeTransferFrom`/`safeTransfer` on `vm.paymentToken` with lib pull/push; whitelist admin can whitelist `NATIVE_TOKEN`

- [ ] **Step 3: Pass tests + compile**

```bash
pnpm contracts:build
pnpm --filter @grotinz/contracts test -- --grep "NativePayment|CreateVirtual|commit"
```

- [ ] **Step 4: Commit** (if asked)

---

### Task 3: Native challenge bond in MarketOutcomeOracle

**Files:**
- Modify: `MarketOutcomeOracle.sol` (`challengeSetResult`, resolve/refund bond transfers)
- Modify: MOM init still takes bond token address — pass `NATIVE_TOKEN` in native deploy
- Test: `NativeChallengeBond.test.ts`

**Interfaces:**
- `_bondAmount()`: if `PaymentAssetLib.isNative(address(_bondUsdErc20Token))` use `18` decimals; else `token.decimals()`
- `challengeSetResult` → `payable`; pull bond via lib

- [ ] **Step 1: Failing tests** — challenge with `value == bondAmount`; wrong value reverts; refund/forfeit push native

- [ ] **Step 2: Implement + pass**

- [ ] **Step 3: Commit** (if asked)

---

### Task 4: Referral module native pushes

**Files:**
- Modify: `MarketReferralModule.sol` (reward + sweep transfers)
- Test: extend referral unit test with native payment VM

- [ ] **Step 1–4:** TDD replace paymentToken transfers with lib push; pass; commit if asked

---

### Task 5: Bytecode size gate

**Files:**
- Create: `apps/grotinz-contracts/platform/scripts/checkMomSize.ts` (or extend existing size tooling)
- Modify: `package.json` script `check:mom-size`

- [ ] **Step 1:** After `pnpm contracts:build`, read MOM artifact `deployedBytecode` length/2 ≤ 24576
- [ ] **Step 2:** If over: plan Task 5b — extract further modules / lean manager per design (do not ship oversize)
- [ ] **Step 3:** Document measured size in task report

```bash
pnpm --filter @grotinz/contracts exec hardhat run scripts/checkMomSize.ts
```

---

### Task 6: FeeRouter + PRV + NaviBuyback native (Wave B)

**Files:**
- Modify: `navi/FeeRouter.sol`, `IFeeRouter.sol` as needed
- Modify: `navi/ProtocolReserveVault.sol`, `IProtocolReserveVault.sol`
- Modify: `navi/NaviBuyback.sol`, `INaviBuyback.sol`
- Modify: `MarketCore` resolution fee transfer → lib push to FeeRouter when native
- Test: extend `FeeWaterfallE2E` / new `NativeFeeWaterfall.test.ts`

**Behavior:**
- MOM pushes native protocol fee to FeeRouter, then `settleMarketFees`
- FeeRouter: if payment token native, split using native pushes; if `buybackUsdc == NATIVE_TOKEN`, buyback leg is native (no swap)
- PRV/NaviBuyback: `receive()` + deposit accounting for native

- [ ] **Step 1: Failing E2E** — native market resolve → ops vault + buyback balances increase in native
- [ ] **Step 2: Implement + pass**
- [ ] **Step 3: Re-run size gate**
- [ ] **Step 4: Commit** (if asked)

---

### Task 7: Deployment helpers

**Files:**
- Modify: `helpers/deployment.ts` (+ exports)
- Add flags: `useNativePayment: boolean`, `useNativeBond: boolean`
- When both true: skip `deployDummyUSDCoin`; whitelist `NATIVE_TOKEN`; init bond with `NATIVE_TOKEN`; set FeeRouter `buybackUsdc` to `NATIVE_TOKEN` on Arc-style deploys

- [ ] **Step 1:** Unit/deploy smoke in Hardhat using flags
- [ ] **Step 2:** Commit (if asked)

---

### Task 8: Subgraph (Wave C)

**Files:**
- Modify: `subgraph/schema.graphql` — allow PaymentToken for sentinel (name/symbol/decimals synthetic)
- Modify: mappings that create `PaymentToken` on whitelist — if address is EEEE, set `name="Native USDC"`, `symbol="USDC"`, `decimals=18` without ERC-20 calls
- Bump subgraph manifest for new MOM address/start block (placeholders until deploy)

- [ ] **Step 1:** Codegen + build subgraph
- [ ] **Step 2:** Commit (if asked)

---

### Task 9: App native helpers + call sites

**Files:**
- Create: `apps/app/utils/nativeAsset.ts`
- Create: `apps/app/tests/nativeAsset.test.ts`
- Modify: create/commit/challenge paths (`BetReviewDetails`, ActiveBet bodies, ChallengeResult) to pass `value` and skip approve when native
- Modify: labels — when payment native on Arc, use `USDC` (not Dummy)
- Reuse wagmi native `useBalance` for payment when native

```typescript
export const NATIVE_TOKEN = "0xEeeeeEeeeEeEeeEeEeEeeEEEeeeeEeeeeeeeEEeE" as const;
export function isNativePaymentToken(address?: string): boolean {
  return !!address && address.toLowerCase() === NATIVE_TOKEN.toLowerCase();
}
```

- [ ] **Step 1: Jest for helper**
- [ ] **Step 2: Wire txs**
- [ ] **Step 3: `tsc --noEmit`**
- [ ] **Step 4: Commit** (if asked)

---

### Task 10: Arc deploy + Goldsky + env

**Files / ops:**
- Deploy scripts / Hardhat network Arc with native flags
- Record addresses + start block (e.g. `.deploy-arc-testnet-native.json`)
- Goldsky deploy new version
- Update `apps/app` network config / `public.env.*` MOM, referral, fee router, USDC→native sentinel, buyback USDC

- [ ] **Step 1: Deploy + verify on explorer**
- [ ] **Step 2: Goldsky**
- [ ] **Step 3: Point app env at new stack**
- [ ] **Step 4: Manual smoke checklist** (design success criteria)
- [ ] **Step 5: Commit address artifacts** (if asked; never commit private keys)

---

### Task 11: Final verification

```bash
pnpm contracts:build
pnpm --filter @grotinz/contracts test
pnpm --filter @grotinz/contracts exec hardhat run scripts/checkMomSize.ts
pnpm --filter grotinz-app exec jest tests/nativeAsset.test.ts
pnpm --filter grotinz-app exec tsc --noEmit
```

Manual Arc checklist from design success criteria.

---

## Spec coverage self-review

| Design requirement | Tasks |
|--------------------|-------|
| PaymentAssetLib + EEEE sentinel | 1 |
| Native payment create/commit/claim | 2 |
| Native bond | 3 |
| Referral native | 4 |
| EIP-170 measure/split | 5 (+5b if needed) |
| Native fees | 6 |
| Deploy helpers | 7 |
| Subgraph | 8 |
| App | 9 |
| Arc + Goldsky | 10 |
| Verification | 11 |
| No old VM migration | 10 (new deploy only) |

## Placeholder scan

Normative tasks name files, errors, sentinel, and commands. Deploy addresses filled at Task 10 from live deploy output (not TBD in design sense).
