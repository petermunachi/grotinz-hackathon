import { useCallback, useEffect, useRef, useState } from "react";
import { useAccount, useChainId } from "wagmi";

import ConcordiumVerifyGate from "components/eligibility/ConcordiumVerifyGateDynamic";
import { isWalletEligibilityRegistered } from "lib/eligibility/fetchEligibilityStatus";
import {
  clearCachedPass,
  getCachedPass,
  setCachedPass,
} from "lib/eligibility/passCache";
import { emptyEligibilityBundle } from "lib/eligibility/registeredPass";
import type { EligibilityPass, EligibilityPassBundle } from "lib/eligibility/types";

type PendingPass = {
  resolve: (bundle: EligibilityPassBundle) => void;
  reject: (error: Error) => void;
};

export function useEligibilityPass() {
  const { address, isConnected } = useAccount();
  const chainId = useChainId();

  const [pass, setPass] = useState<EligibilityPass | null>(null);
  const [signature, setSignature] = useState<`0x${string}` | null>(null);
  const [verifyOpen, setVerifyOpen] = useState(false);

  const pendingRef = useRef<PendingPass | null>(null);

  useEffect(() => {
    if (!address) {
      setPass(null);
      setSignature(null);
      return;
    }
    const cached = getCachedPass(address);
    if (cached) {
      setPass(cached.pass);
      setSignature(cached.signature);
    }
  }, [address]);

  const clear = useCallback(() => {
    if (address) {
      clearCachedPass(address);
    }
    setPass(null);
    setSignature(null);
  }, [address]);

  const cancelVerify = useCallback(() => {
    setVerifyOpen(false);
    const pending = pendingRef.current;
    pendingRef.current = null;
    pending?.reject(new Error("Eligibility verification cancelled"));
  }, []);

  const handleVerifyError = useCallback((error: Error) => {
    setVerifyOpen(false);
    const pending = pendingRef.current;
    pendingRef.current = null;
    pending?.reject(error);
  }, []);

  const handleVerifySuccess = useCallback(
    (bundle: EligibilityPassBundle) => {
      if (!address) {
        return;
      }
      setCachedPass(address, bundle);
      setPass(bundle.pass);
      setSignature(bundle.signature);
      setVerifyOpen(false);
      const pending = pendingRef.current;
      pendingRef.current = null;
      pending?.resolve(bundle);
    },
    [address],
  );

  const ensurePass = useCallback(async (): Promise<EligibilityPassBundle> => {
    if (!isConnected || !address) {
      throw new Error("Connect your Ethereum wallet first");
    }

    // Prefer subgraph registration (durable) over in-memory EIP-712 cache.
    if (await isWalletEligibilityRegistered(address)) {
      const bundle = emptyEligibilityBundle(address);
      setPass(bundle.pass);
      setSignature(bundle.signature);
      return bundle;
    }

    const cached = getCachedPass(address);
    if (cached) {
      setPass(cached.pass);
      setSignature(cached.signature);
      return cached;
    }

    if (pendingRef.current) {
      throw new Error("Verification already in progress");
    }

    return new Promise<EligibilityPassBundle>((resolve, reject) => {
      pendingRef.current = { resolve, reject };
      setVerifyOpen(true);
    });
  }, [address, isConnected]);

  const verifyGate =
    address && verifyOpen ? (
      <ConcordiumVerifyGate
        open={verifyOpen}
        ethAddress={address}
        chainId={chainId}
        onClose={cancelVerify}
        onSuccess={handleVerifySuccess}
        onError={handleVerifyError}
      />
    ) : null;

  return {
    pass,
    signature,
    ensurePass,
    clear,
    verifyOpen,
    verifyGate,
  };
}
