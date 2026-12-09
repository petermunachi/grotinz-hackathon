import { Router } from "express";
import { BadgeCheckError } from "../services/badgeCheck";
import { GeminiJudgeError } from "../services/geminiJudge";
import { MarketStateError } from "../services/markets";
import { ChallengeEvidenceError } from "../services/resolverClient";
import { reviewChallenge, type ReviewDeps } from "../services/review";
import { VoteWriteError } from "../services/vote";

function statusFor(err: unknown): number {
  if (err instanceof BadgeCheckError) return 403;
  if (err instanceof MarketStateError || err instanceof ChallengeEvidenceError) return 422;
  if (err instanceof GeminiJudgeError || err instanceof VoteWriteError) return 502;
  return 500;
}

export function createReviewRouter(deps: ReviewDeps): Router {
  const router = Router();

  router.post("/v1/review", async (req, res) => {
    const vmId = req.body?.vmId;
    const vmIdText = typeof vmId === "number" && Number.isFinite(vmId) ? String(vmId) : vmId;
    if (typeof vmIdText !== "string" || !vmIdText.trim()) {
      res.status(400).json({ error: "vmId is required" });
      return;
    }
    try {
      const result = await reviewChallenge(vmIdText.trim(), deps);
      res.json(result);
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      res.status(statusFor(err)).json({ error: message });
    }
  });

  return router;
}
