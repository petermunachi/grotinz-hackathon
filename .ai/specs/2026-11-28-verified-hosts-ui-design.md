# Verified hosts UI — design

> Status: **Approved** (2026-11-28)  
> Plan: [`2026-11-28-verified-hosts-ui-plan.md`](./2026-11-28-verified-hosts-ui-plan.md)  
> Hackathon piece: **#6** from [`Doc.md`](../../Doc.md)  
> Related: eligibility pass / registry specs; CCD ownership deferred

## Problem

Doc.md #6 asks for verified hosts: market creators who linked identity show a badge on market pages. Eligibility (Concordium Verify + SIWE → on-chain `eligibilityRegistered` → subgraph `EligibilityStatus`) already exists, but there is no host badge on market or profile UI.

## Locked product decisions

| Topic | Choice |
|-------|--------|
| What “verified” means | Subgraph `EligibilityStatus` for the creator wallet exists and `revoked == false` (Approach A) |
| Data loading | Apollo GraphQL / codegen queries for `eligibilityStatus(id:)` on market + profile surfaces (Approach 2) — not the ad-hoc `fetch` helper in those UIs |
| Surfaces | Market `UserProfileCard` + profile `ProfileHeader` only |
| Unverified others | Show nothing |
| Unverified self (profile) | “Get verified” CTA → existing eligibility gate; refetch after success |
| CCD ownership / ETH↔CCD persistence | Out of scope for this build |

## Scope

### In scope

- Shared `VerifiedHostBadge` chip (“Verified host” + short Concordium tooltip/title)
- Apollo query document(s) for `eligibilityStatus(id: $id) { id revoked registeredAt }`
- Market page: when `creatorAddress` is known, query eligibility; show chip on `UserProfileCard` if verified
- Profile page: query eligibility for profile address; chip if verified; own-profile CTA if not
- Wire CTA through existing `useEligibilityPass` (`ensurePass` + render `verifyGate`); refetch eligibility after success
- GraphQL codegen refresh as needed in `apps/app`

### Out of scope

- Subgraph/schema changes (no `User.eligibilityStatus` link field)
- Durable public ETH↔CCD account mapping / CCD ownership step in verify gate
- Challenge/claim header banners, list cards, NaviMarketStats line
- Contracts, verify-backend, x402 (#5), dual eligibility signers
- Reward token / path-to-production copy

## Affected packages

- [x] `apps/app`
- [ ] `apps/verify-backend` — none
- [ ] `packages/stpm-contracts` — none (entity already exists)
- [ ] bot apps — none

## Architecture

```text
Subgraph EligibilityStatus(id = lowercase ETH)
        ↑ Apollo useQuery(ELIGIBILITY_STATUS)

/m/:id  → creatorAddress (ducks / virtualMarket.creator.id)
        → UserProfileCard → VerifiedHostBadge | (nothing)

/profile/:address
        → ProfileHeader → VerifiedHostBadge
                       → or own-profile CTA → useEligibilityPass.ensurePass
                       → onSuccess refetch eligibility → badge
```

**Why not nest under `creator` in `VirtualMarkets`?**  
`User` has no `eligibilityStatus` field in the subgraph schema. Without a schema change, root `eligibilityStatus(id:)` is the correct GraphQL shape. Market page still uses Apollo once `creatorAddress` is available (same round-trip family as page data; shared query document + cache).

## Components

| Unit | Role |
|------|------|
| `VerifiedHostBadge` | Presentational chip + title/tooltip |
| GraphQL `ELIGIBILITY_STATUS` (or equivalent) in `graphql/queries.ts` | `eligibilityStatus(id:)` fields above |
| `UserProfileCard` | Accept/query verified state; render badge next to display name when true |
| `ProfileHeader` / `UserProfile` | Query verified state; badge or own-profile CTA; mount `verifyGate` |
| `useEligibilityPass` | Reuse as-is for CTA (no new verify backend) |

## Error handling

- Query error or missing entity → treat as unverified (no chip)
- No blocking error UI on market card
- Own profile: CTA remains available when unverified (including after soft query failure)

## Verification

Manual:

1. Verified creator → chip on `/m/:id` and `/profile/:addr`
2. Own unverified profile → “Get verified” opens Concordium gate; after registration + subgraph index → chip
3. Other user’s unverified profile → no chip, no CTA
4. Revoked eligibility (if testable) → no chip

Commands:

```bash
pnpm --filter grotinz-app lint
# typecheck / codegen as used by the app (predev graphql-codegen)
```

## Rollout

- App-only; no new env vars
- Submodule: commit/push inside `apps/app`, then bump pointer in `grotinz-hackathon` when shipping

## Notes for implementation plan

- Prefer mounting `verifyGate` in `UserProfile` (or another parent that already sits high in the tree) so the modal is not trapped inside a narrow header layout.
- After successful verify, refetch the Apollo eligibility query (and allow subgraph lag; optional short poll/retry is fine for demo).
- Do not remove `isWalletEligibilityRegistered` — it stays for create/bet gating; host UI uses Apollo instead.
