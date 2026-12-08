# AI Resolver Agent — technical design

> Status: **Approved for implementation** (2026-11-26)  
> Hackathon piece: **#3** from [`Doc.md`](../../Doc.md)  
> Plan: [`2026-11-26-ai-resolver-plan.md`](./2026-11-26-ai-resolver-plan.md)

## Problem

Demo markets need an accountable AI resolver that (1) reads each market’s source of truth, (2) proposes the result on Arc via `setResult`, (3) carries a Concordium Agent Registry badge with ETH key linked, and (4) timestamps an evidence fingerprint on Concordium. Today only the market creator may call `setResult`.

## Locked product decisions

| Topic | Choice |
|-------|--------|
| Who may `setResult` | Creator **or** single admin-set `authorizedResolver` |
| Outcome logic | Deterministic parse of `resultSources` URLs (no LLM) |
| Agent Registry | Scripted one-time CIS-8 + CIS-8004; badge in env |
| Keys | Arc deploy/owner ETH key as resolver; Docker `private.export` for CCD |
| Evidence | SHA-256 of canonical evidence JSON via Concordium `RegisterData` |
| Package | First-party `apps/resolver-agent` (`@grotinz/resolver-agent`) |

## Scope

### In scope

- `authorizedResolver` + `setAuthorizedResolver` on `MarketOutcomeOracle`
- `ResultUpdateAction.ResolverSetResult` enum value
- Hardhat tests; UUPS-ready storage (`__gap` shrink)
- Subgraph enum + mapping for `ResolverSetResult`
- `apps/resolver-agent`: health, `POST /v1/resolve`, evidence, CCD anchor, viem `setResult`, subgraph market fetch
- Registry README + ETH pubkey helper
- Thin app UI for resolver receipt (badge + evidence tx)

### Out of scope

- LLM resolution, x402 (#5), checker agents (#4), verified-host UI (#6)
- Coolify Dockerfile for resolver
- Auto-register agent on boot

## Affected packages

- [x] `packages/stpm-contracts` — oracle + subgraph
- [x] `apps/resolver-agent` — new
- [x] `apps/app` — receipt UI
- [x] `grotinz-hackathon` — workspace wiring
- [ ] `apps/bot-frontend` / `apps/bot-backend` — none

## Architecture

```text
POST /v1/resolve { vmId }
  → subgraph: market + resultSources + outcomes
  → GET first resultSources[].url → parse outcomeIndex
  → evidence JSON → sha256
  → Concordium RegisterData(hash)  [private.export]
  → MOM.setResult(vmId, outcomeIndex)  [RESOLVER_PRIVATE_KEY]
  → receipt { outcomeIndex, evidenceHash, concordiumTxHash, ethTxHash, agentBadge }
```

### Source-of-truth JSON

Accepted bodies:

```json
{ "outcomeIndex": 0 }
```

```json
{ "winningOutcome": "Yes" }
```

(`winningOutcome` must match an outcome title exactly, case-sensitive.)

### Evidence canonical form

Sorted-key JSON object:

```json
{
  "agentBadge": "...",
  "evidenceVersion": 1,
  "fetchedAt": "<ISO-8601>",
  "outcomeIndex": 0,
  "sourceBodySha256": "<hex>",
  "sourceUrl": "<url>",
  "vmId": "<decimal string>"
}
```

Fingerprint = SHA-256 of UTF-8 bytes of that canonical JSON (no whitespace variation: `JSON.stringify` with sorted keys).

## Verification

- Contract unit tests for resolver auth
- Resolver-agent vitest (parse, evidence golden, routes with mocks)
- `pnpm contracts:build`
- Manual: Arc upgrade + `setAuthorizedResolver` + resolve one market

## Rollout

1. Contracts submodule: oracle + subgraph + tests
2. Upgrade MOM on Arc; `setAuthorizedResolver(deployer)`
3. Parent: `apps/resolver-agent`
4. App submodule: receipt UI
5. Run registry checklist; set `AGENT_BADGE` env
