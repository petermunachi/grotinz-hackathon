import { Router } from "express";
import {
  anchorChallengeEvidence,
  ChallengeAnchorError,
  ChallengeEvidenceConflictError,
  type ChallengeEvidenceDeps,
} from "../services/challengeEvidence";
import { SourceFetchError } from "../services/fetchSource";

function statusFor(err: unknown): number {
  if (err instanceof ChallengeEvidenceConflictError) return 409;
  if (err instanceof SourceFetchError) return 422;
  if (err instanceof ChallengeAnchorError) return 502;
  return 500;
}

export function createChallengeEvidenceRouter(deps: ChallengeEvidenceDeps): Router {
  const router = Router();

  router.post("/v1/challenge-evidence", async (req, res) => {
    const body = req.body ?? {};
    const vmId = body.vmId;
    const challenger = body.challenger;
    const proposedOutcomeIndex = body.proposedOutcomeIndex;
    const evidenceText = typeof body.evidenceText === "string" ? body.evidenceText.trim() : "";
    const evidenceUrl = typeof body.evidenceUrl === "string" ? body.evidenceUrl.trim() : "";

    if ((typeof vmId !== "string" && typeof vmId !== "number") || (typeof vmId === "string" && !vmId.trim())) {
      res.status(400).json({ error: "vmId is required" });
      return;
    }
    if (typeof challenger !== "string" || !challenger.trim()) {
      res.status(400).json({ error: "challenger is required" });
      return;
    }
    if (
      typeof proposedOutcomeIndex !== "number" ||
      !Number.isInteger(proposedOutcomeIndex) ||
      proposedOutcomeIndex < 0
    ) {
      res.status(400).json({ error: "proposedOutcomeIndex is required" });
      return;
    }
    if (!evidenceText && !evidenceUrl) {
      res.status(400).json({ error: "evidenceText or evidenceUrl is required" });
      return;
    }

    try {
      const result = await anchorChallengeEvidence(
        {
          vmId: String(vmId).trim(),
          challenger: challenger.trim(),
          proposedOutcomeIndex,
          evidenceText: evidenceText || undefined,
          evidenceUrl: evidenceUrl || undefined,
        },
        deps,
      );
      res.json(result);
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      res.status(statusFor(err)).json({ error: message });
    }
  });

  router.get("/v1/challenge-evidence/:vmId", (req, res) => {
    const receipt = deps.challengeEvidenceStore.get(req.params.vmId);
    if (!receipt) {
      res.status(404).json({ error: "challenge evidence not found" });
      return;
    }
    res.json(receipt);
  });

  return router;
}
