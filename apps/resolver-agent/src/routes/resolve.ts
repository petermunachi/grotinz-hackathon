import { Router } from "express";
import { BadgeCheckError } from "../services/badgeCheck";
import { SourceFetchError } from "../services/fetchSource";
import { GeminiJudgeError } from "../services/geminiJudge";
import { SourceParseError } from "../services/parseSource";
import { resolveMarket, ResolveWriteError, type ResolveDeps } from "../services/resolve";
import type { ReceiptStore } from "../services/receiptStore";

function statusFor(err: unknown): number {
  if (err instanceof BadgeCheckError) return 403;
  if (err instanceof SourceFetchError || err instanceof SourceParseError) return 422;
  if (err instanceof GeminiJudgeError || err instanceof ResolveWriteError) return 502;
  return 500;
}

export function createResolveRouter(deps: ResolveDeps & { receiptStore: ReceiptStore }): Router {
  const router = Router();

  router.post("/v1/resolve", async (req, res) => {
    const vmId = req.body?.vmId;
    if (typeof vmId !== "string" && typeof vmId !== "number") {
      res.status(400).json({ error: "vmId is required" });
      return;
    }
    try {
      const receipt = await resolveMarket(String(vmId), deps);
      res.json(receipt);
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      res.status(statusFor(err)).json({ error: message });
    }
  });

  router.get("/v1/receipts/:vmId", (req, res) => {
    const receipt = deps.receiptStore.get(req.params.vmId);
    if (!receipt) {
      res.status(404).json({ error: "receipt not found" });
      return;
    }
    res.json(receipt);
  });

  return router;
}
