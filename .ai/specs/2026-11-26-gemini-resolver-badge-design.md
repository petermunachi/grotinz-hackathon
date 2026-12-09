# Gemini resolver + runtime badge check — design

> Status: **Approved** (2026-11-26)  
> Plan: [`2026-11-26-gemini-resolver-badge-plan.md`](./2026-11-26-gemini-resolver-badge-plan.md)  
> Hackathon piece: **#3 expansion** from [`Doc.md`](../../Doc.md)  
> Extends: [`2026-11-26-ai-resolver-design.md`](./2026-11-26-ai-resolver-design.md)

## Problem

The shipping resolver is deterministic JSON-only and treats the Agent Registry badge as env decoration. For the hackathon story we need (1) free-form sources of truth judged by Gemini into `{ outcomeIndex, rationale }`, with rationale hashed into Concordium evidence, and (2) a fail-closed runtime badge check so resolve refuses to run without an Active registry badge linked to the resolver ETH key.

## Locked product decisions

| Topic | Choice |
|-------|--------|
| Architecture | In-process in `apps/resolver-agent` (Approach 1) |
| Outcome logic | Gemini on free-form SoT only (no live deterministic parse path) |
| LLM | Google Gemini; default model `gemini-2.0-flash`; `GEMINI_API_KEY` |
| Badge check | Fail closed (HTTP 403) before fetch/Gemini/CCD/chain |
| Evidence | Version **2** — add `rationale`, `llmModel` |
| UI | Thin: show `rationale` on existing `ResolverReceiptBanner` |

## Scope

### In scope

- `services/badgeCheck.ts` — registry HTTP check; require Active + ETH/CIS-8 link matches env
- `services/fetchSource.ts` — GET free-form body (no JSON requirement)
- `services/geminiJudge.ts` — prompt + parse/validate `{ outcomeIndex, rationale }`
- `evidence.ts` v2 fields; `resolve.ts` rewire; config / `.env.example`
- Receipt fields: `rationale`, `llmModel`, `badgeStatus`
- App banner: show short rationale when present
- Vitest: badge fail-closed, Gemini mock parse, evidence v2 golden, resolve route errors

### Out of scope

- Coolify Dockerfile; auto-register on boot
- On-chain badge enforcement
- Checker agents (#4), x402 (#5), verified hosts (#6)
- Hybrid deterministic-first live path (tests may keep old `parseSource` helpers)

## Affected packages

- [x] `apps/resolver-agent`
- [x] `apps/app` — receipt type + banner only
- [ ] contracts / bot apps — none

## Architecture

```text
POST /v1/resolve { vmId }
  → assertBadgeActive(AGENT_BADGE)     // fail closed → 403
  → subgraph: market + resultSources + outcomes
  → GET first resultSources[].url → free-form text
  → Gemini → { outcomeIndex, rationale }  // validate index
  → evidence v2 → sha256 → Concordium RegisterData
  → MOM.setResult(vmId, outcomeIndex)
  → receipt (+ rationale, llmModel, badgeStatus)
```

## Components

| Unit | Role |
|------|------|
| `badgeCheck.ts` | `GET {AGENT_REGISTRY_BASE}/v1/check-badge/{badge}?network=…`. Require status Active. If response exposes linked external key/address, require it matches `RESOLVER_ETH_ADDRESS` (case-insensitive). Missing `AGENT_BADGE` or non-Active → error. |
| `fetchSource.ts` | HTTP GET; return `rawBody` + content-type; truncate body to 64 KiB before LLM. |
| `geminiJudge.ts` | Google Generative Language REST (`generativelanguage.googleapis.com`) with `GEMINI_API_KEY`; JSON-only response; validate `outcomeIndex` ∈ `[0, outcomes.length)`. No SDK dependency required. |
| `evidence.ts` | v2 canonicalize (sorted keys) + SHA-256. |
| `resolve.ts` | Orchestration order above. |
| `config.ts` | `GEMINI_API_KEY`, `GEMINI_MODEL`, `AGENT_REGISTRY_BASE_URL`. |
| App banner | Display truncated rationale. |

## Evidence v2 (canonical)

Sorted-key JSON → SHA-256 UTF-8 → Concordium `RegisterData`:

```json
{
  "agentBadge": "<badge>",
  "evidenceVersion": 2,
  "fetchedAt": "<ISO-8601>",
  "llmModel": "gemini-2.0-flash",
  "outcomeIndex": 0,
  "rationale": "<short model rationale>",
  "sourceBodySha256": "<hex>",
  "sourceUrl": "<url>",
  "vmId": "<decimal string>"
}
```

Truncate `rationale` to ≤ 500 characters before canonicalize/hash.

## Error handling

| Failure | HTTP | Notes |
|---------|------|--------|
| Badge missing / not Active / key mismatch | 403 | No side effects |
| Source fetch fail | 422 | Before Gemini |
| Missing `GEMINI_API_KEY` / Gemini API / invalid JSON | 502 | No CCD / setResult |
| `outcomeIndex` out of range | 422 | No CCD / setResult |
| CCD or ETH write fail | 502 | No success receipt |

## Prompt (summary)

Given market title (if available), outcome list `{ index, title }`, and source text: return only JSON `{ "outcomeIndex": number, "rationale": string }`. Must pick an existing index; do not invent outcomes. Prefer evidence in the source; if ambiguous, still pick one index and state uncertainty briefly in rationale.

## Verification

- Vitest: badge 403; Gemini mock; evidence v2 golden; route mapping
- Manual: set `GEMINI_API_KEY` + existing badge env; free-form gist SoT; `POST /v1/resolve`; confirm CCD tx + banner rationale

## Rollout

1. Implement resolver-agent changes + tests
2. App receipt type + banner
3. Local env: `GEMINI_API_KEY`, confirm `AGENT_BADGE` / registry Active
4. Demo market with free-form SoT URL
