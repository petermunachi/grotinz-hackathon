import { Router } from "express";
import type { AppDeps } from "../app";

export function createHealthRouter(deps: AppDeps): Router {
  const router = Router();

  router.get("/health", async (_req, res) => {
    try {
      const verifier = await deps.fetchVerifierHealth();
      res.status(200).json({ status: "ok", verifier });
    } catch {
      res.status(503).json({
        status: "degraded",
        verifier: { status: "unreachable" },
      });
    }
  });

  return router;
}