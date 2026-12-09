import { randomBytes } from "node:crypto";
import { Router } from "express";
import type { SessionStore } from "../services/sessionStore";
import type { VerifyCcdOwnershipFn } from "../services/ccdGrpc";

export type CcdChallengeRecord = {
  challenge: string;
  accountAddress: string;
  expiresAt: number;
};

const MIN_CHALLENGE_TTL_MS = 60_000;
const MAX_CHALLENGE_TTL_MS = 90_000;
const DEFAULT_CHALLENGE_TTL_MS = 75_000;

export function clampChallengeTtlMs(ttlMs: number): number {
  return Math.min(MAX_CHALLENGE_TTL_MS, Math.max(MIN_CHALLENGE_TTL_MS, ttlMs));
}

export type CcdOwnershipRouterDeps = {
  sessionStore: SessionStore;
  verifyCcdOwnership: VerifyCcdOwnershipFn;
  challengeTtlMs?: number;
  now?: () => number;
  challenges?: Map<string, CcdChallengeRecord>;
};

function challengeKey(sessionId: string, accountAddress: string): string {
  return `${sessionId}\0${accountAddress}`;
}

function buildChallenge(
  sessionId: string,
  accountAddress: string,
  expiresAt: number,
): string {
  const nonce = randomBytes(16).toString("hex");
  return [
    "Grotinz CCD ownership",
    `session:${sessionId}`,
    `account:${accountAddress}`,
    `expires:${expiresAt}`,
    `nonce:${nonce}`,
  ].join("\n");
}

export function createCcdOwnershipRouter(deps: CcdOwnershipRouterDeps): Router {
  const router = Router();
  const challengeTtlMs = clampChallengeTtlMs(
    deps.challengeTtlMs ?? DEFAULT_CHALLENGE_TTL_MS,
  );
  const now = deps.now ?? (() => Date.now());
  const challenges = deps.challenges ?? new Map<string, CcdChallengeRecord>();

  router.post("/v1/ccd/challenge", (req, res) => {
    const { sessionId, accountAddress } = req.body ?? {};

    if (typeof sessionId !== "string" || sessionId.length === 0) {
      res.status(400).json({ error: "sessionId is required" });
      return;
    }
    if (typeof accountAddress !== "string" || accountAddress.length === 0) {
      res.status(400).json({ error: "accountAddress is required" });
      return;
    }

    if (deps.sessionStore.get(sessionId) === undefined) {
      res.status(403).json({ error: "Unknown or expired session" });
      return;
    }

    const expiresAt = now() + challengeTtlMs;
    const challenge = buildChallenge(sessionId, accountAddress, expiresAt);
    challenges.set(challengeKey(sessionId, accountAddress), {
      challenge,
      accountAddress,
      expiresAt,
    });

    res.status(200).json({ challenge, expiresAt });
  });

  router.post("/v1/ccd/verify-ownership", async (req, res) => {
    const { sessionId, accountAddress, signature } = req.body ?? {};

    if (typeof sessionId !== "string" || sessionId.length === 0) {
      res.status(400).json({ error: "sessionId is required" });
      return;
    }
    if (typeof accountAddress !== "string" || accountAddress.length === 0) {
      res.status(400).json({ error: "accountAddress is required" });
      return;
    }
    if (signature === undefined || signature === null) {
      res.status(400).json({ error: "signature is required" });
      return;
    }

    if (deps.sessionStore.get(sessionId) === undefined) {
      res.status(403).json({ error: "Unknown or expired session" });
      return;
    }

    const record = challenges.get(challengeKey(sessionId, accountAddress));
    if (!record) {
      res.status(400).json({ error: "No pending challenge for this session and account" });
      return;
    }

    if (now() > record.expiresAt) {
      challenges.delete(challengeKey(sessionId, accountAddress));
      res.status(410).json({ error: "Challenge expired" });
      return;
    }

    try {
      const valid = await deps.verifyCcdOwnership(
        accountAddress,
        record.challenge,
        signature,
      );

      if (!valid) {
        res.status(422).json({ error: "Concordium ownership verification failed" });
        return;
      }

      deps.sessionStore.markCcdVerified(sessionId, accountAddress);
      challenges.delete(challengeKey(sessionId, accountAddress));
      res.status(200).json({ verified: true });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Concordium verification failed";
      res.status(502).json({ error: message });
    }
  });

  return router;
}