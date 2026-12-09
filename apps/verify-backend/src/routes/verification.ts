import { Router } from "express";
import { buildRequestedClaims } from "../services/claims";
import type { SessionStore } from "../services/sessionStore";

export type CreateVerificationRequestFn = (
  body: Record<string, unknown>,
) => Promise<Record<string, unknown>>;

export type VerifyPresentationFn = (
  body: Record<string, unknown>,
) => Promise<Record<string, unknown>>;

export type VerificationRouterDeps = {
  sessionStore: SessionStore;
  createVerificationRequest: CreateVerificationRequestFn;
  verifyPresentation: VerifyPresentationFn;
  requiredAge: number;
  blockedCountries: string[];
  concordiumNetwork: "testnet" | "mainnet";
};

export function isVpValid(result: Record<string, unknown>): boolean {
  if (result.valid === true || result.verified === true) {
    return true;
  }
  // Concordium CVS 0.1.0: `{ result: "verified" | "failed", verificationAuditRecord? }`
  if (typeof result.result === "string") {
    const normalized = result.result.toLowerCase();
    if (normalized === "verified" || normalized === "ok" || normalized === "valid") {
      return true;
    }
    if (normalized === "failed" || normalized === "invalid") {
      return false;
    }
  }
  const status = result.status;
  return (
    typeof status === "string" &&
    ["valid", "verified", "ok"].includes(status.toLowerCase())
  );
}

export function createVerificationRouter(deps: VerificationRouterDeps): Router {
  const router = Router();

  router.post("/v1/verification/create", async (req, res) => {
    const { connectionId, resourceId, contextString } = req.body ?? {};

    if (
      typeof connectionId !== "string" ||
      typeof resourceId !== "string" ||
      typeof contextString !== "string"
    ) {
      res.status(400).json({
        error: "connectionId, resourceId, and contextString are required strings",
      });
      return;
    }

    const sessionId = deps.sessionStore.create();
    const requestedClaims = buildRequestedClaims({
      requiredAge: deps.requiredAge,
      blockedCountries: deps.blockedCountries,
      concordiumNetwork: deps.concordiumNetwork,
    });

    try {
      // CVS expects `requestedClaims` as an array of claim sets (not a single object).
      const verifierBody = await deps.createVerificationRequest({
        connectionId,
        resourceId,
        contextString,
        public_info: { merchant: "Grotinz" },
        requestedClaims: [requestedClaims],
      });

      // CVS 0.1.0 returns the VPR itself (`type`, `context`, `subjectClaims`,
      // `transactionRef`) — not `{ auditRecordId, verificationRequest }`.
      // Normalize so the app always gets a stable shape.
      const nestedRequest =
        verifierBody.verificationRequest &&
        typeof verifierBody.verificationRequest === "object"
          ? (verifierBody.verificationRequest as Record<string, unknown>)
          : verifierBody;
      const auditRecordId =
        verifierBody.auditRecordId ??
        verifierBody.transactionRef ??
        verifierBody.id;
      if (auditRecordId === undefined || auditRecordId === null) {
        throw new Error(
          "Verifier create response missing auditRecordId/transactionRef",
        );
      }

      res.status(200).json({
        sessionId,
        auditRecordId: String(auditRecordId),
        verificationRequest: nestedRequest,
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : "Verifier create failed";
      res.status(502).json({ error: message });
    }
  });

  router.post("/v1/verification/verify", async (req, res) => {
    const { sessionId, auditRecordId, presentation, verificationRequest } =
      req.body ?? {};

    if (typeof sessionId !== "string" || sessionId.length === 0) {
      res.status(400).json({ error: "sessionId is required" });
      return;
    }

    if (deps.sessionStore.get(sessionId) === undefined) {
      res.status(403).json({ error: "Unknown or expired session" });
      return;
    }

    if (
      auditRecordId === undefined ||
      presentation === undefined ||
      verificationRequest === undefined
    ) {
      res.status(400).json({
        error: "auditRecordId, presentation, and verificationRequest are required",
      });
      return;
    }

    try {
      // Wallet / web-ui may wrap the VP in `{ verifiablePresentationJson: ... }`.
      const rawPresentation =
        presentation && typeof presentation === "object"
          ? (presentation as Record<string, unknown>)
          : null;
      const unwrappedPresentation =
        rawPresentation?.verifiablePresentationJson ?? presentation;

      const result = await deps.verifyPresentation({
        auditRecordId,
        presentation: unwrappedPresentation,
        verificationRequest,
      });

      if (!isVpValid(result)) {
        res.status(422).json({ error: "Verifiable presentation not valid", ...result });
        return;
      }

      deps.sessionStore.markVpVerified(sessionId);
      res.status(200).json(result);
    } catch (err) {
      if (
        err instanceof Error &&
        err.message.startsWith("Unknown or expired session")
      ) {
        res.status(403).json({ error: err.message });
        return;
      }
      const message = err instanceof Error ? err.message : "Verifier verify failed";
      res.status(502).json({ error: message });
    }
  });

  return router;
}