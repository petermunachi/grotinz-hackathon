import { afterEach, describe, expect, it, vi } from "vitest";
import request from "supertest";
import { createApp } from "../src/app";
import { BadgeCheckError } from "../src/services/badgeCheck";
import { GeminiJudgeError } from "../src/services/geminiJudge";
import type { ChallengedMarket } from "../src/services/markets";
import { ChallengeEvidenceError } from "../src/services/resolverClient";
import type { ChallengeEvidenceSnapshot, ResolverReceiptSnapshot } from "../src/services/resolverClient";

const HASH_A = "a".repeat(64);

const market: ChallengedMarket = {
  vmId: "99",
  state: "Active_ResultChallenged",
  title: "Demo",
  challengeEvidenceHash: null,
  outcomes: [
    { index: 0, title: "Yes" },
    { index: 1, title: "No" },
  ],
};

const receipt: ResolverReceiptSnapshot = {
  outcomeIndex: 0,
  rationale: "Source says Yes",
};

const evidence: ChallengeEvidenceSnapshot = {
  proposedOutcomeIndex: 1,
  evidenceHash: "",
  evidenceText: "The scoreboard shows No",
  evidenceUrl: "",
  sourceBodyPreview: "",
};

type AppOverrides = {
  resolverEthAddress?: string;
  market?: ChallengedMarket;
  assertBadgeFn?: () => Promise<{ status: string; badge: string }>;
  fetchMarketFn?: () => Promise<ChallengedMarket>;
  fetchReceiptFn?: () => Promise<ResolverReceiptSnapshot | null>;
  fetchChallengeEvidenceFn?: () => Promise<ChallengeEvidenceSnapshot>;
  judgeFn?: () => Promise<{ outcomeIndex: number; rationale: string }>;
  submitVote?: () => Promise<{ ethTxHash: `0x${string}` }>;
};

function buildApp(overrides: AppOverrides = {}) {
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
  const fetchReceiptFn = vi.fn(
    overrides.fetchReceiptFn ??
      (async () => {
        calls.push("receipt");
        return receipt;
      }),
  );
  const fetchChallengeEvidenceFn = vi.fn(
    overrides.fetchChallengeEvidenceFn ??
      (async () => {
        calls.push("evidence");
        return evidence;
      }),
  );
  const judgeFn = vi.fn(
    overrides.judgeFn ??
      (async () => {
        calls.push("judge");
        return { outcomeIndex: 1, rationale: "Challenger evidence wins" };
      }),
  );
  const submitVote = vi.fn(
    overrides.submitVote ??
      (async () => {
        calls.push("vote");
        return { ethTxHash: "0xvote" as `0x${string}` };
      }),
  );

  const app = createApp({
    reviewDeps: {
      graphqlUrl: "http://subgraph.test",
      agentBadge: "test-badge",
      resolverEthAddress: overrides.resolverEthAddress ?? "0xabc",
      registryBaseUrl: "https://agent-registry-mcp.concordium.com",
      concordiumNetwork: "testnet",
      geminiApiKey: "test-key",
      geminiModel: "gemini-2.0-flash",
      resolverAgentUrl: "http://resolver.test",
      fetchMarketFn,
      fetchReceiptFn,
      fetchChallengeEvidenceFn,
      judgeFn,
      assertBadgeFn,
      submitVote,
    },
  });

  return {
    app,
    calls,
    assertBadgeFn,
    fetchMarketFn,
    fetchReceiptFn,
    fetchChallengeEvidenceFn,
    judgeFn,
    submitVote,
  };
}

describe("POST /v1/review", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("submits a challenge vote when badge, market, evidence, and Gemini succeed", async () => {
    const { app, calls, judgeFn, submitVote, assertBadgeFn } = buildApp();

    const res = await request(app).post("/v1/review").send({ vmId: "99" });

    expect(res.status).toBe(200);
    expect(calls).toEqual(["badge", "market", "receipt", "evidence", "judge", "vote"]);
    expect(assertBadgeFn).toHaveBeenCalledWith({
      badge: "test-badge",
      resolverEthAddress: "0xabc",
      registryBaseUrl: "https://agent-registry-mcp.concordium.com",
      network: "testnet",
    });
    expect(judgeFn).toHaveBeenCalledWith(
      expect.objectContaining({
        apiKey: "test-key",
        model: "gemini-2.0-flash",
        marketTitle: "Demo",
        outcomes: market.outcomes,
        setOutcome: { index: 0, title: "Yes" },
        challengeOutcome: { index: 1, title: "No" },
        resolverRationale: "Source says Yes",
        challengerEvidence: "The scoreboard shows No",
      }),
    );
    expect(submitVote).toHaveBeenCalledWith({ vmId: "99", outcomeIndex: 1 });
    expect(res.body.vmId).toBe("99");
    expect(res.body.outcomeIndex).toBe(1);
    expect(res.body.rationale).toBe("Challenger evidence wins");
    expect(res.body.ethTxHash).toBe("0xvote");
    expect(res.body.badgeStatus).toBe("Active");
    expect(res.body.setOutcomeIndex).toBe(0);
    expect(res.body.challengeOutcomeIndex).toBe(1);
    expect(res.body.llmModel).toBe("gemini-2.0-flash");
  });

  it("accepts a numeric vmId", async () => {
    const { app, submitVote } = buildApp();
    const res = await request(app).post("/v1/review").send({ vmId: 99 });
    expect(res.status).toBe(200);
    expect(submitVote).toHaveBeenCalledWith({ vmId: "99", outcomeIndex: 1 });
  });

  it("still votes when the resolver receipt is unavailable", async () => {
    const { app, judgeFn, submitVote } = buildApp({
      fetchReceiptFn: async () => null,
    });

    const res = await request(app).post("/v1/review").send({ vmId: "99" });

    expect(res.status).toBe(200);
    expect(judgeFn).toHaveBeenCalledWith(
      expect.objectContaining({
        setOutcome: null,
        resolverRationale: "",
        challengeOutcome: { index: 1, title: "No" },
      }),
    );
    expect(submitVote).toHaveBeenCalledWith({ vmId: "99", outcomeIndex: 1 });
    expect(res.body.setOutcomeIndex).toBeNull();
  });

  it("prefers evidence text, then the source preview, then the URL", async () => {
    const preview = buildApp({
      fetchChallengeEvidenceFn: async () => ({
        proposedOutcomeIndex: 1,
        evidenceHash: "",
        evidenceText: "",
        evidenceUrl: "https://example.com/e",
        sourceBodyPreview: "preview body",
      }),
    });
    const previewRes = await request(preview.app).post("/v1/review").send({ vmId: "99" });
    expect(previewRes.status).toBe(200);
    expect(preview.judgeFn).toHaveBeenCalledWith(
      expect.objectContaining({ challengerEvidence: "preview body" }),
    );

    const urlOnly = buildApp({
      fetchChallengeEvidenceFn: async () => ({
        proposedOutcomeIndex: 1,
        evidenceHash: "",
        evidenceText: "  ",
        evidenceUrl: "https://example.com/e",
        sourceBodyPreview: "",
      }),
    });
    const urlRes = await request(urlOnly.app).post("/v1/review").send({ vmId: "99" });
    expect(urlRes.status).toBe(200);
    expect(urlOnly.judgeFn).toHaveBeenCalledWith(
      expect.objectContaining({ challengerEvidence: "https://example.com/e" }),
    );
  });

  it("returns 403 when the badge check fails and does not vote", async () => {
    const { app, fetchMarketFn, judgeFn, submitVote } = buildApp({
      assertBadgeFn: async () => {
        throw new BadgeCheckError('Badge status is "Inactive", expected Active');
      },
    });

    const res = await request(app).post("/v1/review").send({ vmId: "99" });

    expect(res.status).toBe(403);
    expect(res.body.error).toMatch(/Inactive/);
    expect(fetchMarketFn).not.toHaveBeenCalled();
    expect(judgeFn).not.toHaveBeenCalled();
    expect(submitVote).not.toHaveBeenCalled();
  });

  it("returns 403 when the checker address is blank", async () => {
    const { app, assertBadgeFn, fetchMarketFn, submitVote } = buildApp({
      resolverEthAddress: "   ",
    });

    const res = await request(app).post("/v1/review").send({ vmId: "99" });

    expect(res.status).toBe(403);
    expect(res.body.error).toMatch(/RESOLVER_ETH_ADDRESS/);
    expect(assertBadgeFn).not.toHaveBeenCalled();
    expect(fetchMarketFn).not.toHaveBeenCalled();
    expect(submitVote).not.toHaveBeenCalled();
  });

  it("returns 422 when the market is not challenged and does not vote", async () => {
    const { app, fetchReceiptFn, judgeFn, submitVote } = buildApp({
      market: { ...market, state: "Active_ResultSet" },
    });

    const res = await request(app).post("/v1/review").send({ vmId: "99" });

    expect(res.status).toBe(422);
    expect(res.body.error).toMatch(/Active_ResultChallenged/);
    expect(fetchReceiptFn).not.toHaveBeenCalled();
    expect(judgeFn).not.toHaveBeenCalled();
    expect(submitVote).not.toHaveBeenCalled();
  });

  it("votes when on-chain and receipt evidence hashes match", async () => {
    const { app, submitVote } = buildApp({
      market: { ...market, challengeEvidenceHash: `0x${HASH_A}` },
      fetchChallengeEvidenceFn: async () => ({
        ...evidence,
        evidenceHash: HASH_A,
      }),
    });

    const res = await request(app).post("/v1/review").send({ vmId: "99" });

    expect(res.status).toBe(200);
    expect(submitVote).toHaveBeenCalled();
  });

  it("returns 422 when evidence hash mismatches on-chain and does not vote", async () => {
    const { app, judgeFn, submitVote } = buildApp({
      market: { ...market, challengeEvidenceHash: `0x${HASH_A}` },
      fetchChallengeEvidenceFn: async () => ({
        ...evidence,
        evidenceHash: "b".repeat(64),
      }),
    });

    const res = await request(app).post("/v1/review").send({ vmId: "99" });

    expect(res.status).toBe(422);
    expect(res.body.error).toMatch(/does not match on-chain challengeEvidenceHash/);
    expect(judgeFn).not.toHaveBeenCalled();
    expect(submitVote).not.toHaveBeenCalled();
  });

  it("returns 422 when receipt has hash but on-chain hash is missing", async () => {
    const { app, judgeFn, submitVote } = buildApp({
      fetchChallengeEvidenceFn: async () => ({
        ...evidence,
        evidenceHash: HASH_A,
      }),
    });

    const res = await request(app).post("/v1/review").send({ vmId: "99" });

    expect(res.status).toBe(422);
    expect(res.body.error).toMatch(/on-chain challengeEvidenceHash is missing/);
    expect(judgeFn).not.toHaveBeenCalled();
    expect(submitVote).not.toHaveBeenCalled();
  });

  it("returns 422 when challenge evidence is missing and does not vote", async () => {
    const { app, judgeFn, submitVote } = buildApp({
      fetchChallengeEvidenceFn: async () => {
        throw new ChallengeEvidenceError("challenge evidence not found");
      },
    });

    const res = await request(app).post("/v1/review").send({ vmId: "99" });

    expect(res.status).toBe(422);
    expect(res.body.error).toMatch(/challenge evidence not found/);
    expect(judgeFn).not.toHaveBeenCalled();
    expect(submitVote).not.toHaveBeenCalled();
  });

  it("returns 422 when the challenged outcome is not on the market", async () => {
    const { app, judgeFn, submitVote } = buildApp({
      fetchChallengeEvidenceFn: async () => ({
        ...evidence,
        proposedOutcomeIndex: 7,
      }),
    });

    const res = await request(app).post("/v1/review").send({ vmId: "99" });

    expect(res.status).toBe(422);
    expect(res.body.error).toMatch(/proposedOutcomeIndex/);
    expect(judgeFn).not.toHaveBeenCalled();
    expect(submitVote).not.toHaveBeenCalled();
  });

  it("returns 502 when Gemini fails and does not vote", async () => {
    const { app, submitVote } = buildApp({
      judgeFn: async () => {
        throw new GeminiJudgeError("GEMINI_API_KEY is not configured");
      },
    });

    const res = await request(app).post("/v1/review").send({ vmId: "99" });

    expect(res.status).toBe(502);
    expect(res.body.error).toMatch(/GEMINI_API_KEY/);
    expect(submitVote).not.toHaveBeenCalled();
  });

  it("returns 502 when submitChallengeVote fails", async () => {
    const { app, judgeFn } = buildApp({
      submitVote: async () => {
        throw new Error("rpc reverted");
      },
    });

    const res = await request(app).post("/v1/review").send({ vmId: "99" });

    expect(res.status).toBe(502);
    expect(res.body.error).toMatch(/submitChallengeVote failed/);
    expect(judgeFn).toHaveBeenCalled();
  });

  it("returns 400 when vmId is missing or blank", async () => {
    const { app, assertBadgeFn } = buildApp();
    const missing = await request(app).post("/v1/review").send({});
    expect(missing.status).toBe(400);
    expect(missing.body.error).toMatch(/vmId/);

    const blank = await request(app).post("/v1/review").send({ vmId: "  " });
    expect(blank.status).toBe(400);
    expect(assertBadgeFn).not.toHaveBeenCalled();
  });

  it("health works without review deps and review is unmounted", async () => {
    const app = createApp();
    const health = await request(app).get("/health");
    expect(health.status).toBe(200);
    expect(health.body).toEqual({ status: "ok", service: "@grotinz/checker-agent" });

    const review = await request(app).post("/v1/review").send({ vmId: "99" });
    expect(review.status).toBe(404);
  });
});
