# Native payment token + challenge bond — technical design (approved)

> Status: **Approved for planning** (2026-11-19)  
> Related: [`2026-11-19-wagmi-arc-wallet-refresh-design.md`](./2026-11-19-wagmi-arc-wallet-refresh-design.md)  
> Architecture approach: **2** — native library/module first; measure EIP-170; split manager only if still over 24KB

## Problem

On **ARC testnet**, gas is **native USDC (18 decimals)**. Markets and challenge bonds are hard-wired to **ERC-20** (`SafeERC20` transferFrom/transfer). Operators deploy **MarketMockUSDC**; users approve and hold a second “USDC” that is not the gas asset. Native payment + bond align Arc UX with a single asset.

## Locked product decisions

| Topic | Choice |
|-------|--------|
| First release assets | **Both** payment and challenge bond may be native |
| Sentinel | Dedicated non-zero `NATIVE_TOKEN = 0xEeeeeEeeeEeEeeEeEeEeeEEEeeeeEeeeeeeeEEeE` (not `address(0)`) |
| Fees / Navi | **Full native** in v1 — FeeRouter, ProtocolReserveVault, NaviBuyback accept native when fee asset is `NATIVE_TOKEN` |
| Rollout | **New MOM (+ related) deploy only**; no migration of existing dummy-USDC Arc VMs |
| EIP-170 | Library-first; if still >24KB → **split** into leaner native-capable manager (same sentinel API) |
| Delivery this cycle | **Full stack** — contracts + fee adapters + Hardhat tests + subgraph + app + Arc redeploy/Goldsky |
| `msg.value` | **Exact** match; under/over → revert |
| Native decimals | **18** (Arc); bond amount scales with 18 when bond is native |
| Architecture | Approach **2** (native payment lib + fee adapters; size escape hatch) |

## Scope

### In scope

- `PaymentAssetLib` (or equivalent): `isNative`, `pull`, `push`
- `MarketCore` / `MarketOutcomeOracle` / `VirtualMarkets` / referral: use lib; payable create (bonus), commit, challenge
- Whitelist `NATIVE_TOKEN`; bond token may be `NATIVE_TOKEN`
- FeeRouter + PRV + NaviBuyback native settle/deposit when applicable; on Arc native USDC **is** buyback USDC (no swap for native markets)
- Deployment helpers: native bond + whitelist native payment; skip dummy USDC when both native
- Hardhat unit + fee E2E; bytecode size measurement
- Subgraph: index EEEE sentinel; new Goldsky version + start block
- App: skip approve, send `value`, native balances, USDC labeling when gas+payment(+bond) native
- New Arc deploy + env address updates

### Out of scope

- Migrating existing Arc dummy-USDC VMs
- WETH-style wrap-only as primary Arc UX
- Changing outcome math, fee BPS, or eligibility pass ABI
- Committing/pushing unless explicitly requested

## Affected packages

- [x] `apps/grotinz-contracts` — Solidity, deploy helpers, tests, subgraph
- [x] `apps/app` — payable txs, balances, labels, create-market payment choice
- [x] Goldsky / subgraph deploy
- [x] Fee / vault / buyback contracts in-repo
- [ ] `apps/bot-frontend` / `apps/bot-backend` — none unless they hardcode ERC-20 USDC only (check; fix only if blocking)

## Architecture

```text
NATIVE_TOKEN = 0xEeee…EEeE

User (msg.value)
    │
    ▼
MOM payable entry (create/commit/challenge)
    │  PaymentAssetLib.pull(NATIVE_TOKEN, …)
    ▼
Native balance held on MOM / FeeRouter as today for ERC-20
    │
    ├── PaymentAssetLib.push → user payouts / refunds / referral
    └── settleMarketFees → FeeRouter → PRV / buyback / referral (native on Arc)
```

### PaymentAssetLib

- `NATIVE_TOKEN` constant
- `isNative(address token) → bool`
- `pull(token, from, amount)` — ERC-20 `safeTransferFrom` **or** require `msg.value == amount` (caller must forward exact value; library documents that native pull consumes the call’s value accounting — MOM validates total `msg.value` equals sum of native pulls in the call)
- `push(token, to, amount)` — ERC-20 `safeTransfer` **or** native send with success check
- Revert codes: `NativeValueMismatch`, `NativeTransferFailed`, `UnexpectedMsgValue` (ERC-20 path with nonzero value)

### Market paths

- Whitelist may include `NATIVE_TOKEN`
- VM `paymentToken == NATIVE_TOKEN` → all pot movements via lib
- Bond storage address may be `NATIVE_TOKEN`; `_bondAmount()` uses 18 decimals when native
- Keep `nonReentrant` + checks-effects-interactions on native pushes

### Fees

- When `vm.paymentToken` is native, MOM transfers native protocol fee to FeeRouter (push), then `settleMarketFees` as today
- FeeRouter splits native ops share to PRV; buyback share: if `buybackUsdc == NATIVE_TOKEN` (Arc), deposit native into NaviBuyback; else existing ERC-20/swap path
- Consolation / quote paths: native USDC treated as USDC-equivalent (1:1), no swap adapter required for native markets

### Size / split

1. Implement with external library + existing strip-strings discipline  
2. Measure MOM (and FeeRouter if relevant) runtime bytecode  
3. If MOM > 24KB: extract leaner native-capable manager / further module cut; **new deploy** still applies; app/subgraph keep same sentinel semantics  

### App

- `isNativePaymentToken(addr)` / `isNativeBondToken(addr)`
- Commit / create-with-bonus / challenge: attach `value`; skip ERC-20 approve when native
- Balances: wagmi native `useBalance` vs ERC-20 helper
- Copy: single “USDC” when Arc gas + payment (+ bond) are native; keep “USDC (Dummy)” only if ERC-20 markets remain selectable

### Subgraph / deploy

- Represent payment/bond token addresses including EEEE
- New Goldsky subgraph version; start block = new MOM deploy block
- Update app `public.env` / network config addresses; leave old dummy-USDC deployment orphaned

## Error handling

| Case | Behavior |
|------|----------|
| `msg.value` ≠ required native amount | Revert `NativeValueMismatch` |
| Nonzero `msg.value` on pure ERC-20 call | Revert `UnexpectedMsgValue` |
| Native push fails | Revert `NativeTransferFailed` |
| Unwhitelisted payment (including forgetting to whitelist native) | Existing `PaymentTokenNotWhitelisted` |

## Verification

```bash
pnpm contracts:build
pnpm --filter @grotinz/contracts test   # include new native suites
# bytecode size script / Hardhat artifact check ≤ 24576
pnpm --filter grotinz-app exec tsc --noEmit
```

Manual Arc: create native market → bet without approve → challenge with native bond → claim; fee settle observable; explorer links work.

## Success criteria

1. Native payment + native bond E2E on Arc  
2. ERC-20 markets still pass regression tests  
3. Native fee path works without dummy USDC on new deploy  
4. Deployed bytecode ≤ EIP-170 **or** documented split deploy shipped  
5. App skips approve and sends `value` for native  
6. Old Arc dummy-USDC stack untouched  

## Spec self-review

- Open questions from draft resolved and locked above  
- No TBD in normative sections  
- Scope matches full-stack choice; bots only if blocking  
- Commit of this file deferred until user asks  
