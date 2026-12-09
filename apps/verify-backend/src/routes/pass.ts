import { Router, type Request } from "express";
import { type Address, type Hex, isHex } from "viem";
import type { SessionStore } from "../services/sessionStore";

export type SignEligibilityPassFn = (args: {
  wallet: Address;
  deadline: bigint;
  policyId: Hex;
}) => Promise<Hex>;

export type VerifySiweFn = (
  message: string,
  signature: Hex,
) => Promise<Address>;

export type PassRouterDeps = {
  sessionStore: SessionStore;
  policyIdBytes32: Hex;
  passTtlSeconds: number;
  signEligibilityPass: SignEligibilityPassFn;
  verifySiwe: VerifySiweFn;
  maxRequestsPerWindow?: number;
  rateLimitWindowMs?: number;
};

type RateBucket = { count: number; resetAt: number };

function clientIp(req: Request): string {
  const forwarded = req.headers["x-forwarded-for"];
  if (typeof forwarded === "string" && forwarded.length > 0) {
    return forwarded.split(",")[0]?.trim() ?? req.ip ?? "unknown";
  }
  return req.ip ?? "unknown";
}

export function createPassRouter(deps: PassRouterDeps): Router {
  const router = Router();
  const rateBuckets = new Map<string, RateBucket>();
  const maxReq = deps.maxRequestsPerWindow ?? 30;
  const windowMs = deps.rateLimitWindowMs ?? 60_000;

  function checkRateLimit(ip: string): boolean {
    const now = Date.now();
    const bucket = rateBuckets.get(ip);
    if (!bucket || now >= bucket.resetAt) {
      rateBuckets.set(ip, { count: 1, resetAt: now + windowMs });
      return true;
    }
    if (bucket.count >= maxReq) {
      return false;
    }
    bucket.count += 1;
    return true;
  }

  router.post("/v1/pass", async (req, res) => {
    if (!checkRateLimit(clientIp(req))) {
      res.status(429).json({ error: "Too many requests" });
      return;
    }

    const { sessionId, siweMessage, siweSignature } = req.body ?? {};
    if (
      typeof sessionId !== "string" ||
      typeof siweMessage !== "string" ||
      typeof siweSignature !== "string" ||
      !isHex(siweSignature)
    ) {
      res.status(400).json({ error: "Invalid request body" });
      return;
    }

    const session = deps.sessionStore.isEligibleForPass(sessionId);
    if (!session) {
      res.status(403).json({
        error:
          "Session missing, expired, or verification incomplete (Concordium VP required)",
      });
      return;
    }

    let wallet: Address;
    try {
      wallet = await deps.verifySiwe(siweMessage, siweSignature);
    } catch {
      res.status(401).json({ error: "Invalid SIWE" });
      return;
    }

    deps.sessionStore.setEthAddress(sessionId, wallet);

    const deadline = BigInt(
      Math.floor(Date.now() / 1000) + deps.passTtlSeconds,
    );
    const pass = {
      wallet,
      deadline,
      policyId: deps.policyIdBytes32,
    };

    let signature: Hex;
    try {
      signature = await deps.signEligibilityPass({
        wallet,
        deadline,
        policyId: deps.policyIdBytes32,
      });
    } catch {
      res.status(500).json({ error: "Failed to sign eligibility pass" });
      return;
    }

    res.status(200).json({
      pass: {
        wallet: pass.wallet,
        deadline: Number(pass.deadline),
        policyId: pass.policyId,
      },
      signature,
      deadline: Number(deadline),
      policyId: deps.policyIdBytes32,
    });
  });

  return router;
}