import { useEffect, useRef, useState } from "react";
import { toast } from "react-toastify";
import { Trans, useLingui } from "@lingui/react/macro";
import { BigNumber as BigDecimal } from "bignumber.js";
import networkConfig from "config/networkConfig";
import { useEthersProvider } from "connectors/ethers";
import { BigNumber as BigInteger, Signer } from "ethers";
import { ConsolationGrantStatus } from "hooks/useConsolationGrant";
import usePersistTxToast from "hooks/usePersistTxToast";
import { useWagmiParams } from "hooks/useWagmiParams";
import Link from "next/link";
import { isCountryBlocked, showError } from "utils/helpers";
import { formatNaviAmount, formatNaviDisplayAmount } from "utils/naviFormat";
import notify from "utils/notify";
import { LogType } from "utils/types.type";
import { useWaitForTransactionReceipt } from "wagmi";
import { claimConsolation, openConsolationGrant, previewClaimConsolation } from "web3Api/naviContract";

import ConfirmButton from "../shared/ConfirmButton";

import ConsolationGrantProgress from "./ConsolationGrantProgress";

type TxStage = "open" | "claim" | null;

type Props = {
  status: ConsolationGrantStatus;
};

const ConsolationClaimCard = ({ status }: Props) => {
  const { t } = useLingui();
  const wagmiParams = useWagmiParams();
  const { persistTxToast } = usePersistTxToast();
  const provider = useEthersProvider();

  const [txHash, setTxHash] = useState<string | null>(null);
  const [txStage, setTxStage] = useState<TxStage>(null);
  const [previewAmount, setPreviewAmount] = useState<bigint | null>(null);
  const [consolationPending, setConsolationPending] = useState(false);

  const txToastId = useRef<any>();
  const continueFlowRef = useRef<() => Promise<void>>();
  const refetchRef = useRef(status.refetch);
  const txStageRef = useRef(txStage);
  const finalizedTxRef = useRef<string | null>(null);

  refetchRef.current = status.refetch;
  txStageRef.current = txStage;

  const {
    isLoading: isTxLoading,
    isSuccess: isTxSuccess,
    isError: isTxError,
    data: txReceipt,
  } = useWaitForTransactionReceipt({
    chainId: networkConfig.networkId,
    hash: txHash as `0x${string}` | undefined,
    query: {
      enabled: Boolean(txHash),
    },
  });

  const openGrants = async (signer: Signer) => {
    if (!status.vmId || status.tokenIds.length === 0) return;

    const isBlocked = await isCountryBlocked();
    if (isBlocked) {
      toast.error(t`You appear to be located in a restricted jurisdiction.`);
      return;
    }

    setConsolationPending(true);

    const unopenedTokenIds = status.tokenIds.filter(
      (tokenId) => !status.grants.some((grant) => grant.tokenId === tokenId)
    );

    if (unopenedTokenIds.length === 0) {
      await continueClaimFlow(signer);
      return;
    }

    const hash = await openConsolationGrant(
      signer,
      status.vmId,
      unopenedTokenIds.map((tokenId) => BigInteger.from(tokenId)),
      wagmiParams
    );

    if (hash) {
      setTxStage("open");
      setTxHash(hash);
    } else {
      setConsolationPending(false);
      toast.error(t`Transaction was cancelled or failed.`);
    }
  };

  const continueClaimFlow = async (signer: Signer) => {
    if (!status.vmId) return;

    const claimableTokenIds: string[] = [];
    let totalClaimable = 0n;

    for (const tokenId of status.tokenIds) {
      const grant = status.grants.find((entry) => entry.tokenId === tokenId);
      if (grant && new BigDecimal(grant.claimed).gte(grant.total)) continue;

      const preview = await previewClaimConsolation(status.vmId, tokenId, signer);
      const amount = BigInt(preview.toString());
      if (amount > 0n) {
        claimableTokenIds.push(tokenId);
        totalClaimable += amount;
      }
    }

    setPreviewAmount(totalClaimable);

    if (totalClaimable === 0n || claimableTokenIds.length === 0) {
      setConsolationPending(false);
      await status.refetch();
      return;
    }

    const hash = await claimConsolation(
      signer,
      status.vmId,
      claimableTokenIds.map((tokenId) => BigInteger.from(tokenId)),
      wagmiParams
    );

    if (hash) {
      setTxStage("claim");
      setTxHash(hash);
      persistTxToast(t`NAVI consolation claim waiting to be mined at`, hash);
    } else {
      setConsolationPending(false);
      toast.error(t`Transaction was cancelled or failed.`);
    }
  };

  const claimVestedNavi = async (signer: Signer) => {
    try {
      setConsolationPending(true);
      const claimable = await status.previewClaimableAmount(signer);
      setPreviewAmount(claimable);

      if (claimable === 0n) {
        setConsolationPending(false);
        toast.info(t`No vested NAVIT is claimable yet.`);
        return;
      }

      await continueClaimFlow(signer);
    } catch (error: any) {
      setConsolationPending(false);
      const { shortMessage, longMessage } = showError(error);
      toast.error(shortMessage);
      notify(`Consolation claim failed with: ${longMessage.toString()}`, LogType.ERROR);
    }
  };

  continueFlowRef.current = async () => {
    await refetchRef.current();
    setConsolationPending(false);
  };

  const pollRefetchAfterSuccess = async (stage: TxStage) => {
    for (let attempt = 0; attempt < 5; attempt += 1) {
      await refetchRef.current();
      if (attempt < 4) {
        await new Promise((resolve) => setTimeout(resolve, 2000));
      }
    }

    if (stage === "open") {
      await continueFlowRef.current?.();
    } else if (stage === "claim") {
      setConsolationPending(false);
      setPreviewAmount(null);
    }
  };

  useEffect(() => {
    if (!txHash) {
      finalizedTxRef.current = null;
      if (txToastId.current && toast.isActive(txToastId.current)) {
        toast.dismiss(txToastId.current);
      }
      return;
    }

    if (finalizedTxRef.current === txHash) return;

    if (!toast.isActive(txToastId.current)) {
      txToastId.current = toast.loading(t`Awaiting transaction confirmation...`);
    }

    if (isTxLoading) return;

    const finalizeSuccess = () => {
      if (finalizedTxRef.current === txHash) return;
      finalizedTxRef.current = txHash;

      if (txToastId.current) {
        toast.dismiss(txToastId.current);
      }
      toast.success(t`Transaction successful.`, { autoClose: 3000 });

      const stage = txStageRef.current;
      setTxHash(null);
      setTxStage(null);

      void pollRefetchAfterSuccess(stage);
    };

    const finalizeFailure = () => {
      if (finalizedTxRef.current === txHash) return;
      finalizedTxRef.current = txHash;

      if (txToastId.current) {
        toast.dismiss(txToastId.current);
      }
      toast.error(t`Transaction failed.`);
      setTxHash(null);
      setTxStage(null);
      setConsolationPending(false);
    };

    if (isTxSuccess) {
      if (txReceipt?.status === "reverted") {
        finalizeFailure();
        return;
      }
      finalizeSuccess();
      return;
    }

    if (!isTxError) return;

    void (async () => {
      try {
        const receipt = provider ? await provider.getTransactionReceipt(txHash) : null;
        if (receipt?.status === 1) {
          finalizeSuccess();
          return;
        }
      } catch {
        // fall through to failure toast
      }
      finalizeFailure();
    })();
  }, [isTxError, isTxLoading, isTxSuccess, provider, t, txHash, txReceipt]);

  if (status.loading) {
    return (
      <section className="mt-8 space-y-3 rounded-lg border border-stateSoft/15 bg-white p-4">
        <p className="text-sm text-textMuted">
          <Trans>Loading NAVI consolation…</Trans>
        </p>
      </section>
    );
  }

  if (!status.claimsEnabled) {
    return (
      <section className="mt-8 space-y-3 rounded-lg border border-stateSoft/15 bg-white p-4">
        <h2 className="text-sm font-semibold text-textSubtle uppercase tracking-wider">
          <Trans>NAVI consolation</Trans>
        </h2>
        <p className="text-sm text-textMuted">
          <Trans>Consolation claims are not enabled on this deployment.</Trans>
        </p>
      </section>
    );
  }

  if (status.pendingWeekSettlement) {
    return (
      <section className="mt-8 space-y-3 rounded-lg border border-stateSoft/15 bg-white p-4">
        <h2 className="text-sm font-semibold text-textSubtle uppercase tracking-wider">
          <Trans>NAVI consolation</Trans>
        </h2>
        <p className="text-sm text-textDefault">
          <Trans>Pending week settlement — consolation pool allocation is not available yet.</Trans>
        </p>
        <p className="text-sm text-textMuted">
          <Trans>
            Week settlement is pending. An operator can advance the emission week on the{" "}
            <Link href="/admin-navi-ops" className="text-coolBlue hover:underline">
              NAVI ops page
            </Link>
            .
          </Trans>
        </p>
        <p className="text-xs text-textMuted">
          <Trans>NAVIT is the test token on this deployment.</Trans>
        </p>
      </section>
    );
  }

  if (status.fullyClaimed) {
    return (
      <section className="mt-8 space-y-3 rounded-lg border border-stateSoft/15 bg-white p-4">
        <h2 className="text-sm font-semibold text-textSubtle uppercase tracking-wider">
          <Trans>NAVI consolation</Trans>
        </h2>
        <p className="text-sm text-textDefault">
          <Trans>All NAVI consolation has been claimed.</Trans>
        </p>
        <ConsolationGrantProgress status={status} />
      </section>
    );
  }

  const previewLabel =
    previewAmount !== null && previewAmount > 0n
      ? formatNaviAmount(previewAmount)
      : null;

  const totalGrantLabel =
    status.totalGrantAmount !== null && status.totalGrantAmount > 0n
      ? formatNaviDisplayAmount(status.totalGrantAmount)
      : null;

  const claimableNowLabel =
    status.claimableNowAmount !== null && status.claimableNowAmount > 0n
      ? formatNaviDisplayAmount(status.claimableNowAmount)
      : null;

  const showAmountSummary = status.amountsLoading || totalGrantLabel !== null;

  return (
    <section className="mt-8 space-y-4 rounded-lg border border-stateSoft/15 bg-white p-4">
      <h2 className="text-sm font-semibold text-textSubtle uppercase tracking-wider">
        <Trans>NAVI consolation</Trans>
      </h2>

      {showAmountSummary && (
        <div className="rounded-md border border-gray-200 bg-gray-50 p-3">
          {status.amountsLoading ? (
            <p className="text-sm text-textMuted">
              <Trans>Calculating your consolation amount…</Trans>
            </p>
          ) : totalGrantLabel ? (
            <div className="space-y-1">
              <p className="text-2xl font-semibold text-gray-900">
                <Trans>{totalGrantLabel} NAVIT</Trans>
              </p>
              <p className="text-sm text-textMuted">
                {!status.allGrantsOpened ? (
                  <Trans>Total NAVIT you can earn from your losing position.</Trans>
                ) : claimableNowLabel ? (
                  <Trans>{claimableNowLabel} NAVIT claimable now; the rest vests over time.</Trans>
                ) : (
                  <Trans>Total grant opened — NAVIT vests after the cliff period.</Trans>
                )}
              </p>
            </div>
          ) : null}
        </div>
      )}

      {!status.allGrantsOpened ? (
        <div className="space-y-3">
          <p className="text-sm text-textDefault">
            <Trans>Open a consolation grant to receive vested NAVIT for your losing position.</Trans>
          </p>
          <ConfirmButton onClicking={openGrants} hasContainer loading={consolationPending}>
            {totalGrantLabel ? (
              <Trans>Open consolation grant ({totalGrantLabel} NAVIT)</Trans>
            ) : (
              <Trans>Open consolation grant</Trans>
            )}
          </ConfirmButton>
        </div>
      ) : (
        <div className="space-y-4">
          <ConsolationGrantProgress status={status} />
          <ConfirmButton onClicking={claimVestedNavi} hasContainer loading={consolationPending}>
            {previewLabel ? (
              <Trans>Claim {previewLabel} NAVIT</Trans>
            ) : (
              <Trans>Claim vested NAVIT</Trans>
            )}
          </ConfirmButton>
        </div>
      )}

      <p className="text-xs text-textMuted">
        <Trans>NAVIT is the test token on this deployment.</Trans>
      </p>
    </section>
  );
};

export default ConsolationClaimCard;
