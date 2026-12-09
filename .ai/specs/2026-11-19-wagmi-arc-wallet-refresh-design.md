# Wagmi + Arc wallet refresh — technical design (approved)

> Status: **Approved for planning** (2026-11-19)  
> Related follow-up: [`2026-11-19-native-payment-bond-design.md`](./2026-11-19-native-payment-bond-design.md)

## Problem

The Grotinz app targets **ARC testnet (`5042002`)** but wallet plumbing still mixes a custom `defineChain` (native **ETH**), Coinbase connector, and `chain?.id` checks. Wagmi leaves `chain` undefined when the wallet chain is not yet recognized in config, which caused false “reconnect to Arc” toasts and a live `ReferenceError: chain is not defined` in `usePersistTxToast` after a partial rename to `chainId`. Official viem `arcTestnet` uses **native USDC (18 decimals)** for gas, while markets still settle in **ERC-20 MarketMockUSDC** — the UI must not conflate them.

## Locked product decisions

| Topic | Choice |
|-------|--------|
| Scope depth | **Approach 2 — config-centered refresh** (plumbing + wrong-network / reconnect UX; no connect-modal redesign) |
| Networks (product) | **ARC-only** as primary; localhost/polygon helpers may remain for local/dev env |
| Connectors | **MetaMask + WalletConnect only** (drop Coinbase from config + UI) |
| Gas vs payment (this sprint) | **Separate labels** — native gas = USDC; payment = ERC-20 dummy / payment-token symbol |
| Native as payment/bond | **Out of scope for code** — separate design doc only |
| Toast crash | **Hotfix immediately** with `chainId`, and keep the same fix in the upgrade work |
| Architecture approach | Official `arcTestnet` as chain source of truth; prefer `useAccount().chainId` for network gates |

## Scope

### In scope (`apps/app` / `grotinz-app`)

1. **Hotfix** — replace leftover `chain?.id` with `chainId` in `usePersistTxToast` (and audit the same pattern on network gates / connect UX touched by this work).
2. **Deps** — bump `wagmi` / `viem` to current majors (`wagmi` **3.x**, `viem` **2.x`); keep ethers v5 bridge (`connectors/ethers`) working. *(Amended 2026-11-19: `wagmi@latest` is 3.x; approved.)*
3. **Chain source of truth** — use official `arcTestnet` (id `5042002`, native USDC 18 decimals); retire custom `defineChain` that labels native as ETH.
4. **Connectors** — MetaMask + WalletConnect only; remove Coinbase from wagmi config and connect UI options.
5. **Network UX** — keep auto `switchChain`; eliminate false reconnect toasts when already on Arc (`chainId === 5042002` even if `chain` is undefined).
6. **Labels** — gas / native balance → “USDC”; market payment / approve / bet → distinct ERC-20 label (e.g. “USDC (Dummy)” or payment-token symbol).
7. **Follow-up doc** — native payment + challenge bond design under `.ai/specs/` (no Solidity in this work).

### Out of scope

- Native payment / challenge-bond contract changes or redeploy
- Connect-modal visual redesign / RainbowKit / AppKit
- Making Polygon (or other L2s) a primary product path
- Changes to `apps/bot-frontend`, `apps/bot-backend`, or `@grotinz/contracts` runtime
- Committing / pushing unless explicitly requested

## Affected packages

- [x] `apps/app` — wagmi/viem, connectors, chains, network UX, labels
- [ ] `apps/grotinz-contracts` — none (this sprint)
- [ ] `apps/bot-frontend` — none
- [ ] `apps/bot-backend` — none
- [ ] `apps/verify-backend` — none (chain id `5042002` must remain aligned)

## Architecture

```text
networkConfig.networkId (5042002)
        │
        ▼
connectors/index.ts ── createConfig({
                          chains: [official arcTestnet],
                          connectors: [metaMask, walletConnect],
                          transports: { [arcTestnet.id]: http(ARC_RPC) }
                        })
        │
        ├── useAccount().chainId  ──► isCorrectNetwork / switchChain / toasts / navbar
        ├── CHAINS[5042002].nativeCurrency = USDC (gas display)
        └── CHAINS[5042002].usdcAddress    = ERC-20 payment (dummy MarketMockUSDC)
```

### Chain identity

- Import official `arcTestnet` from `viem/chains` (or `wagmi/chains` if re-exported).
- Update `CHAINS[5042002].nativeCurrency` and `wallet_addEthereumChain` / `addNetwork` payloads to **USDC / 18**, not ETH.
- Keep `usdcAddress` as the **ERC-20 payment** token address; never treat it as native.

### `chainId` vs `chain`

- Prefer `useAccount().chainId` for: right-network checks, pending-tx toasts, confirm buttons, connect “connected on network” UI.
- Use `chain` only when a full chain object is required (e.g. ethers adapter after the chain is recognized in config).
- Primary crash site today: `apps/app/hooks/usePersistTxToast.tsx` still references `chain?.id` after destructuring only `chainId`.

### Wrong-network / reconnect UX (`useAppNetwork`)

- Keep auto-`switchChain` when connected and wrong `chainId`.
- Emit “Please reconnect…” only on real switch failure while still wrong-network — **not** when `chain` is undefined but `chainId === networkConfig.networkId`.
- Manual-switch copy uses `CHAINS[…].chainName` (“ARC Testnet”).

### Labels

| Concern | Source | Display |
|---------|--------|---------|
| Gas / native balance | Chain `nativeCurrency` | **USDC** |
| Bet / approve / pot | ERC-20 payment token / `usdcAddress` | **USDC (Dummy)** or token symbol — never imply gas |

### Coinbase removal

- Remove `coinbaseWallet` from `connectors/index.ts`.
- Remove Coinbase branches from connect UI (`Connect.tsx`, create-bet wallet list).
- Clean unused enum / type entries when safe for Redux persisted connector names; avoid breaking persisted state if a stored connector string is harmless.

## Error handling

- User rejects switch → no alarming error toast; keep existing disconnect-on-failure behavior unless it fights Arc reliability (prefer not disconnecting solely because `chain` was briefly undefined).
- Missing `NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID` → clear notify; never invent a project id.
- Insufficient **dummy** USDC vs insufficient **native** USDC — keep copy distinct where strings are touched.
- RPC / unrecognized-chain edge cases after bump → `chainId`-first so Arc stays “right network”.

## Implementation order

1. Hotfix `usePersistTxToast` (+ any identical crash sites found in the same pass).
2. Bump wagmi/viem; swap official `arcTestnet`; fix `CHAINS` / `addNetwork` native metadata.
3. Drop Coinbase; audit `chainId` on network gates listed in Section 2 of brainstorming.
4. Label pass for gas vs payment.
5. Manual smoke + lint/typecheck.
6. Ensure native payment/bond follow-up design doc is present (this repo already targets `.ai/specs/`).

## Verification

```bash
pnpm --filter grotinz-app lint
# and/or app typecheck / jest if wallet helpers are covered
```

Manual:

- [ ] MetaMask on Arc → connect; **no** false reconnect toast
- [ ] Wrong chain → switch prompt; reject / fail paths sane
- [ ] WalletConnect connect
- [ ] Approve / bet still works with dummy ERC-20 USDC
- [ ] Reload with pending tx → **no** `chain is not defined`
- [ ] Native / gas UI shows USDC; payment UI distinct
- [ ] Chain id `5042002` still matches verify-backend / eligibility env

## Rollout / deploy

- Submodule: `apps/app` only.
- Env (already expected): `NEXT_PUBLIC_ARC_RPC_URL`, `NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID`, payment token via `ARC_USDC_ADDRESS` / network config.
- No contract redeploy; no Goldsky change for this sprint.
- Parent monorepo submodule pointer update only when asked to commit/push.

## Success criteria

1. No `ReferenceError: chain is not defined` from pending-tx toast path.
2. Connected on Arc → no spurious reconnect toast.
3. Current wagmi 3.x + viem 2.x; official `arcTestnet` with native USDC metadata.
4. MetaMask + WalletConnect only in config and connect UI.
5. Gas vs payment labels not confused.
6. Native payment/bond design doc exists under `.ai/specs/`.

## Spec self-review

- No unresolved placeholders (`TBD`, `TODO` in normative sections).
- Consistent with eligibility work: chain id **5042002**; does not reopen contract deploy.
- Scope does not include Solidity native payment (deferred to sibling doc).
- Commit of this file deferred until explicitly requested (repo user rule).
