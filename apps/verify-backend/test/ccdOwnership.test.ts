import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import request from "supertest";
import { createApp } from "../src/app";
import { createSessionStore } from "../src/services/sessionStore";
import type { VerifyCcdOwnershipFn } from "../src/services/ccdGrpc";

const DEFAULT_CHALLENGE_TTL_MS = 75_000;

function buildCcdApp(
  sessionStore: ReturnType<typeof createSessionStore>,
  verifyCcdOwnership: VerifyCcdOwnershipFn,
  challengeTtlMs = DEFAULT_CHALLENGE_TTL_MS,
) {
  return createApp({
    fetchVerifierHealth: vi.fn().mockResolvedValue({ status: "healthy" }),
    sessionStore,
    verifyCcdOwnership,
    challengeTtlMs,
  });
}

describe("POST /v1/ccd/challenge", () => {
  beforeEach(() => {
    vi.useRealTimers();
  });

  it("returns challenge with expiry within 60–90s", async () => {
    const store = createSessionStore();
    const sessionId = store.create();
    const verifyCcdOwnership = vi.fn();
    const app = buildCcdApp(store, verifyCcdOwnership);

    const before = Date.now();
    const res = await request(app).post("/v1/ccd/challenge").send({
      sessionId,
      accountAddress: "3xyzplaceholderconcordiumaddress00000000000000001",
    });
    const after = Date.now();

    expect(res.status).toBe(200);
    expect(typeof res.body.challenge).toBe("string");
    expect(res.body.challenge.length).toBeGreaterThan(8);
    const ttlMs = res.body.expiresAt - before;
    expect(ttlMs).toBeGreaterThanOrEqual(60_000);
    expect(ttlMs).toBeLessThanOrEqual(90_000 + (after - before));
  });

  it("returns 403 for unknown or expired session", async () => {
    const store = createSessionStore({ sessionTtlMs: 1 });
    const sessionId = store.create();
    await new Promise((r) => setTimeout(r, 5));
    const app = buildCcdApp(store, vi.fn());

    const res = await request(app).post("/v1/ccd/challenge").send({
      sessionId,
      accountAddress: "3xyzplaceholderconcordiumaddress00000000000000001",
    });

    expect(res.status).toBe(403);
  });
});

describe("POST /v1/ccd/verify-ownership", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("verifies via gRPC helper and marks session CCD verified", async () => {
    const store = createSessionStore();
    const sessionId = store.create();
    const verifyCcdOwnership = vi.fn().mockResolvedValue(true);
    const app = buildCcdApp(store, verifyCcdOwnership);

    const accountAddress = "3xyzplaceholderconcordiumaddress00000000000000001";
    const challengeRes = await request(app).post("/v1/ccd/challenge").send({
      sessionId,
      accountAddress,
    });

    const signature = { "0": { "0": "deadbeef" } };
    const res = await request(app).post("/v1/ccd/verify-ownership").send({
      sessionId,
      accountAddress,
      signature,
    });

    expect(res.status).toBe(200);
    expect(res.body.verified).toBe(true);
    expect(verifyCcdOwnership).toHaveBeenCalledOnce();
    expect(verifyCcdOwnership.mock.calls[0]![0]).toBe(accountAddress);
    expect(verifyCcdOwnership.mock.calls[0]![1]).toBe(challengeRes.body.challenge);
    expect(verifyCcdOwnership.mock.calls[0]![2]).toEqual(signature);
    expect(store.get(sessionId)?.ccdOwnershipVerified).toBe(true);
    expect(store.get(sessionId)?.ccdAccount).toBe(accountAddress);
  });

  it("returns 410 when challenge expired", async () => {
    vi.useFakeTimers();
    const store = createSessionStore();
    const sessionId = store.create();
    const app = buildCcdApp(store, vi.fn(), 60_000);

    const accountAddress = "3xyzplaceholderconcordiumaddress00000000000000001";
    await request(app).post("/v1/ccd/challenge").send({
      sessionId,
      accountAddress,
    });

    vi.advanceTimersByTime(61_000);

    const res = await request(app).post("/v1/ccd/verify-ownership").send({
      sessionId,
      accountAddress,
      signature: { "0": { "0": "ab" } },
    });

    expect(res.status).toBe(410);
    expect(store.get(sessionId)?.ccdOwnershipVerified).toBe(false);
  });

  it("returns 403 for unknown session", async () => {
    const store = createSessionStore();
    const app = buildCcdApp(store, vi.fn());

    const res = await request(app).post("/v1/ccd/verify-ownership").send({
      sessionId: "00000000-0000-4000-8000-000000000000",
      accountAddress: "3xyzplaceholderconcordiumaddress00000000000000001",
      signature: {},
    });

    expect(res.status).toBe(403);
  });

  it("returns 422 when server-side signature verification fails", async () => {
    const store = createSessionStore();
    const sessionId = store.create();
    const app = buildCcdApp(store, vi.fn().mockResolvedValue(false));

    const accountAddress = "3xyzplaceholderconcordiumaddress00000000000000001";
    await request(app).post("/v1/ccd/challenge").send({
      sessionId,
      accountAddress,
    });

    const res = await request(app).post("/v1/ccd/verify-ownership").send({
      sessionId,
      accountAddress,
      signature: { "0": { "0": "bad" } },
    });

    expect(res.status).toBe(422);
    expect(store.get(sessionId)?.ccdOwnershipVerified).toBe(false);
  });
});