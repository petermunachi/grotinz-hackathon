import { describe, it, expect, vi, beforeEach } from "vitest";
import request from "supertest";
import { privateKeyToAccount } from "viem/accounts";
import { createSiweMessage } from "viem/siwe";
import { createApp } from "../src/app";
import { createSessionStore } from "../src/services/sessionStore";
import {
  ELIGIBILITY_POLICY_ID_BYTES32,
  signEligibilityPassViem,
  eligibilityPassDomain,
} from "../src/services/passSigner";
const HARDHAT_WALLET_PK =
  "0x59c6995e998f97a5a0044966f094538e90dc31e02fe66d63466a1cf94a447228";
const SIGNER_PK =
  "0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80";

const domain = eligibilityPassDomain({
  chainId: 31337,
  verifyingContract: "0x5FbDB2315678afecb367f032d93F642f64180aa3",
});

function buildTestApp(sessionStore: ReturnType<typeof createSessionStore>) {
  const signerAccount = privateKeyToAccount(SIGNER_PK);
  return createApp({
    fetchVerifierHealth: vi.fn().mockResolvedValue({ status: "healthy" }),
    sessionStore,
    policyIdBytes32: ELIGIBILITY_POLICY_ID_BYTES32,
    passTtlSeconds: 900,
    signEligibilityPass: async ({ wallet, deadline, policyId }) =>
      signEligibilityPassViem({
        account: signerAccount,
        domain,
        pass: { wallet, deadline, policyId },
      }),
    siweDomain: "localhost",
    siweUri: "http://localhost:3000",
  });
}

async function craftSiweForWallet() {
  const account = privateKeyToAccount(HARDHAT_WALLET_PK);
  const siweMessage = createSiweMessage({
    address: account.address,
    domain: "localhost",
    uri: "http://localhost:3000",
    version: "1",
    chainId: 31337,
    nonce: "a1b2c3d4e5f6g7h8",
    statement: "Sign in to Grotinz eligibility",
  });
  const siweSignature = await account.signMessage({ message: siweMessage });
  return { account, siweMessage, siweSignature };
}

describe("POST /v1/pass", () => {
  beforeEach(() => {
    vi.useRealTimers();
  });

  it("refuses /v1/pass without VP", async () => {
    const store = createSessionStore();
    const id = store.create();
    const app = buildTestApp(store);
    const res = await request(app)
      .post("/v1/pass")
      .send({
        sessionId: id,
        siweMessage: "invalid",
        siweSignature: "0x",
      });
    expect(res.status).toBe(403);
    expect(res.body.error).toMatch(/verification/i);
  });

  it("refuses expired session", async () => {
    const store = createSessionStore({ sessionTtlMs: 1 });
    const id = store.create();
    store.markVpVerified(id);
    await new Promise((r) => setTimeout(r, 5));
    const app = buildTestApp(store);
    const { siweMessage, siweSignature } = await craftSiweForWallet();
    const res = await request(app)
      .post("/v1/pass")
      .send({ sessionId: id, siweMessage, siweSignature });
    expect(res.status).toBe(403);
  });

  it("issues pass when vp+siwe ok", async () => {
    const store = createSessionStore();
    const id = store.create();
    store.markVpVerified(id);
    const { account, siweMessage, siweSignature } = await craftSiweForWallet();
    const app = buildTestApp(store);
    const res = await request(app)
      .post("/v1/pass")
      .send({ sessionId: id, siweMessage, siweSignature });
    expect(res.status).toBe(200);
    expect(res.body.pass.wallet.toLowerCase()).toBe(account.address.toLowerCase());
    expect(res.body.signature).toMatch(/^0x[0-9a-fA-F]{130}$/);
    expect(res.body.policyId).toBe(ELIGIBILITY_POLICY_ID_BYTES32);
    expect(res.body.deadline).toBeGreaterThan(Math.floor(Date.now() / 1000));
  });

  it("returns 429 when rate limit exceeded", async () => {
    const store = createSessionStore();
    const app = createApp({
      fetchVerifierHealth: vi.fn().mockResolvedValue({ status: "healthy" }),
      sessionStore: store,
      policyIdBytes32: ELIGIBILITY_POLICY_ID_BYTES32,
      passTtlSeconds: 900,
      signEligibilityPass: vi.fn(),
      siweDomain: "localhost",
      maxRequestsPerWindow: 1,
      rateLimitWindowMs: 60_000,
    });
    await request(app).post("/v1/pass").send({});
    const res = await request(app).post("/v1/pass").send({});
    expect(res.status).toBe(429);
    expect(res.body.error).toMatch(/too many/i);
  });

  it("refuses invalid SIWE even when VP ok", async () => {
    const store = createSessionStore();
    const id = store.create();
    store.markVpVerified(id);
    const app = buildTestApp(store);
    const res = await request(app)
      .post("/v1/pass")
      .send({
        sessionId: id,
        siweMessage: "localhost wants you to sign in...",
        siweSignature:
          "0x0000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000",
      });
    expect(res.status).toBe(401);
  });
});