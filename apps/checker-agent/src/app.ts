import cors from "cors";
import express from "express";
import { createHealthRouter } from "./routes/health";
import { createReviewRouter } from "./routes/review";
import type { ReviewDeps } from "./services/review";

export type AppDeps = {
  corsOrigin?: string;
  reviewDeps?: ReviewDeps;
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
  if (deps.reviewDeps) {
    app.use(createReviewRouter(deps.reviewDeps));
  }
  return app;
}
