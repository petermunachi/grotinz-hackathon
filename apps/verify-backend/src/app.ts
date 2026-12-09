import cors from "cors";
import express from "express";
import { createHealthRouter } from "./routes/health";
import { createPassRouter, type SignEligibilityPassFn, type VerifySiweFn } from "./routes/pass";
import {
  createVerificationRouter,
  type CreateVerificationRequestFn,
  type VerifyPresentationFn,
} from "./routes/verification";
import { createCcdOwnershipRouter } from "./routes/ccdOwnership";
import type { SessionStore } from "./services/sessionStore";
import type { VerifyCcdOwnershipFn } from "./services/ccdGrpc";
import { verifySiwe } from "./services/siwe";
import type { Hex } from "viem";

export type VerifierHealth = { status: string };

export type AppDeps = {
  fetchVerifierHealth: () => Promise<VerifierHealth>;
  sessionStore?: SessionStore;
  signEligibilityPass?: SignEligibilityPassFn;
  verifySiwe?: VerifySiweFn;
  policyIdBytes32?: Hex;
  passTtlSeconds?: number;
  siweDomain?: string;
  siweUri?: string;
  maxRequestsPerWindow?: number;
  rateLimitWindowMs?: number;
  createVerificationRequest?: CreateVerificationRequestFn;
  verifyPresentation?: VerifyPresentationFn;
  requiredAge?: number;
  blockedCountries?: string[];
  concordiumNetwork?: "testnet" | "mainnet";
  verifyCcdOwnership?: VerifyCcdOwnershipFn;
  challengeTtlMs?: number;
};

export function createApp(deps: AppDeps): express.Application {
  const app = express();
  app.use(cors());
  app.use(express.json());
  app.use(createHealthRouter(deps));

  if (
    deps.sessionStore &&
    deps.createVerificationRequest &&
    deps.verifyPresentation &&
    deps.requiredAge !== undefined
  ) {
    app.use(
      createVerificationRouter({
        sessionStore: deps.sessionStore,
        createVerificationRequest: deps.createVerificationRequest,
        verifyPresentation: deps.verifyPresentation,
        requiredAge: deps.requiredAge,
        blockedCountries: deps.blockedCountries ?? [],
        concordiumNetwork: deps.concordiumNetwork ?? "testnet",
      }),
    );
  }

  const hasSiwe =
    deps.verifySiwe !== undefined || deps.siweDomain !== undefined;
  const passTtlReady =
    deps.passTtlSeconds !== undefined && deps.passTtlSeconds !== null;

  if (deps.sessionStore && deps.verifyCcdOwnership) {
    app.use(
      createCcdOwnershipRouter({
        sessionStore: deps.sessionStore,
        verifyCcdOwnership: deps.verifyCcdOwnership,
        challengeTtlMs: deps.challengeTtlMs,
      }),
    );
  }

  if (
    deps.sessionStore &&
    deps.signEligibilityPass &&
    hasSiwe &&
    deps.policyIdBytes32 &&
    passTtlReady
  ) {
    const verifySiweFn: VerifySiweFn =
      deps.verifySiwe ??
      ((message, signature) =>
        verifySiwe(message, signature, {
          domain: deps.siweDomain,
          uri: deps.siweUri,
        }));

    app.use(
      createPassRouter({
        sessionStore: deps.sessionStore,
        signEligibilityPass: deps.signEligibilityPass,
        verifySiwe: verifySiweFn,
        policyIdBytes32: deps.policyIdBytes32,
        passTtlSeconds: deps.passTtlSeconds!,
        maxRequestsPerWindow: deps.maxRequestsPerWindow,
        rateLimitWindowMs: deps.rateLimitWindowMs,
      }),
    );
  }

  return app;
}