# Verified challenge + on-chain checker majority — design

> Status: **Approved** (2026-11-26)  
> Hackathon piece: **#4** from [`Doc.md`](../../Doc.md)  
> Plan: [`2026-11-26-verified-challenge-plan.md`](./2026-11-26-verified-challenge-plan.md)  
> Related: [`2026-11-26-gemini-resolver-badge-design.md`](./2026-11-26-gemini-resolver-badge-design.md)

## Problem

Markets can be resolved by the Gemini resolver, but disputes still end in admin `finalizeChallenge`. Doc.md requires: verified challengers with a bond, host cannot challenge own markets, challenger evidence timestamped on Concordium, and 2–3 badge-holding AI checkers whose majority decides on-chain.

## Locked product decisions

| Topic | Choice |
|-------|--------|
| Architecture | Approach 1 — extend MOM + evidence API + `checker-agent` |
| Jury on-chain | Multi-submit votes; auto-finalize at **2-of-3** agreeing outcomes |
| Who may vote | Fixed **3** admin-set `authorizedCheckers` ETH addresses |
| Badge | Fail-closed **off-chain** in checker-agent before submit (not on-chain oracle) |
| Challenger evidence | Parallel path **B**: API anchors on CCD around existing Arc `challengeSetResult` |
| Host block | On-chain revert if challenger == market creator |
| Operator finalize | Kept as emergency fallback only |
| x402 / EURR (#5) | Out of scope |
| Verified hosts UI (#6) | Out of scope |

## Scope

### In scope

- `MarketOutcomeOracle`: host block; `challengeEvidenceHash` on Resolution; `authorizedCheckers[3]`; `submitChallengeVote`; auto-finalize at 2-of-3; gap shrink; tests
- Subgraph: new fields/events/enum for checker finalize / votes as needed
- Evidence API on `apps/resolver-agent`: `POST /v1/challenge-evidence`
- `apps/checker-agent`: badge → Gemini → `submitChallengeVote` (3 keyed instances)
- App: evidence form; pass `evidenceHash` into challenge tx; hide challenge for host; show vote progress
- Arc UUPS upgrade + set three checker addresses

### Out of scope

- On-chain badge oracle (option B)
- x402 checker payments
- Verified-host market badges
- Replacing operator `finalizeChallenge` removal

## Affected packages

- [x] `packages/stpm-contracts`
- [x] `apps/resolver-agent` — challenge evidence route
- [x] `apps/checker-agent` — new
- [x] `apps/app` — challenge UX
- [x] `grotinz-hackathon` — workspace wiring
- [ ] bot apps — none

## Architecture

```text
Challenge (human)
  → POST /v1/challenge-evidence { vmId, challenger, proposedOutcomeIndex, evidenceText|url }
  → Concordium RegisterData(evidenceHash)
  → challengeSetResult(vmId, outcome, pass, sig, evidenceHash)
       [revert if msg.sender == creator]
       [eligibility + bond unchanged]

Jury (3 allowlisted checkers)
  → checker-agent: assertBadgeActive → Gemini review
  → submitChallengeVote(vmId, outcomeIndex)
  → 2nd matching vote → auto finalize (bond + _resolve)
```

## Contracts

### `challengeSetResult`

- Require `_requireEligible` (existing)
- Revert if `_msgSender() == getVirtualMarketCreator(vmId)` (new error e.g. `CreatorCannotChallenge`)
- Accept `bytes32 evidenceHash` argument; store on `Resolution.challengeEvidenceHash`
- Existing bond pull + state → `Challenged`

### Checker allowlist

- `address[3] public authorizedCheckers`
- `setAuthorizedCheckers(address[3] checkers)` — `onlyRole(DEFAULT_ADMIN_ROLE)`; zero address not allowed for demo (or allow clear with zeros only via separate clear — prefer all three non-zero)

### `submitChallengeVote(uint256 vmId, uint8 outcomeIndex)`

- Require `resolution.state == Challenged`
- Require `msg.sender` is one of `authorizedCheckers`
- Require not already voted for this `vmId`
- Require `outcomeIndex < nOutcomes`
- Record vote; increment tally for that outcome
- Emit vote event
- If tally for `outcomeIndex` reaches **2**: run shared finalize internal (same bond beneficiary rules as `finalizeChallenge`, then `_resolve`); emit checker-finalized action (new `ResultUpdateAction.CheckerFinalizedChallenge` preferred)

### `finalizeChallenge`

- Remains `onlyRole(OPERATOR_ROLE)` emergency path

### Storage / upgrade

- Append fields to `Resolution` and add checker mappings/arrays; shrink `__gap` accordingly
- UUPS upgrade MOM on Arc; `setAuthorizedCheckers`

## Evidence API (`resolver-agent`)

`POST /v1/challenge-evidence`

Request:

```json
{
  "vmId": "<string>",
  "challenger": "0x...",
  "proposedOutcomeIndex": 1,
  "evidenceText": "...",
  "evidenceUrl": "https://..."
}
```

At least one of `evidenceText` / `evidenceUrl` required. If URL present, fetch body (truncate) and include hash of fetched content in evidence JSON.

Canonical evidence (sorted keys → SHA-256 → `RegisterData`), version **1** for challenges:

```json
{
  "challenger": "0x...",
  "evidenceTextSha256": "<hex or empty>",
  "evidenceUrl": "<string or empty>",
  "evidenceVersion": 1,
  "fetchedAt": "<ISO-8601>",
  "kind": "challenge",
  "proposedOutcomeIndex": 1,
  "sourceBodySha256": "<hex or empty>",
  "vmId": "<decimal string>"
}
```

Response: `{ evidenceHash, concordiumTxHash, concordiumExplorerUrl }`.

## Checker agent

- Package `@grotinz/checker-agent` under `apps/checker-agent`
- Config: `CHECKER_PRIVATE_KEY`, `AGENT_BADGE`, `PLATFORM_CONTRACT_ADDRESS`, Gemini, registry, GraphQL
- Trigger: poll subgraph for `Active_ResultChallenged` **or** `POST /v1/review { vmId }` for demo
- Pipeline: badge fail-closed → load resolver receipt + challenge evidence → Gemini picks outcome among set/challenge/other → `submitChallengeVote`
- Three processes (or one binary three times) with three keys matching `authorizedCheckers`

## App

- Challenge UI: evidence textarea + optional URL; call evidence API; pass hash into contract call
- Disable challenge CTA when connected wallet is market creator
- Challenged UI: show evidence explorer link + checker vote count when subgraph exposes it (minimal: “under AI review” until finalize if votes not yet indexed)

## Error handling

| Failure | Behavior |
|---------|----------|
| Creator challenges own market | On-chain revert |
| Evidence API / CCD fail | App does not send challenge tx |
| Non-checker or duplicate vote | On-chain revert |
| Badge inactive | Checker does not submit |
| Gemini fail | Checker does not submit |

## Verification

- Hardhat: host block; vote auth; 2-of-3 auto-finalize bond paths; operator fallback
- Resolver-agent: challenge-evidence route tests (mock CCD)
- Checker-agent: unit tests with mocks
- Manual Arc: upgrade → set 3 checkers → challenge sports market → 3 votes → majority finalize

## Rollout

1. Contracts + tests + subgraph
2. Upgrade MOM Arc; setAuthorizedCheckers
3. Evidence API + app challenge wiring
4. Checker-agent + register badges for 3 keys (reuse or new badges)
5. Demo video path: challenge → votes → corrected result
