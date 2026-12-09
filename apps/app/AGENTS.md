# Grotinz App (`apps/app`)

Next.js 13 pages-router dApp for the Grotinz prediction market.

## Build prerequisites

From monorepo root:

```bash
pnpm install
pnpm --filter grotinz-app build
```

`@grotinz/contracts` resolves from `apps/grotinz-contracts` (vendored ABIs/types). Point `PLATFORM_CONTRACT_ADDRESS` / `GRAPHQL_QUERIES_URL` at the Arc demo deploy. GraphQL types regenerate on `pnpm dev` via `predev` → `graphql-codegen`.

## Networks (local + ARC)

| `NETWORK_ID` | Chain | Notes |
|--------------|-------|--------|
| `1337` | Local Ganache (`pnpm dev:stack`) | Default in `public.env.local`; wagmi uses `localhost` + `http://127.0.0.1:8545`. |
| `5042002` | ARC testnet | Set `NEXT_PUBLIC_ARC_RPC_URL`; wagmi chain in `utils/chains.ts` (`arcTestnet`). Match `ELIGIBILITY_CHAIN_ID` on verify-backend when issuing passes. |

## NAVI integration

Spec: [`.ai/specs/navi-app-integration.md`](../../.ai/specs/navi-app-integration.md)

### Env vars (Polygon isolated test — see `public.env.test`)

Copy `public.env.test` → `.env` and set `NEXT_PUBLIC_PINATA_STORAGE_TOKEN`. For local Ganache/docker (`pnpm dev:stack`), use `public.env.local` instead.

| Variable | Purpose |
|----------|---------|
| `PLATFORM_CONTRACT_ADDRESS` | MarketOperationsManager (isolated test stack) |
| `PLATFORM_REFERRAL_CONTRACT_ADDRESS` | MarketReferralModule for referral claims/sweeps |
| `NEXT_PUBLIC_NAVI_ENABLED` | Feature flag |
| `NAVI_TOKEN_PROXY_ADDRESS` | NAVIT ERC-20 |
| `NAVI_CREATOR_LOCK_VAULT_PROXY_ADDRESS` | M4 creator lock vault |
| `NAVI_CONSOLATION_VAULT_PROXY_ADDRESS` | M2 consolation vault |
| `NAVI_EMISSION_CONTROLLER_PROXY_ADDRESS` | Emission week ops |
| `NAVI_BUYBACK_PROXY_ADDRESS` | Buyback ops |
| `GRAPHQL_QUERIES_URL` | Goldsky subgraph (includes NAVI + referral entities) |

### Code layout

| Path | Role |
|------|------|
| `config/networkConfig.ts` | Contract + subgraph addresses |
| `graphql/queries.ts` | NAVI subgraph read queries |
| `hooks/useNaviEnabled.ts` | Feature flag helper |
| `hooks/useNaviConsolationVault.ts` | Subgraph singleton vault config |
| `hooks/useIsOperator.ts` | Operator role gate |
| `hooks/useNaviOpsDashboard.ts` | Ops subgraph + eligibility reads |
| `hooks/useNaviMarketStats.ts` | Per-market NAVI stats |
| `hooks/useNaviCreatorLocks.ts` | Profile creator lock history |
| `hooks/useNaviGlobalStats.ts` | Public stats aggregates |
| `utils/naviFormat.ts` | NAVIT/USDC formatting helpers |
| `web3Api/naviContract.ts` | NAVI writes + pre-tx simulation only |

**Read strategy:** subgraph for display/history; on-chain only for ERC-20 balance/allowance and pre-tx simulation.

## NAVI Ops (Phase 4 — keepers)

Operator-gated dashboard at `/admin-navi-ops` for emission week advancement and buyback execution.

| Flow | Location |
|------|----------|
| Operator role gate | `hooks/useIsOperator.ts` |
| Subgraph + RPC dashboard | `hooks/useNaviOpsDashboard.ts` |
| Ops UI | `components/profileUi/admin-actions/AdminActionsNaviOps.tsx` |
| Route | `pages/admin-navi-ops.tsx` |
| Pending-week link | `ConsolationClaim/ConsolationClaimCard.tsx` → `/admin-navi-ops` |

**Read strategy:** subgraph for emission/buyback history and lag banner; on-chain RPC only for button eligibility (`getAdvanceWeekEligibility`, `getBuybackPreflight`).

### Manual E2E (Polygon 137 + `public.env.test`, operator wallet)

1. Non-operator wallet → access denied on `/admin-navi-ops`.
2. Operator connects → emission history loads from subgraph; countdown shows time until `advanceWeek` eligible.
3. Submit **Advance week** when eligible → new row in `naviEmissionWeeks`; consolation allocations become available for Phase 2 QA.
4. After fee smoke deposits USDC → buyback shows **Ready**; **Execute buyback** → execution or skip row in subgraph with correct reason label.
5. Lag banner appears when subgraph is stale (chain head − `_meta.block.number` > 50 blocks).

## NAVI Stats (Phase 5 — read-only transparency)

Subgraph-only stats surfaces gated by `useNaviEnabled()`.

| Surface | Location | Query |
|---------|----------|-------|
| Market detail lock + fees | `components/navi/NaviMarketStats.tsx` via `BetSummary` | `NAVI_CREATOR_LOCK_BY_VM`, `NAVI_FEE_SETTLEMENTS_BY_VM` |
| Profile creator locks | `components/navi/NaviCreatorLocksProfile.tsx` | `NAVI_CREATOR_LOCKS_BY_CREATOR` |
| Public stats page | `pages/navi/stats.tsx` | `NAVI_EMISSION_WEEKS`, `NAVI_BUYBACK_HISTORY` |

| Hook | Role |
|------|------|
| `hooks/useNaviMarketStats.ts` | Per-market lock + fee settlement |
| `hooks/useNaviCreatorLocks.ts` | Creator lock history (no RPC) |
| `hooks/useMarketFeeConfig.ts` | On-chain host-fee max + protocol fee for create flow |
| `hooks/useCreateMarketReadiness.ts` | Composed create preflight (lock + fee + tx steps) |
| `utils/marketFees.ts` | Host-fee validation, resolution deadline helpers |
| `components/createBetPage/.../CreateMarketRequirementsBanner.tsx` | Early create requirements on `/make-prediction` |
| `hooks/useNaviGlobalStats.ts` | Global aggregates + 30s poll |

**Read strategy:** GraphQL only — no `web3Api/naviContract` calls in Phase 5 hooks/components.

### Manual E2E (Polygon 137 + `public.env.test`)

1. Create market → `/m/:id` shows creator lock card.
2. Resolve market with fees → fee settlement breakdown appears on market page.
3. Profile → creator sees lock history table with links to markets.
4. `/navi/stats` → emission weeks table/chart + buyback aggregates load from subgraph.

## Referrals (Phase 3 — isolated stack retest)

Referrals are subgraph-first; no separate referral env beyond `PLATFORM_REFERRAL_CONTRACT_ADDRESS` and `GRAPHQL_QUERIES_URL`.

| Flow | Location |
|------|----------|
| Store referrer from `?refer=` URL | `components/layouts/GlobalLayout/index.tsx` |
| Creator referrer on create | `hooks/useReferrerAddress.tsx` + `BetReviewDetails.tsx` |
| Bettor referrer on commit | `components/betPage/SPA/ActiveBet.tsx` |
| Profile earnings + claim | `components/profileUi/Profile/Referrals.tsx` |
| Admin expired sweep | `pages/admin-referral.tsx` |

Claims pass `virtualMarket.intId` as the on-chain `vmId` (matches subgraph `vm.intId`).

### Manual E2E (Polygon 137 + `public.env.test`)

1. **Creator referral:** Wallet A shares `?refer=<A>`. Wallet B creates a market. Subgraph: `users(id: A).marketCreatorReferrals` has a new entry.
2. **Bettor referral:** Wallet C visits with `?refer=<A>` and commits. Subgraph: `users(id: A).bettorReferrals` updates.
3. **Resolve:** Market reaches `Claimable_Payouts` after challenge window.
4. **Profile claim:** Wallet A → Profile → Referrals → Claim. After tx receipt, UI refetches and claimable total drops.
5. **Subgraph vs on-chain:** Compare `referralRewards` claim events to `claimReferralRewards` receipt amounts.
6. **Admin sweep (optional):** Operator at `/admin-referral` sweeps expired market rewards.

## Legacy quota removal

MOM `creationQuotas` was removed in M4. The app no longer queries `USER_QUOTA_INFO` or gates create flow on quota.

Verify: `rg -i 'quota|USER_QUOTA|creationQuota' apps/app` should return no matches.

## Deployment

Coolify uses `infra/docker/app.Dockerfile` with monorepo root context. Pass NAVI env vars as build args when `NEXT_PUBLIC_NAVI_ENABLED=true`.
