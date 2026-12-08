import { describe, it, expect, vi, beforeEach } from "vitest";
import request from "supertest";
import { createApp } from "../src/app";
import { createSessionStore } from "../src/services/sessionStore";

function buildVerificationApp(
  sessionStore: ReturnType<typeof createSessionStore>,
  overrides?: {
    createVerificationRequest?: ReturnType<typeof vi.fn>;
    verifyPresentation?: ReturnType<typeof vi.fn>;
  },
) {
  const createVerificationRequest =
    overrides?.createVerificationRequest ??
    vi.fn().mockResolvedValue({
      // Shape returned by Concordium CVS 0.1.0
      type: "ConcordiumVerificationRequestV1",
      context: {},
      subjectClaims: [],
      transactionRef: "audit-1",
    });
  const verifyPresentation =
    overrides?.verifyPresentation ??
    vi.fn().mockResolvedValue({ result: "verified" });

  const app = createApp({
    fetchVerifierHealth: vi.fn().mockResolvedValue({ status: "healthy" }),
    sessionStore,
    createVerificationRequest,
    verifyPresentation,
    requiredAge: 18,
    blockedCountries: ["US", "KP"],
    concordiumNetwork: "testnet",
  });
  return { app, createVerificationRequest, verifyPresentation };
}

describe("POST /v1/verification/create", () => {
  beforeEach(() => {
    vi.useRealTimers();
  });

  it("proxies create with age and denylist claims and returns sessionId", async () => {
    const store = createSessionStore();
    const { app, createVerificationRequest } = buildVerificationApp(store);

    const res = await request(app).post("/v1/verification/create").send({
      connectionId: "conn-1",
      resourceId: "res-1",
      contextString: "grotinz-eligibility",
    });

    expect(res.status).toBe(200);
    expect(res.body.sessionId).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i,
    );
    expect(res.body.auditRecordId).toBe("audit-1");
    expect(res.body.verificationRequest).toEqual(
      expect.objectContaining({
        type: "ConcordiumVerificationRequestV1",
        transactionRef: "audit-1",
      }),
    );
    expect(createVerificationRequest).toHaveBeenCalledOnce();
    const payload = createVerificationRequest.mock.calls[0]![0] as {
      connectionId: string;
      requestedClaims: {
        statements: { type: string; attributeTag?: string }[];
      }[];
    };
    expect(payload.connectionId).toBe("conn-1");
    expect(Array.isArray(payload.requestedClaims)).toBe(true);
    const types = payload.requestedClaims[0]!.statements.map((s) => s.type);
    expect(types).toContain("AttributeInRange");
    expect(types).toContain("AttributeNotInSet");
    expect(store.get(res.body.sessionId)?.vpVerified).toBe(false);
  });
});

describe("POST /v1/verification/verify", () => {
  it("proxies verify and marks session VP verified on success", async () => {
    const store = createSessionStore();
    const sessionId = store.create();
    const { app, verifyPresentation } = buildVerificationApp(store);

    const res = await request(app).post("/v1/verification/verify").send({
      sessionId,
      auditRecordId: "audit-1",
      presentation: { proof: "zk" },
      verificationRequest: { id: "vpr-1" },
    });

    expect(res.status).toBe(200);
    expect(res.body.result).toBe("verified");
    expect(verifyPresentation).toHaveBeenCalledOnce();
    expect(store.get(sessionId)?.vpVerified).toBe(true);
  });

  it("returns 422 when verifier rejects VP", async () => {
    const store = createSessionStore();
    const sessionId = store.create();
    const { app } = buildVerificationApp(store, {
      verifyPresentation: vi.fn().mockResolvedValue({ result: "failed" }),
    });

    const res = await request(app).post("/v1/verification/verify").send({
      sessionId,
      auditRecordId: "audit-1",
      presentation: {},
      verificationRequest: {},
    });

    expect(res.status).toBe(422);
    expect(store.get(sessionId)?.vpVerified).toBe(false);
  });

  it("accepts Concordium CVS result: verified shape", async () => {
    const store = createSessionStore();
    const sessionId = store.create();
    const { app } = buildVerificationApp(store, {
      verifyPresentation: vi.fn().mockResolvedValue({
        result: "verified",
        verificationAuditRecord: { type: "ConcordiumVerificationAuditRecord" },
      }),
    });

    const res = await request(app).post("/v1/verification/verify").send({
      sessionId,
      auditRecordId: "audit-1",
      presentation: { verifiablePresentationJson: { proof: true } },
      verificationRequest: {},
    });

    expect(res.status).toBe(200);
    expect(store.get(sessionId)?.vpVerified).toBe(true);
  });

  it("returns 403 for unknown or expired session", async () => {
    const store = createSessionStore({ sessionTtlMs: 1 });
    const sessionId = store.create();
    await new Promise((r) => setTimeout(r, 5));
    const { app } = buildVerificationApp(store);

    const res = await request(app).post("/v1/verification/verify").send({
      sessionId,
      auditRecordId: "audit-1",
      presentation: {},
      verificationRequest: {},
    });

    expect(res.status).toBe(403);
  });
});