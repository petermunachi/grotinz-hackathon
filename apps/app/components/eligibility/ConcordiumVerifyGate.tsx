"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  ConcordiumVerificationWebUI,
  type SessionApprovedEvent,
} from "@concordium/verification-web-ui";
import { useEthersSigner } from "connectors/ethers";
import type { Signer } from "ethers";
import {
  createVerification,
  issuePass,
  verifyPresentation,
} from "lib/eligibility/api";
import { parseConcordiumAccountAddress } from "lib/eligibility/ccdAccount";
import {
  getAppUrl,
  getConcordiumNetwork,
  getWalletConnectProjectId,
} from "lib/eligibility/config";
import { buildAndSignSiwe } from "lib/eligibility/siwe";
import type { EligibilityPassBundle } from "lib/eligibility/types";
import { ELIGIBILITY_CONTEXT_STRING } from "lib/eligibility/types";
import {
  type ConcordiumSdkEventDetail,
  subscribeConcordiumSdkEvents,
} from "lib/eligibility/verificationEvents";
import { clearConcordiumWalletConnectStorage } from "lib/eligibility/wcStorage";

import "@concordium/verification-web-ui/dist/verification-web-ui.css";

type FlowState =
  | "idle"
  | "connecting"
  | "awaiting_presentation"
  | "siwe"
  | "done"
  | "error";

export type ConcordiumVerifyGateProps = {
  open: boolean;
  ethAddress: string;
  chainId: number;
  onClose: () => void;
  onSuccess: (bundle: EligibilityPassBundle) => void;
  onError?: (error: Error) => void;
};

export default function ConcordiumVerifyGate({
  open,
  ethAddress,
  chainId,
  onClose,
  onSuccess,
  onError,
}: ConcordiumVerifyGateProps) {
  const signer = useEthersSigner({ chainId });
  const sdkRef = useRef<ConcordiumVerificationWebUI | null>(null);
  const sessionRef = useRef<{ topic: string; accounts: string[] } | null>(
    null,
  );
  const sessionIdRef = useRef<string | null>(null);
  const createPayloadRef = useRef<{
    auditRecordId: string;
    verificationRequest: Record<string, unknown>;
  } | null>(null);

  const [flowState, setFlowState] = useState<FlowState>("idle");
  const [statusMessage, setStatusMessage] = useState<string>("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const flowStateRef = useRef<FlowState>("idle");
  const startingRef = useRef(false);
  flowStateRef.current = flowState;

  const reportError = useCallback(
    (error: unknown) => {
      const err =
        error instanceof Error ? error : new Error("Verification failed");
      setFlowState("error");
      setErrorMessage(err.message);
      onError?.(err);
    },
    [onError],
  );

  const completePass = useCallback(
    async (sessionId: string, ethersSigner: Signer) => {
      setFlowState("siwe");
      setStatusMessage("Sign with your Ethereum wallet to receive your pass…");
      const { siweMessage, siweSignature } = await buildAndSignSiwe({
        signer: ethersSigner,
        address: ethAddress,
        chainId,
      });
      const issued = await issuePass({ sessionId, siweMessage, siweSignature });
      const bundle: EligibilityPassBundle = {
        pass: issued.pass,
        signature: issued.signature,
      };
      setFlowState("done");
      setStatusMessage("Eligibility verified.");
      await sdkRef.current?.showSuccessState?.();
      onSuccess(bundle);
    },
    [chainId, ethAddress, onSuccess],
  );

  const onPresentationReceived = useCallback(
    async (detail: ConcordiumSdkEventDetail) => {
      const sessionId = sessionIdRef.current;
      const payload = createPayloadRef.current;
      if (!sessionId || !payload) {
        return;
      }

      try {
        setStatusMessage("Verifying presentation…");
        await verifyPresentation({
          sessionId,
          auditRecordId: payload.auditRecordId,
          presentation: detail.data,
          verificationRequest: payload.verificationRequest,
        });

        // Pure EVM path: Concordium ID VP + MetaMask SIWE (no CCD ownership).
        if (!signer) {
          throw new Error("Connect an Ethereum wallet for SIWE");
        }
        await completePass(sessionId, signer);
      } catch (err) {
        await sdkRef.current?.showErrorState?.();
        reportError(err);
      }
    },
    [completePass, reportError, signer],
  );

  const onSessionApproved = useCallback(
    async (detail: ConcordiumSdkEventDetail) => {
      const data = detail.data as {
        topic?: string;
        accounts?: string[];
      };
      const topic = data?.topic;
      const accounts = data?.accounts ?? [];
      if (!topic) {
        reportError(new Error("WalletConnect session missing topic"));
        return;
      }

      sessionRef.current = { topic, accounts };
      sdkRef.current?.setCurrentSession?.(detail.data as SessionApprovedEvent);

      try {
        setFlowState("awaiting_presentation");
        setStatusMessage("Requesting age verification…");

        const resourceId =
          parseConcordiumAccountAddress(accounts) ?? topic;
        const created = await createVerification({
          connectionId: topic,
          resourceId,
          contextString: ELIGIBILITY_CONTEXT_STRING,
        });

        const verificationRequest =
          created.verificationRequest ??
          (created as unknown as Record<string, unknown>);
        const auditRecordId = String(
          created.auditRecordId ??
            (created as { transactionRef?: string }).transactionRef ??
            "",
        );
        if (!auditRecordId || !verificationRequest) {
          throw new Error(
            "Verifier create response missing auditRecordId or verificationRequest",
          );
        }

        sessionIdRef.current = created.sessionId;
        createPayloadRef.current = {
          auditRecordId,
          verificationRequest,
        };

        setStatusMessage("Approve the age proof in Concordium ID…");
        await sdkRef.current?.sendPresentationRequest(
          verificationRequest as Parameters<
            ConcordiumVerificationWebUI["sendPresentationRequest"]
          >[0],
          topic,
        );
      } catch (err) {
        await sdkRef.current?.showErrorState?.();
        reportError(err);
      }
    },
    [reportError],
  );

  useEffect(() => {
    if (!open) {
      return () => undefined;
    }

    return subscribeConcordiumSdkEvents((detail) => {
      if (detail.type === "session_approved") {
        void onSessionApproved(detail);
      } else if (detail.type === "presentation_received") {
        void onPresentationReceived(detail);
      } else if (detail.type === "error") {
        reportError(
          new Error(
            typeof detail.data === "string"
              ? detail.data
              : "Concordium verification error",
          ),
        );
      }
    });
  }, [open, onPresentationReceived, onSessionApproved, reportError]);

  const startVerification = useCallback(async () => {
    const projectId = getWalletConnectProjectId();
    if (!projectId) {
      reportError(new Error("NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID is not set"));
      return;
    }

    // Prevent re-entrant init: setFlowState("connecting") used to recreate this
    // callback and re-run the open effect, which aborted WalletConnect QR generation.
    if (startingRef.current) {
      return;
    }
    startingRef.current = true;

    try {
      setErrorMessage(null);
      setFlowState("connecting");
      setStatusMessage("Open Concordium ID to verify your credential…");

      // Drop stale Concordium WC keychain before a new pairing. Scanning an old QR
      // against a re-inited SignClient causes "No matching key. proposal" / pending session misses.
      await clearConcordiumWalletConnectStorage();

      sdkRef.current?.closeModal?.();
      const network = getConcordiumNetwork();
      const appUrl = getAppUrl();
      sdkRef.current = new ConcordiumVerificationWebUI({
        network,
        projectId,
        metadata: {
          name: "Grotinz",
          description: "Grotinz eligibility verification",
          url: appUrl,
          icons: [`${appUrl}/favicon.ico`],
        },
        // Avoid auto-refresh replacing the proposal while the phone is approving.
        qrCode: {
          autoRefresh: false,
          expiryDuration: 10 * 60 * 1000,
          showCountdown: true,
        },
      });

      await sdkRef.current.initWalletConnect(
        {
          projectId,
          metadata: {
            name: "Grotinz",
            description: "Grotinz eligibility verification",
            url: appUrl,
            icons: [`${appUrl}/favicon.ico`],
          },
        },
        () => {
          if (flowStateRef.current !== "done") {
            onClose();
          }
        },
      );
    } catch (err) {
      reportError(err);
    } finally {
      startingRef.current = false;
    }
  }, [onClose, reportError]);

  useEffect(() => {
    if (open) {
      void startVerification();
      return () => {
        // Don't tear down mid-init on Strict Mode remount; only reset when closed.
      };
    }

    startingRef.current = false;
    sdkRef.current?.closeModal?.();
    setFlowState("idle");
    setStatusMessage("");
    setErrorMessage(null);
    sessionIdRef.current = null;
    createPayloadRef.current = null;
    sessionRef.current = null;
    return undefined;
  }, [open, startVerification]);

  if (!open) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 z-[10000] flex items-center justify-center bg-black/50 p-4"
      role="dialog"
      aria-label="Eligibility verification"
    >
      <div className="max-w-md rounded-lg bg-white p-6 text-gray-900 shadow-lg dark:bg-gray-900 dark:text-gray-100">
        <h2 className="mb-2 text-lg font-semibold">Verify eligibility</h2>
        <p className="mb-4 text-sm text-gray-600 dark:text-gray-300">
          {errorMessage ?? statusMessage ?? "Starting verification…"}
        </p>
        {flowState === "error" && (
          <div className="flex gap-2">
            <button
              type="button"
              className="rounded bg-blue-600 px-4 py-2 text-sm text-white"
              onClick={() => void startVerification()}
            >
              Retry
            </button>
            <button
              type="button"
              className="rounded border px-4 py-2 text-sm"
              onClick={onClose}
            >
              Cancel
            </button>
          </div>
        )}
        {flowState !== "error" && flowState !== "done" && (
          <button
            type="button"
            className="text-sm text-gray-500 underline"
            onClick={onClose}
          >
            Cancel
          </button>
        )}
      </div>
    </div>
  );
}