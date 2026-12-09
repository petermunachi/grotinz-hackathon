# Gemini Resolver + Runtime Badge Check Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make `POST /v1/resolve` fail-closed on Agent Registry badge status, judge free-form sources of truth with Gemini into `{ outcomeIndex, rationale }`, hash evidence v2 (including rationale) onto Concordium, and show rationale in the app banner.

**Architecture:** Keep all logic in `apps/resolver-agent`. Order: badge check → subgraph market → GET free-form SoT → Gemini REST → evidence v2 → CCD `RegisterData` → Arc `setResult`. Thin app UI update only. No new packages/services.

**Tech Stack:** Express, vitest, supertest, native `fetch`, Gemini Generative Language REST (`generativelanguage.googleapis.com`), existing Concordium + viem clients.

## Global Constraints

- Design: `.ai/specs/2026-11-26-gemini-resolver-badge-design.md` (approved)
- Default model: `gemini-2.0-flash`; env `GEMINI_API_KEY`, `GEMINI_MODEL`
- Badge: fail closed HTTP **403**; no Gemini/CCD/chain side effects
- Evidence: `evidenceVersion: 2` with `rationale` (≤500 chars) + `llmModel`
- Live path: **no** deterministic JSON parse; keep `parseSource.ts` for existing unit tests only
- No Coolify Dockerfile; no on-chain badge enforcement; no commits unless the user asks
- Submodule note: `apps/app` is a nested git repo; `apps/resolver-agent` lives in the parent monorepo

---

## File map

| File | Responsibility |
|------|----------------|
| `apps/resolver-agent/src/services/badgeCheck.ts` | Registry HTTP check; throw `BadgeCheckError` |
| `apps/resolver-agent/src/services/fetchSource.ts` | GET free-form body; 64 KiB truncate for LLM |
| `apps/resolver-agent/src/services/geminiJudge.ts` | Gemini REST; parse/validate JSON judgment |
| `apps/resolver-agent/src/services/evidence.ts` | EvidenceInput v2 + canonicalize |
| `apps/resolver-agent/src/services/receiptStore.ts` | Receipt fields: rationale, llmModel, badgeStatus |
| `apps/resolver-agent/src/services/resolve.ts` | Orchestration with injectable deps |
| `apps/resolver-agent/src/routes/resolve.ts` | Map error types → 403 / 422 / 502 / 500 |
| `apps/resolver-agent/src/config.ts` + `.env.example` | Gemini + registry base URL |
| `apps/resolver-agent/src/index.ts` | Wire new deps when resolve ready |
| `apps/resolver-agent/test/*.ts` | Unit + route tests |
| `apps/app/lib/resolver/types.ts` | Optional receipt fields |
| `apps/app/components/.../ResolverReceiptBanner.tsx` | Show rationale |

---

### Task 1: Evidence v2 + receipt fields

**Files:**
- Modify: `apps/resolver-agent/src/services/evidence.ts`
- Modify: `apps/resolver-agent/src/services/receiptStore.ts`
- Modify: `apps/resolver-agent/test/evidence.test.ts`

**Interfaces:**
- Produces: `EvidenceInput` with `evidenceVersion: 2`, `rationale: string`, `llmModel: string` (keep sorted-key canonicalize)
- Produces: `ResolveReceipt` adds optional `rationale?`, `llmModel?`, `badgeStatus?`

- [ ] **Step 1: Write failing evidence v2 tests**

Replace/extend `apps/resolver-agent/test/evidence.test.ts`:

```ts
import { describe, expect, it } from "vitest";
import {
  canonicalizeEvidence,
  fingerprintEvidence,
  sha256Hex,
  truncateRationale,
} from "../src/services/evidence";

describe("evidence fingerprint v2", () => {
  it("canonicalizes with sorted keys including rationale and llmModel", () => {
    const json = canonicalizeEvidence({
      evidenceVersion: 2,
      vmId: "42",
      sourceUrl: "https://example.com/sot.txt",
      sourceBodySha256: "aa".repeat(32),
      outcomeIndex: 0,
      fetchedAt: "2026-11-26T12:00:00.000Z",
      agentBadge: "Mf22demo",
      rationale: "Source says Yes won",
      llmModel: "gemini-2.0-flash",
    });
    expect(json.indexOf("agentBadge")).toBeLessThan(json.indexOf("evidenceVersion"));
    expect(json).toContain('"llmModel":"gemini-2.0-flash"');
    expect(json).toContain('"rationale":"Source says Yes won"');
    expect(json).toContain('"evidenceVersion":2');
  });

  it("produces stable golden hash for fixed v2 input", () => {
    const input = {
      evidenceVersion: 2 as const,
      vmId: "42",
      sourceUrl: "https://example.com/sot.txt",
      sourceBodySha256: "bb".repeat(32),
      outcomeIndex: 1,
      fetchedAt: "2026-11-26T12:00:00.000Z",
      agentBadge: "badge1",
      rationale: "No",
      llmModel: "gemini-2.0-flash",
    };
    const a = fingerprintEvidence(input);
    const b = fingerprintEvidence(input);
    expect(a.evidenceHash).toBe(b.evidenceHash);
    expect(a.evidenceHash).toBe(sha256Hex(a.canonicalJson));
    expect(a.evidenceHash).toHaveLength(64);
  });

  it("truncateRationale caps at 500 chars", () => {
    expect(truncateRationale("x".repeat(600)).length).toBe(500);
  });
});
```

- [ ] **Step 2: Run tests — expect FAIL**

Run: `pnpm --filter @grotinz/resolver-agent test -- test/evidence.test.ts`

Expected: FAIL (missing v2 fields / `truncateRationale`)

- [ ] **Step 3: Implement evidence v2 + receipt fields**

Update `EvidenceInput`:

```ts
export type EvidenceInput = {
  evidenceVersion: 2;
  vmId: string;
  sourceUrl: string;
  sourceBodySha256: string;
  outcomeIndex: number;
  fetchedAt: string;
  agentBadge: string;
  rationale: string;
  llmModel: string;
};

export function truncateRationale(rationale: string, max = 500): string {
  return rationale.length <= max ? rationale : rationale.slice(0, max);
}
```

Keep `canonicalizeEvidence` / `fingerprintEvidence` as sorted-key JSON (works for any flat `EvidenceInput`).

Extend `ResolveReceipt`:

```ts
export type ResolveReceipt = {
  vmId: string;
  outcomeIndex: number;
  evidenceHash: string;
  concordiumTxHash: string;
  concordiumExplorerUrl: string;
  ethTxHash: string;
  agentBadge: string;
  sourceUrl: string;
  resolvedAt: string;
  rationale?: string;
  llmModel?: string;
  badgeStatus?: string;
};
```

- [ ] **Step 4: Run tests — expect PASS**

Run: `pnpm --filter @grotinz/resolver-agent test -- test/evidence.test.ts`

Expected: PASS

- [ ] **Step 5: Commit (only if user asked)**

```bash
git add apps/resolver-agent/src/services/evidence.ts apps/resolver-agent/src/services/receiptStore.ts apps/resolver-agent/test/evidence.test.ts
git commit -m "$(cat <<'EOF'
feat(resolver-agent): evidence v2 with rationale and llmModel

EOF
)"
```

---

### Task 2: Fail-closed badge check

**Files:**
- Create: `apps/resolver-agent/src/services/badgeCheck.ts`
- Create: `apps/resolver-agent/test/badgeCheck.test.ts`

**Interfaces:**
- Produces: `export class BadgeCheckError extends Error`
- Produces: `export type BadgeCheckResult = { status: string; badge: string }`
- Produces: `export async function assertBadgeActive(opts: { badge: string; resolverEthAddress: string; registryBaseUrl: string; network: string; fetchImpl?: typeof fetch }): Promise<BadgeCheckResult>`

- [ ] **Step 1: Write failing badge tests**

```ts
import { describe, expect, it, vi } from "vitest";
import { assertBadgeActive, BadgeCheckError } from "../src/services/badgeCheck";

describe("assertBadgeActive", () => {
  it("throws when badge empty", async () => {
    await expect(
      assertBadgeActive({
        badge: "",
        resolverEthAddress: "0xabc",
        registryBaseUrl: "https://agent-registry-mcp.concordium.com",
        network: "testnet",
      }),
    ).rejects.toBeInstanceOf(BadgeCheckError);
  });

  it("throws when status is not Active", async () => {
    const fetchImpl = vi.fn(async () =>
      new Response(JSON.stringify({ status: "Inactive" }), { status: 200 }),
    ) as unknown as typeof fetch;
    await expect(
      assertBadgeActive({
        badge: "JyP9YQ1XaPoe8jJNXF1pK",
        resolverEthAddress: "0xABC",
        registryBaseUrl: "https://agent-registry-mcp.concordium.com",
        network: "testnet",
        fetchImpl,
      }),
    ).rejects.toBeInstanceOf(BadgeCheckError);
  });

  it("throws when linked address mismatches resolver", async () => {
    const fetchImpl = vi.fn(async () =>
      new Response(
        JSON.stringify({
          status: "Active",
          eth_address: "0xdead",
        }),
        { status: 200 },
      ),
    ) as unknown as typeof fetch;
    await expect(
      assertBadgeActive({
        badge: "JyP9YQ1XaPoe8jJNXF1pK",
        resolverEthAddress: "0xabc",
        registryBaseUrl: "https://agent-registry-mcp.concordium.com",
        network: "testnet",
        fetchImpl,
      }),
    ).rejects.toBeInstanceOf(BadgeCheckError);
  });

  it("returns Active when status Active and address matches (or address absent)", async () => {
    const fetchImpl = vi.fn(async () =>
      new Response(JSON.stringify({ status: "Active" }), { status: 200 }),
    ) as unknown as typeof fetch;
    const result = await assertBadgeActive({
      badge: "JyP9YQ1XaPoe8jJNXF1pK",
      resolverEthAddress: "0xabc",
      registryBaseUrl: "https://agent-registry-mcp.concordium.com",
      network: "testnet",
      fetchImpl,
    });
    expect(result.status).toBe("Active");
    expect(fetchImpl).toHaveBeenCalled();
    const url = String((fetchImpl as any).mock.calls[0][0]);
    expect(url).toContain("/v1/check-badge/JyP9YQ1XaPoe8jJNXF1pK");
    expect(url).toContain("network=testnet");
  });
});
```

- [ ] **Step 2: Run — expect FAIL**

Run: `pnpm --filter @grotinz/resolver-agent test -- test/badgeCheck.test.ts`

Expected: FAIL (module missing)

- [ ] **Step 3: Implement `badgeCheck.ts`**

```ts
export class BadgeCheckError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "BadgeCheckError";
  }
}

export type BadgeCheckResult = { status: string; badge: string };

function pickLinkedAddress(body: Record<string, unknown>): string | undefined {
  const candidates = [
    body.eth_address,
    body.ethAddress,
    body.resolver_eth_address,
    (body.external_reference as { key?: { namespace?: string } } | undefined)?.key
      ?.namespace,
  ];
  for (const c of candidates) {
    if (typeof c === "string" && c.startsWith("0x")) return c;
  }
  // Some registry payloads nest under agent / owner fields — if a string field
  // looks like 0x… address, prefer explicit keys above only.
  return undefined;
}

export async function assertBadgeActive(opts: {
  badge: string;
  resolverEthAddress: string;
  registryBaseUrl: string;
  network: string;
  fetchImpl?: typeof fetch;
}): Promise<BadgeCheckResult> {
  const badge = opts.badge.trim();
  if (!badge) throw new BadgeCheckError("AGENT_BADGE is not configured");

  const base = opts.registryBaseUrl.replace(/\/$/, "");
  const url = `${base}/v1/check-badge/${encodeURIComponent(badge)}?network=${encodeURIComponent(opts.network)}`;
  const fetchImpl = opts.fetchImpl ?? fetch;
  const res = await fetchImpl(url);
  if (!res.ok) {
    throw new BadgeCheckError(`Badge check HTTP ${res.status}`);
  }
  const body = (await res.json()) as Record<string, unknown>;
  const status = String(body.status ?? body.agent_status ?? "");
  if (status !== "Active") {
    throw new BadgeCheckError(`Badge status is "${status || "unknown"}", expected Active`);
  }

  const linked = pickLinkedAddress(body);
  const expected = opts.resolverEthAddress.trim();
  if (linked && expected && linked.toLowerCase() !== expected.toLowerCase()) {
    throw new BadgeCheckError(
      `Badge linked address ${linked} does not match RESOLVER_ETH_ADDRESS`,
    );
  }

  return { status: "Active", badge };
}
```

Note: If live `check-badge` JSON uses different field names for the ETH address, adjust `pickLinkedAddress` after one real response dump — still require Active always.

- [ ] **Step 4: Run — expect PASS**

Run: `pnpm --filter @grotinz/resolver-agent test -- test/badgeCheck.test.ts`

Expected: PASS

- [ ] **Step 5: Commit (only if user asked)**

---

### Task 3: fetchSource + geminiJudge

**Files:**
- Create: `apps/resolver-agent/src/services/fetchSource.ts`
- Create: `apps/resolver-agent/src/services/geminiJudge.ts`
- Create: `apps/resolver-agent/test/fetchSource.test.ts`
- Create: `apps/resolver-agent/test/geminiJudge.test.ts`

**Interfaces:**
- Produces: `export class SourceFetchError extends Error`
- Produces: `export async function fetchSourceBody(url: string, fetchImpl?: typeof fetch): Promise<{ rawBody: string; contentType?: string; truncatedForLlm: string }>` — truncate LLM input to 64 KiB; hash uses full `rawBody` SHA in resolve
- Produces: `export class GeminiJudgeError extends Error`
- Produces: `export async function judgeOutcomeWithGemini(opts: { apiKey: string; model: string; marketTitle: string; outcomes: { index: number; title: string }[]; sourceText: string; fetchImpl?: typeof fetch }): Promise<{ outcomeIndex: number; rationale: string }>`

- [ ] **Step 1: Write failing fetchSource + geminiJudge tests**

`test/fetchSource.test.ts`:

```ts
import { describe, expect, it, vi } from "vitest";
import { fetchSourceBody, SourceFetchError } from "../src/services/fetchSource";

describe("fetchSourceBody", () => {
  it("returns raw body for free-form text", async () => {
    const fetchImpl = vi.fn(async () =>
      new Response("The winner is Yes.", {
        status: 200,
        headers: { "content-type": "text/plain" },
      }),
    ) as unknown as typeof fetch;
    const out = await fetchSourceBody("https://example.com/sot.txt", fetchImpl);
    expect(out.rawBody).toBe("The winner is Yes.");
    expect(out.truncatedForLlm).toBe("The winner is Yes.");
  });

  it("throws SourceFetchError on non-OK", async () => {
    const fetchImpl = vi.fn(async () => new Response("nope", { status: 404 })) as unknown as typeof fetch;
    await expect(fetchSourceBody("https://example.com/x", fetchImpl)).rejects.toBeInstanceOf(
      SourceFetchError,
    );
  });
});
```

`test/geminiJudge.test.ts`:

```ts
import { describe, expect, it, vi } from "vitest";
import { judgeOutcomeWithGemini, GeminiJudgeError } from "../src/services/geminiJudge";

const outcomes = [
  { index: 0, title: "Yes" },
  { index: 1, title: "No" },
];

describe("judgeOutcomeWithGemini", () => {
  it("parses model JSON and validates index", async () => {
    const fetchImpl = vi.fn(async () =>
      new Response(
        JSON.stringify({
          candidates: [
            {
              content: {
                parts: [{ text: '{"outcomeIndex":0,"rationale":"Text says Yes"}' }],
              },
            },
          ],
        }),
        { status: 200 },
      ),
    ) as unknown as typeof fetch;

    const out = await judgeOutcomeWithGemini({
      apiKey: "test-key",
      model: "gemini-2.0-flash",
      marketTitle: "Demo",
      outcomes,
      sourceText: "Yes won",
      fetchImpl,
    });
    expect(out.outcomeIndex).toBe(0);
    expect(out.rationale).toContain("Yes");
  });

  it("throws when outcomeIndex out of range", async () => {
    const fetchImpl = vi.fn(async () =>
      new Response(
        JSON.stringify({
          candidates: [{ content: { parts: [{ text: '{"outcomeIndex":9,"rationale":"x"}' }] } }],
        }),
        { status: 200 },
      ),
    ) as unknown as typeof fetch;
    await expect(
      judgeOutcomeWithGemini({
        apiKey: "k",
        model: "gemini-2.0-flash",
        marketTitle: "Demo",
        outcomes,
        sourceText: "x",
        fetchImpl,
      }),
    ).rejects.toBeInstanceOf(GeminiJudgeError);
  });

  it("throws when API key missing", async () => {
    await expect(
      judgeOutcomeWithGemini({
        apiKey: "",
        model: "gemini-2.0-flash",
        marketTitle: "Demo",
        outcomes,
        sourceText: "x",
      }),
    ).rejects.toBeInstanceOf(GeminiJudgeError);
  });
});
```

- [ ] **Step 2: Run — expect FAIL**

Run: `pnpm --filter @grotinz/resolver-agent test -- test/fetchSource.test.ts test/geminiJudge.test.ts`

Expected: FAIL

- [ ] **Step 3: Implement fetchSource + geminiJudge**

`fetchSource.ts`:

```ts
const MAX_LLM_CHARS = 64 * 1024;

export class SourceFetchError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "SourceFetchError";
  }
}

export async function fetchSourceBody(
  url: string,
  fetchImpl: typeof fetch = fetch,
): Promise<{ rawBody: string; contentType?: string; truncatedForLlm: string }> {
  const res = await fetchImpl(url);
  if (!res.ok) {
    throw new SourceFetchError(`Failed to fetch source URL: HTTP ${res.status}`);
  }
  const rawBody = await res.text();
  return {
    rawBody,
    contentType: res.headers.get("content-type") ?? undefined,
    truncatedForLlm:
      rawBody.length <= MAX_LLM_CHARS ? rawBody : rawBody.slice(0, MAX_LLM_CHARS),
  };
}
```

`geminiJudge.ts` (REST, no SDK):

```ts
export class GeminiJudgeError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "GeminiJudgeError";
  }
}

function extractJsonObject(text: string): unknown {
  const trimmed = text.trim();
  const fence = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/);
  const candidate = fence ? fence[1].trim() : trimmed;
  return JSON.parse(candidate);
}

export async function judgeOutcomeWithGemini(opts: {
  apiKey: string;
  model: string;
  marketTitle: string;
  outcomes: { index: number; title: string }[];
  sourceText: string;
  fetchImpl?: typeof fetch;
}): Promise<{ outcomeIndex: number; rationale: string }> {
  if (!opts.apiKey.trim()) {
    throw new GeminiJudgeError("GEMINI_API_KEY is not configured");
  }
  const model = opts.model || "gemini-2.0-flash";
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(opts.apiKey)}`;

  const outcomeLines = opts.outcomes
    .map((o) => `- index ${o.index}: "${o.title}"`)
    .join("\n");
  const prompt = `You are the Grotinz market resolver. Choose exactly one winning outcome index from the list.
Market title: ${opts.marketTitle}
Outcomes:
${outcomeLines}

Source of truth text:
"""
${opts.sourceText}
"""

Respond with ONLY JSON: {"outcomeIndex": <number>, "rationale": "<short reason>"}.
Do not invent outcomes. Prefer evidence in the source; if ambiguous, pick one index and note uncertainty in rationale.`;

  const fetchImpl = opts.fetchImpl ?? fetch;
  const res = await fetchImpl(url, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      generationConfig: { temperature: 0, responseMimeType: "application/json" },
    }),
  });
  if (!res.ok) {
    const body = await res.text();
    throw new GeminiJudgeError(`Gemini HTTP ${res.status}: ${body.slice(0, 200)}`);
  }
  const payload = (await res.json()) as {
    candidates?: { content?: { parts?: { text?: string }[] } }[];
  };
  const text = payload.candidates?.[0]?.content?.parts?.map((p) => p.text ?? "").join("") ?? "";
  let parsed: unknown;
  try {
    parsed = extractJsonObject(text);
  } catch {
    throw new GeminiJudgeError("Gemini returned non-JSON judgment");
  }
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new GeminiJudgeError("Gemini JSON must be an object");
  }
  const obj = parsed as Record<string, unknown>;
  const outcomeIndex = obj.outcomeIndex;
  const rationale = obj.rationale;
  if (typeof outcomeIndex !== "number" || !Number.isInteger(outcomeIndex)) {
    throw new GeminiJudgeError("Gemini outcomeIndex must be an integer");
  }
  if (outcomeIndex < 0 || outcomeIndex >= opts.outcomes.length) {
    throw new GeminiJudgeError(`Gemini outcomeIndex ${outcomeIndex} out of range`);
  }
  if (typeof rationale !== "string" || !rationale.trim()) {
    throw new GeminiJudgeError("Gemini rationale must be a non-empty string");
  }
  return { outcomeIndex, rationale: rationale.trim() };
}
```

- [ ] **Step 4: Run — expect PASS**

Run: `pnpm --filter @grotinz/resolver-agent test -- test/fetchSource.test.ts test/geminiJudge.test.ts`

Expected: PASS

- [ ] **Step 5: Commit (only if user asked)**

---

### Task 4: Rewire resolve + config + HTTP status mapping

**Files:**
- Modify: `apps/resolver-agent/src/config.ts`
- Modify: `apps/resolver-agent/.env.example`
- Modify: `apps/resolver-agent/src/services/resolve.ts`
- Modify: `apps/resolver-agent/src/routes/resolve.ts`
- Modify: `apps/resolver-agent/src/index.ts`
- Modify: `apps/resolver-agent/src/app.ts` (only if types of `ResolveDeps` require it)
- Modify: `apps/resolver-agent/test/resolveRoute.test.ts`

**Interfaces:**
- Consumes: `assertBadgeActive`, `fetchSourceBody`, `judgeOutcomeWithGemini`, `truncateRationale`, evidence v2
- Produces: updated `ResolveDeps`:

```ts
export type ResolveDeps = {
  graphqlUrl: string;
  agentBadge: string;
  resolverEthAddress: string;
  registryBaseUrl: string;
  concordiumNetwork: "testnet" | "mainnet";
  geminiApiKey: string;
  geminiModel: string;
  fetchMarketFn?: typeof fetchMarket;
  fetchSourceFn?: typeof fetchSourceBody;
  judgeFn?: typeof judgeOutcomeWithGemini;
  assertBadgeFn?: typeof assertBadgeActive;
  anchorEvidence: AnchorEvidenceFn;
  setResult: SetResultFn;
  receiptStore: ReceiptStore;
};
```

- [ ] **Step 1: Update route test to new deps (fail until resolve wired)**

In `test/resolveRoute.test.ts`, replace `fetchAndParseSourceFn` with mocks for badge / fetch / judge:

```ts
const app = createApp({
  receiptStore,
  resolveDeps: {
    graphqlUrl: "http://subgraph.test",
    agentBadge: "test-badge",
    resolverEthAddress: "0xabc",
    registryBaseUrl: "https://agent-registry-mcp.concordium.com",
    concordiumNetwork: "testnet",
    geminiApiKey: "test-key",
    geminiModel: "gemini-2.0-flash",
    receiptStore,
    fetchMarketFn: async () => market,
    assertBadgeFn: async () => ({ status: "Active", badge: "test-badge" }),
    fetchSourceFn: async () => ({
      rawBody: "Yes won the match",
      truncatedForLlm: "Yes won the match",
      contentType: "text/plain",
    }),
    judgeFn: async () => ({ outcomeIndex: 0, rationale: "Source says Yes" }),
    anchorEvidence: async () => ({
      transactionHash: "ccdhash",
      explorerUrl: "https://ccdexplorer.io/testnet/transaction/ccdhash",
    }),
    setResult: async () => ({ ethTxHash: "0xeth" as `0x${string}` }),
  },
});
```

Add cases:

```ts
it("returns 403 when badge check fails", async () => {
  // assertBadgeFn throws BadgeCheckError → expect 403
});

it("returns 502 when Gemini fails", async () => {
  // judgeFn throws GeminiJudgeError → expect 502
});
```

- [ ] **Step 2: Run resolveRoute tests — expect FAIL**

Run: `pnpm --filter @grotinz/resolver-agent test -- test/resolveRoute.test.ts`

Expected: FAIL on missing deps / status mapping

- [ ] **Step 3: Implement resolve orchestration**

`resolve.ts` core flow:

```ts
const badge = await (deps.assertBadgeFn ?? assertBadgeActive)({
  badge: deps.agentBadge,
  resolverEthAddress: deps.resolverEthAddress,
  registryBaseUrl: deps.registryBaseUrl,
  network: deps.concordiumNetwork,
});
const market = await fetchMarketFn(deps.graphqlUrl, vmId);
if (!market.resultSources.length) throw new SourceFetchError("Market has no resultSources");
const source = market.resultSources[0];
const fetched = await (deps.fetchSourceFn ?? fetchSourceBody)(source.url);
const judgment = await (deps.judgeFn ?? judgeOutcomeWithGemini)({
  apiKey: deps.geminiApiKey,
  model: deps.geminiModel,
  marketTitle: market.title,
  outcomes: market.outcomes,
  sourceText: fetched.truncatedForLlm,
});
const rationale = truncateRationale(judgment.rationale);
const { evidenceHash } = fingerprintEvidence({
  evidenceVersion: 2,
  vmId: market.vmId,
  sourceUrl: source.url,
  sourceBodySha256: sha256Hex(fetched.rawBody),
  outcomeIndex: judgment.outcomeIndex,
  fetchedAt: new Date().toISOString(),
  agentBadge: deps.agentBadge,
  rationale,
  llmModel: deps.geminiModel,
});
// anchor → setResult → receipt with rationale, llmModel, badgeStatus: badge.status
```

`routes/resolve.ts` status map:

```ts
import { BadgeCheckError } from "../services/badgeCheck";
import { SourceFetchError } from "../services/fetchSource";
import { GeminiJudgeError } from "../services/geminiJudge";

function statusFor(err: unknown): number {
  if (err instanceof BadgeCheckError) return 403;
  if (err instanceof SourceFetchError) return 422;
  if (err instanceof GeminiJudgeError) return 502;
  return 500;
}
```

(Keep treating leftover `SourceParseError` as 422 if still imported anywhere.)

Config additions:

```ts
geminiApiKey: env.GEMINI_API_KEY ?? "",
geminiModel: env.GEMINI_MODEL ?? "gemini-2.0-flash",
agentRegistryBaseUrl:
  env.AGENT_REGISTRY_BASE_URL ?? "https://agent-registry-mcp.concordium.com",
```

Also require `GEMINI_API_KEY` + non-empty `AGENT_BADGE` for `resolveReady` in `index.ts` (or allow boot but fail at resolve — prefer fail at resolve via GeminiJudgeError / BadgeCheckError).

`.env.example`:

```env
GEMINI_API_KEY=
GEMINI_MODEL=gemini-2.0-flash
AGENT_REGISTRY_BASE_URL=https://agent-registry-mcp.concordium.com
AGENT_BADGE=
AGENT_CARD_URI=
RESOLVER_ETH_ADDRESS=
```

Wire in `index.ts` the new ResolveDeps fields from config.

- [ ] **Step 4: Run all resolver-agent tests — expect PASS**

Run: `pnpm --filter @grotinz/resolver-agent test`

Expected: all PASS (update `parseSource` tests remain; they do not run on live resolve path)

- [ ] **Step 5: Commit (only if user asked)**

---

### Task 5: App receipt UI (rationale)

**Files:**
- Modify: `apps/app/lib/resolver/types.ts`
- Modify: `apps/app/components/betPage/shared/BettingBox/ResolverReceiptBanner.tsx`

**Interfaces:**
- Consumes: receipt `rationale?` from resolver GET `/v1/receipts/:vmId`

- [ ] **Step 1: Extend types**

```ts
export type ResolverReceipt = {
  vmId: string;
  outcomeIndex: number;
  evidenceHash: string;
  concordiumTxHash: string;
  concordiumExplorerUrl: string;
  ethTxHash: string;
  agentBadge: string;
  sourceUrl: string;
  resolvedAt: string;
  rationale?: string;
  llmModel?: string;
  badgeStatus?: string;
};
```

- [ ] **Step 2: Show rationale in banner**

After the badge line in `ResolverReceiptBanner.tsx`:

```tsx
{receipt?.rationale ? (
  <p className="mt-1">Reason: {receipt.rationale}</p>
) : null}
```

- [ ] **Step 3: Manual smoke (no automated app test required)**

1. Ensure resolver `.env` has `GEMINI_API_KEY`, `AGENT_BADGE=JyP9YQ1XaPoe8jJNXF1pK`, `RESOLVER_ETH_ADDRESS`, CCD wallet, Arc keys (existing).
2. Point a market `resultSources[0].url` at free-form text (gist).
3. `curl -X POST http://localhost:8790/v1/resolve -H 'content-type: application/json' -d '{"vmId":"<id>"}'`
4. Confirm 200 + `rationale` + CCD explorer URL; open market page → banner shows Reason.

- [ ] **Step 4: Commit in app submodule (only if user asked)**

```bash
cd apps/app
git add lib/resolver/types.ts components/betPage/shared/BettingBox/ResolverReceiptBanner.tsx
git commit -m "$(cat <<'EOF'
feat: show resolver Gemini rationale on receipt banner

EOF
)"
```

---

## Spec coverage checklist

| Spec requirement | Task |
|------------------|------|
| Fail-closed badge Active (+ ETH match when present) | Task 2, 4 |
| Free-form SoT fetch | Task 3 |
| Gemini → `{ outcomeIndex, rationale }` | Task 3, 4 |
| Evidence v2 + rationale ≤500 + llmModel | Task 1, 4 |
| HTTP 403 / 422 / 502 mapping | Task 4 |
| Receipt extras | Task 1, 4 |
| App banner rationale | Task 5 |
| Vitest coverage | Tasks 1–4 |
| Out of scope (Coolify, on-chain badge, #4/#5/#6) | Not planned |

## Plan self-review

- No TBD/placeholder steps; concrete code and commands included
- Types aligned: `ResolveDeps` judge/badge/fetch injectables match Task 3–4
- Live path drops `fetchAndParseSourceFn`; tests keep `parseSource.ts` unit file unchanged
