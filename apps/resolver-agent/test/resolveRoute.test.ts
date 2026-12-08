import { afterEach, describe, expect, it, vi } from "vitest";
import request from "supertest";
import { createApp } from "../src/app";
import { BadgeCheckError } from "../src/services/badgeCheck";
import { fingerprintEvidence, sha256Hex } from "../src/services/evidence";
import { SourceFetchError } from "../src/services/fetchSource";
import { GeminiJudgeError } from "../src/services/geminiJudge";
import type { MarketSnapshot } from "../src/services/markets";
import { SourceParseError } from "../src/services/parseSource";
import { createReceiptStore } from "../src/services/receiptStore";

const RAW_BODY = "Yes won the match";
const LLM_TEXT = "Yes won";
const SOURCE_URL = "https://example.com/sot.json";

const market: MarketSnapshot = {
  vmId: "99",
  state: "Active_Closed_ResolvableNow",
  title: "Demo",
  outcomes: [
    { index: 0, title: "Yes" },
    { index: 1, title: "No" },
  ],
  resultSources: [{ title: "API", url: SOURCE_URL }],
};

type AppOverrides = {
  resolverEthAddress?: string;
  market?: MarketSnapshot;
  rationale?: string;
  assertBadgeFn?: () => Promise<{ status: string; badge: string }>;
  fetchMarketFn?: () => Promise<MarketSnapshot>;
  fetchSourceFn?: () => Promise<{
    rawBody: string;
    truncatedForLlm: string;
    contentType?: string;
  }>;
  judgeFn?: () => Promise<{ outcomeIndex: number; rationale: string }>;
  anchorEvidence?: () => Promise<{ transactionHash: string; explorerUrl: string }>;
  setResult?: () => Promise<{ ethTxHash: `0x${string}` }>;
};

function buildApp(overrides: AppOverrides = {}) {
  const receiptStore = createReceiptStore();
  const calls: string[] = [];
  const assertBadgeFn = vi.fn(
    overrides.assertBadgeFn ??
      (async () => {
        calls.push("badge");
        return { status: "Active", badge: "test-badge" };
      }),
  );
  const fetchMarketFn = vi.fn(
    overrides.fetchMarketFn ??
      (async () => {
        calls.push("market");
        return overrides.market ?? market;
      }),
  );
  const fetchSourceFn = vi.fn(
    overrides.fetchSourceFn ??
      (async () => {
        calls.push("fetch");
        return {
          rawBody: RAW_BODY,
          truncatedForLlm: LLM_TEXT,
          contentType: "text/plain",
        };
      }),
  );
  const judgeFn = vi.fn(
    overrides.judgeFn ??
      (async () => {
        calls.push("judge");
        return { outcomeIndex: 1, rationale: overrides.rationale ?? "Source says Yes" };
      }),
  );
  const anchorEvidence = vi.fn(
    overrides.anchorEvidence ??
      (async () => {
        calls.push("anchor");
        return {
          transactionHash: "ccdhash",
          explorerUrl: "https://ccdexplorer.io/testnet/transaction/ccdhash",
        };
      }),
  );
  const setResult = vi.fn(
    overrides.setResult ??
      (async () => {
        calls.push("setResult");
        return { ethTxHash: "0xeth" as `0x${string}` };
      }),
  );

  const app = createApp({
    receiptStore,
    resolveDeps: {
      graphqlUrl: "http://subgraph.test",
      agentBadge: "test-badge",
      resolverEthAddress: overrides.resolverEthAddress ?? "0xabc",
      registryBaseUrl: "https://agent-registry-mcp.concordium.com",
      concordiumNetwork: "testnet",
      geminiApiKey: "test-key",
      geminiModel: "gemini-2.0-flash",
      receiptStore,
      fetchMarketFn,
      assertBadgeFn,
      fetchSourceFn,
      judgeFn,
      anchorEvidence,
      setResult,
    },
  });

  return {
    app,
    calls,
    assertBadgeFn,
    fetchMarketFn,
    fetchSourceFn,
    judgeFn,
    anchorEvidence,
    setResult,
  };
}

describe("POST /v1/resolve", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("returns a v2 receipt when badge, source, and Gemini succeed", async () => {
    const fetchedAt = "2026-11-26T15:00:00.000Z";
    vi.spyOn(Date.prototype, "toISOString").mockReturnValue(fetchedAt);
    const { app, calls, fetchSourceFn, judgeFn, setResult } = buildApp();

    const res = await request(app).post("/v1/resolve").send({ vmId: "99" });

    expect(res.status).toBe(200);
    expect(calls).toEqual(["badge", "market", "fetch", "judge", "anchor", "setResult"]);
    expect(fetchSourceFn).toHaveBeenCalledWith(SOURCE_URL);
    expect(judgeFn).toHaveBeenCalledWith(
      expect.objectContaining({
        apiKey: "test-key",
        model: "gemini-2.0-flash",
        marketTitle: "Demo",
        sourceText: LLM_TEXT,
        outcomes: market.outcomes,
      }),
    );
    expect(setResult).toHaveBeenCalledWith({ vmId: "99", outcomeIndex: 1 });

    const expected = fingerprintEvidence({
      evidenceVersion: 2,
      vmId: "99",
      sourceUrl: SOURCE_URL,
      sourceBodySha256: sha256Hex(RAW_BODY),
      outcomeIndex: 1,
      fetchedAt,
      agentBadge: "test-badge",
      rationale: "Source says Yes",
      llmModel: "gemini-2.0-flash",
    });
    expect(res.body.outcomeIndex).toBe(1);
    expect(res.body.agentBadge).toBe("test-badge");
    expect(res.body.concordiumTxHash).toBe("ccdhash");
    expect(res.body.ethTxHash).toBe("0xeth");
    expect(res.body.evidenceHash).toBe(expected.evidenceHash);
    expect(res.body.rationale).toBe("Source says Yes");
    expect(res.body.llmModel).toBe("gemini-2.0-flash");
    expect(res.body.badgeStatus).toBe("Active");

    const get = await request(app).get("/v1/receipts/99");
    expect(get.status).toBe(200);
    expect(get.body.vmId).toBe("99");
    expect(get.body.rationale).toBe("Source says Yes");
    expect(get.body.llmModel).toBe("gemini-2.0-flash");
    expect(get.body.badgeStatus).toBe("Active");
  });

  it("truncates rationale before fingerprinting evidence", async () => {
    const fetchedAt = "2026-11-26T15:00:00.000Z";
    vi.spyOn(Date.prototype, "toISOString").mockReturnValue(fetchedAt);
    const longRationale = "y".repeat(600);
    const { app } = buildApp({ rationale: longRationale });

    const res = await request(app).post("/v1/resolve").send({ vmId: "99" });
    const rationale = "y".repeat(500);
    const expected = fingerprintEvidence({
      evidenceVersion: 2,
      vmId: "99",
      sourceUrl: SOURCE_URL,
      sourceBodySha256: sha256Hex(RAW_BODY),
      outcomeIndex: 1,
      fetchedAt,
      agentBadge: "test-badge",
      rationale,
      llmModel: "gemini-2.0-flash",
    });

    expect(res.status).toBe(200);
    expect(res.body.rationale).toBe(rationale);
    expect(res.body.evidenceHash).toBe(expected.evidenceHash);
  });

  it("returns 403 when badge check fails", async () => {
    const { app, fetchMarketFn, judgeFn } = buildApp({
      assertBadgeFn: async () => {
        throw new BadgeCheckError("Badge status is \"Inactive\", expected Active");
      },
    });

    const res = await request(app).post("/v1/resolve").send({ vmId: "99" });

    expect(res.status).toBe(403);
    expect(res.body.error).toMatch(/Inactive/);
    expect(fetchMarketFn).not.toHaveBeenCalled();
    expect(judgeFn).not.toHaveBeenCalled();
  });

  it("returns 403 when resolver eth address is blank", async () => {
    const { app, assertBadgeFn, fetchMarketFn } = buildApp({
      resolverEthAddress: "   ",
    });

    const res = await request(app).post("/v1/resolve").send({ vmId: "99" });

    expect(res.status).toBe(403);
    expect(res.body.error).toMatch(/RESOLVER_ETH_ADDRESS/);
    expect(assertBadgeFn).not.toHaveBeenCalled();
    expect(fetchMarketFn).not.toHaveBeenCalled();
  });

  it("returns 422 when the market has no result sources", async () => {
    const { app, assertBadgeFn, fetchSourceFn, judgeFn } = buildApp({
      market: { ...market, resultSources: [] },
    });

    const res = await request(app).post("/v1/resolve").send({ vmId: "99" });

    expect(res.status).toBe(422);
    expect(res.body.error).toMatch(/resultSources/);
    expect(assertBadgeFn).toHaveBeenCalled();
    expect(fetchSourceFn).not.toHaveBeenCalled();
    expect(judgeFn).not.toHaveBeenCalled();
  });

  it("returns 422 when source fetch fails", async () => {
    const { app, judgeFn } = buildApp({
      fetchSourceFn: async () => {
        throw new SourceFetchError("source body unavailable: fixture");
      },
    });

    const res = await request(app).post("/v1/resolve").send({ vmId: "99" });

    expect(res.status).toBe(422);
    expect(res.body.error).toBe("source body unavailable: fixture");
    expect(judgeFn).not.toHaveBeenCalled();
  });

  it("returns 422 when a leftover SourceParseError is thrown", async () => {
    const { app } = buildApp({
      fetchMarketFn: async () => {
        throw new SourceParseError("legacy parse");
      },
    });

    const res = await request(app).post("/v1/resolve").send({ vmId: "99" });

    expect(res.status).toBe(422);
    expect(res.body.error).toBe("legacy parse");
  });

  it("returns 502 when Gemini fails", async () => {
    const { app, anchorEvidence, setResult } = buildApp({
      judgeFn: async () => {
        throw new GeminiJudgeError("GEMINI_API_KEY is not configured");
      },
    });

    const res = await request(app).post("/v1/resolve").send({ vmId: "99" });

    expect(res.status).toBe(502);
    expect(res.body.error).toMatch(/GEMINI_API_KEY/);
    expect(anchorEvidence).not.toHaveBeenCalled();
    expect(setResult).not.toHaveBeenCalled();
  });

  it("returns 502 when Concordium anchor fails", async () => {
    const { app, setResult } = buildApp({
      anchorEvidence: async () => {
        throw new Error("grpc unavailable");
      },
    });

    const res = await request(app).post("/v1/resolve").send({ vmId: "99" });

    expect(res.status).toBe(502);
    expect(res.body.error).toMatch(/Concordium anchor failed/);
    expect(setResult).not.toHaveBeenCalled();
  });

  it("returns 502 when Ethereum setResult fails", async () => {
    const { app, anchorEvidence } = buildApp({
      setResult: async () => {
        throw new Error("rpc reverted");
      },
    });

    const res = await request(app).post("/v1/resolve").send({ vmId: "99" });

    expect(res.status).toBe(502);
    expect(res.body.error).toMatch(/setResult failed/);
    expect(anchorEvidence).toHaveBeenCalled();
  });

  it("returns 400 when vmId is missing", async () => {
    const { app, assertBadgeFn } = buildApp();
    const res = await request(app).post("/v1/resolve").send({});
    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/vmId/);
    expect(assertBadgeFn).not.toHaveBeenCalled();
  });

  it("health works without resolve deps", async () => {
    const app = createApp();
    const res = await request(app).get("/health");
    expect(res.status).toBe(200);
    expect(res.body.status).toBe("ok");
  });
});
