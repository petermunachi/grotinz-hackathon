import { createHash } from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import request from "supertest";
import { createApp } from "../src/app";
import { createChallengeEvidenceStore } from "../src/services/challengeEvidenceStore";
import { SourceFetchError } from "../src/services/fetchSource";

const FETCHED_AT = "2026-11-26T18:00:00.000Z";
const CHALLENGER = "0x1111111111111111111111111111111111111111";
const EXPLORER = "https://ccdexplorer.io/testnet/transaction/ccdhash";

function sha256Hex(utf8: string): string {
  return createHash("sha256").update(utf8, "utf8").digest("hex");
}

function expectedEvidenceHash(input: {
  challenger: string;
  evidenceTextSha256: string;
  evidenceUrl: string;
  evidenceVersion: 1;
  fetchedAt: string;
  kind: "challenge";
  proposedOutcomeIndex: number;
  sourceBodySha256: string;
  vmId: string;
}): string {
  const keys = Object.keys(input).sort();
  const ordered: Record<string, string | number> = {};
  for (const key of keys) {
    ordered[key] = input[key as keyof typeof input];
  }
  return sha256Hex(JSON.stringify(ordered));
}

let challengeEvidenceStorePath: string;

beforeEach(() => {
  challengeEvidenceStorePath = path.join(
    os.tmpdir(),
    `challenge-evidence-test-${Date.now()}-${Math.random().toString(36).slice(2)}.json`,
  );
});

function buildApp(
  overrides: {
    anchorEvidence?: () => Promise<{ transactionHash: string; explorerUrl: string }>;
    fetchSourceFn?: () => Promise<{
      rawBody: string;
      truncatedForLlm: string;
      contentType?: string;
    }>;
    storePath?: string;
  } = {},
) {
  const anchorEvidence = vi.fn(
    overrides.anchorEvidence ??
      (async () => ({
        transactionHash: "ccdhash",
        explorerUrl: EXPLORER,
      })),
  );
  const fetchSourceFn = vi.fn(
    overrides.fetchSourceFn ??
      (async () => ({
        rawBody: "raw-body",
        truncatedForLlm: "truncated-body",
        contentType: "text/plain",
      })),
  );

  const challengeEvidenceStore = createChallengeEvidenceStore(
    overrides.storePath ?? challengeEvidenceStorePath,
  );

  const app = createApp({
    challengeEvidenceDeps: {
      anchorEvidence,
      fetchSourceFn,
      challengeEvidenceStore,
    },
  });

  return { app, anchorEvidence, fetchSourceFn, challengeEvidenceStore };
}

describe("POST /v1/challenge-evidence", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    try {
      if (fs.existsSync(challengeEvidenceStorePath)) {
        fs.unlinkSync(challengeEvidenceStorePath);
      }
    } catch {
      // ignore cleanup errors
    }
  });

  it("returns 400 when neither evidenceText nor evidenceUrl is provided", async () => {
    const { app, anchorEvidence, fetchSourceFn } = buildApp();

    const res = await request(app).post("/v1/challenge-evidence").send({
      vmId: "42",
      challenger: CHALLENGER,
      proposedOutcomeIndex: 1,
    });

    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/evidence/i);
    expect(anchorEvidence).not.toHaveBeenCalled();
    expect(fetchSourceFn).not.toHaveBeenCalled();
  });

  it("returns 400 when evidence fields are blank", async () => {
    const { app, anchorEvidence } = buildApp();

    const res = await request(app).post("/v1/challenge-evidence").send({
      vmId: "42",
      challenger: CHALLENGER,
      proposedOutcomeIndex: 1,
      evidenceText: "   ",
      evidenceUrl: "",
    });

    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/evidence/i);
    expect(anchorEvidence).not.toHaveBeenCalled();
  });

  it("returns a 64-char hash and mocked anchor fields for evidence text", async () => {
    vi.spyOn(Date.prototype, "toISOString").mockReturnValue(FETCHED_AT);
    const { app, anchorEvidence, fetchSourceFn } = buildApp();
    const evidenceText = "The score was 2-1";

    const res = await request(app).post("/v1/challenge-evidence").send({
      vmId: "42",
      challenger: CHALLENGER,
      proposedOutcomeIndex: 1,
      evidenceText,
    });

    const evidenceHash = expectedEvidenceHash({
      challenger: CHALLENGER,
      evidenceTextSha256: sha256Hex(evidenceText),
      evidenceUrl: "",
      evidenceVersion: 1,
      fetchedAt: FETCHED_AT,
      kind: "challenge",
      proposedOutcomeIndex: 1,
      sourceBodySha256: "",
      vmId: "42",
    });

    expect(res.status).toBe(200);
    expect(res.body.evidenceHash).toBe(evidenceHash);
    expect(res.body.evidenceHash).toHaveLength(64);
    expect(res.body.concordiumTxHash).toBe("ccdhash");
    expect(res.body.concordiumExplorerUrl).toBe(EXPLORER);
    expect(anchorEvidence).toHaveBeenCalledWith(evidenceHash);
    expect(fetchSourceFn).not.toHaveBeenCalled();
  });

  it("hashes the truncated fetched body when evidenceUrl is provided", async () => {
    vi.spyOn(Date.prototype, "toISOString").mockReturnValue(FETCHED_AT);
    const { app, anchorEvidence, fetchSourceFn } = buildApp();
    const evidenceUrl = "https://example.com/box-score";

    const res = await request(app).post("/v1/challenge-evidence").send({
      vmId: 99,
      challenger: CHALLENGER,
      proposedOutcomeIndex: 0,
      evidenceText: "clip",
      evidenceUrl,
    });

    const evidenceHash = expectedEvidenceHash({
      challenger: CHALLENGER,
      evidenceTextSha256: sha256Hex("clip"),
      evidenceUrl,
      evidenceVersion: 1,
      fetchedAt: FETCHED_AT,
      kind: "challenge",
      proposedOutcomeIndex: 0,
      sourceBodySha256: sha256Hex("truncated-body"),
      vmId: "99",
    });

    expect(res.status).toBe(200);
    expect(fetchSourceFn).toHaveBeenCalledWith(evidenceUrl);
    expect(res.body.evidenceHash).toBe(evidenceHash);
    expect(anchorEvidence).toHaveBeenCalledWith(evidenceHash);
  });

  it("returns 422 when the evidence URL cannot be fetched", async () => {
    const { app, anchorEvidence } = buildApp({
      fetchSourceFn: async () => {
        throw new SourceFetchError("Failed to fetch source URL: HTTP 404");
      },
    });

    const res = await request(app).post("/v1/challenge-evidence").send({
      vmId: "42",
      challenger: CHALLENGER,
      proposedOutcomeIndex: 1,
      evidenceUrl: "https://example.com/missing",
    });

    expect(res.status).toBe(422);
    expect(res.body.error).toMatch(/HTTP 404/);
    expect(anchorEvidence).not.toHaveBeenCalled();
  });

  it("returns 502 when the Concordium anchor fails", async () => {
    const { app } = buildApp({
      anchorEvidence: async () => {
        throw new Error("grpc unavailable");
      },
    });

    const res = await request(app).post("/v1/challenge-evidence").send({
      vmId: "42",
      challenger: CHALLENGER,
      proposedOutcomeIndex: 1,
      evidenceText: "score",
    });

    expect(res.status).toBe(502);
    expect(res.body.error).toMatch(/Concordium anchor failed/);
  });

  it("persists a receipt retrievable via GET /v1/challenge-evidence/:vmId", async () => {
    vi.spyOn(Date.prototype, "toISOString").mockReturnValue(FETCHED_AT);
    const { app } = buildApp();
    const evidenceText = "The score was 2-1";

    const post = await request(app).post("/v1/challenge-evidence").send({
      vmId: "42",
      challenger: CHALLENGER,
      proposedOutcomeIndex: 1,
      evidenceText,
    });

    expect(post.status).toBe(200);

    const get = await request(app).get("/v1/challenge-evidence/42");
    expect(get.status).toBe(200);
    expect(get.body).toMatchObject({
      vmId: "42",
      challenger: CHALLENGER,
      proposedOutcomeIndex: 1,
      evidenceText,
      evidenceHash: post.body.evidenceHash,
      concordiumTxHash: "ccdhash",
      concordiumExplorerUrl: EXPLORER,
      anchoredAt: FETCHED_AT,
    });
    expect(get.body.evidenceUrl).toBeUndefined();
    expect(get.body.sourceBodyPreview).toBeUndefined();
  });

  it("stores sourceBodyPreview when evidenceUrl is fetched", async () => {
    vi.spyOn(Date.prototype, "toISOString").mockReturnValue(FETCHED_AT);
    const truncated = "truncated-body";
    const { app } = buildApp({
      fetchSourceFn: async () => ({
        rawBody: "raw-body",
        truncatedForLlm: truncated,
        contentType: "text/plain",
      }),
    });
    const evidenceUrl = "https://example.com/box-score";

    const post = await request(app).post("/v1/challenge-evidence").send({
      vmId: "99",
      challenger: CHALLENGER,
      proposedOutcomeIndex: 0,
      evidenceUrl,
    });

    expect(post.status).toBe(200);

    const get = await request(app).get("/v1/challenge-evidence/99");
    expect(get.status).toBe(200);
    expect(get.body.evidenceUrl).toBe(evidenceUrl);
    expect(get.body.sourceBodyPreview).toBe(truncated);
    expect(get.body.proposedOutcomeIndex).toBe(0);
  });

  it("does not persist when anchoring fails", async () => {
    const { app } = buildApp({
      anchorEvidence: async () => {
        throw new Error("grpc unavailable");
      },
    });

    await request(app).post("/v1/challenge-evidence").send({
      vmId: "77",
      challenger: CHALLENGER,
      proposedOutcomeIndex: 2,
      evidenceText: "score",
    });

    const get = await request(app).get("/v1/challenge-evidence/77");
    expect(get.status).toBe(404);
  });

  it("returns 409 when a receipt already exists with a different evidenceHash", async () => {
    vi.spyOn(Date.prototype, "toISOString").mockReturnValue(FETCHED_AT);
    const { app, anchorEvidence } = buildApp();

    const first = await request(app).post("/v1/challenge-evidence").send({
      vmId: "42",
      challenger: CHALLENGER,
      proposedOutcomeIndex: 1,
      evidenceText: "first",
    });
    expect(first.status).toBe(200);
    expect(anchorEvidence).toHaveBeenCalledTimes(1);

    const second = await request(app).post("/v1/challenge-evidence").send({
      vmId: "42",
      challenger: CHALLENGER,
      proposedOutcomeIndex: 1,
      evidenceText: "second",
    });

    expect(second.status).toBe(409);
    expect(second.body.error).toMatch(/different evidenceHash/);
    expect(anchorEvidence).toHaveBeenCalledTimes(1);

    const get = await request(app).get("/v1/challenge-evidence/42");
    expect(get.status).toBe(200);
    expect(get.body.evidenceText).toBe("first");
    expect(get.body.evidenceHash).toBe(first.body.evidenceHash);
  });

  it("returns 404 for unknown vmId on GET", async () => {
    const { app } = buildApp();
    const res = await request(app).get("/v1/challenge-evidence/0");
    expect(res.status).toBe(404);
    expect(res.body.error).toMatch(/not found/i);
  });
});
