import cors from "cors";
import express from "express";
import { createChallengeEvidenceRouter } from "./routes/challengeEvidence";
import { createHealthRouter } from "./routes/health";
import { createResolveRouter } from "./routes/resolve";
import type { ChallengeEvidenceDeps } from "./services/challengeEvidence";
import type { ResolveDeps } from "./services/resolve";
import type { ReceiptStore } from "./services/receiptStore";

export type AppDeps = {
  corsOrigin?: string;
  resolveDeps?: ResolveDeps;
  receiptStore?: ReceiptStore;
  challengeEvidenceDeps?: ChallengeEvidenceDeps;
};

export function createApp(deps: AppDeps = {}): express.Application {
  const app = express();
  app.use(
    cors({
      origin: deps.corsOrigin ?? true,
    }),
  );
  app.use(express.json());
  app.use(createHealthRouter());

  if (deps.resolveDeps && deps.receiptStore) {
    app.use(
      createResolveRouter({
        ...deps.resolveDeps,
        receiptStore: deps.receiptStore,
      }),
    );
  }

  if (deps.challengeEvidenceDeps) {
    app.use(createChallengeEvidenceRouter(deps.challengeEvidenceDeps));
  }

  return app;
}
