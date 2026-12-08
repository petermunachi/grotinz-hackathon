import React, { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "react-toastify";
import { Trans, useLingui } from "@lingui/react/macro";
import networkConfig from "config/networkConfig";
import { useEthersSigner } from "connectors/ethers";
import { useIsOperator } from "hooks/useIsOperator";
import { useNaviEnabled } from "hooks/useNaviEnabled";
import {
  BuybackHistoryEntry,
  useNaviOpsDashboard,
} from "hooks/useNaviOpsDashboard";
import usePersistTxToast from "hooks/usePersistTxToast";
import { useWagmiParams } from "hooks/useWagmiParams";
import { CHAINS } from "utils/chains";
import { showError } from "utils/helpers";
import {
  formatBuybackExecutionReason,
  formatBuybackFailedReason,
  formatBuybackSkipReason,
  formatBuybackUnknownReason,
  formatDurationSeconds,
  formatEmissionSplitPercent,
  formatEmissionSplitPercentFromDecimal,
  formatNaviAmount,
  formatNaviDecimalAmount,
  formatNaviDisplayAmount,
  formatNaviTimestamp,
  formatUsdcAmount,
  subtractNaviDecimalAmounts,
  sumNaviDecimalAmounts,
} from "utils/naviFormat";
import notify from "utils/notify";
import { LogType } from "utils/types.type";
import { useAccount, useTransactionReceipt } from "wagmi";
import {
  advanceWeek,
  BuybackTxOutcome,
  executeBuyback,
} from "web3Api/naviContract";

import NaviProtocolConfigPanel from "components/navi/NaviProtocolConfigPanel";

function formatCountdown(secondsRemaining: number): string {
  if (secondsRemaining <= 0) return "0:00:00";
  if (secondsRemaining >= 86_400) {
    const days = Math.floor(secondsRemaining / 86_400);
    const hours = Math.floor((secondsRemaining % 86_400) / 3600);
    const minutes = Math.floor((secondsRemaining % 3600) / 60);
    return `${days}d ${hours}h ${minutes}m`;
  }
  const hours = Math.floor(secondsRemaining / 3600);
  const minutes = Math.floor((secondsRemaining % 3600) / 60);
  const seconds = secondsRemaining % 60;
  return `${hours}:${minutes.toString().padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`;
}

function CountdownTimer({ targetUnix }: { targetUnix: number }) {
  const [now, setNow] = useState(() => Math.floor(Date.now() / 1000));

  useEffect(() => {
    const interval = setInterval(() => setNow(Math.floor(Date.now() / 1000)), 1000);
    return () => clearInterval(interval);
  }, []);

  const remaining = Math.max(0, targetUnix - now);
  return <span>{formatCountdown(remaining)}</span>;
}

function TxLink({ txHash }: { txHash: string }) {
  const explorerUrl = `${CHAINS[networkConfig.networkId].blockExplorerUrls}/tx/${txHash}`;
  return (
    <a
      href={explorerUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="text-coolBlue hover:underline"
    >
      {txHash.slice(0, 10)}…
    </a>
  );
}

function buybackOutcomeToHistoryEntry(
  txHash: string,
  outcome: BuybackTxOutcome,
  timestamp = String(Math.floor(Date.now() / 1000))
): BuybackHistoryEntry {
  const id = `${txHash}-local`;

  if (outcome.kind === "executed") {
    const usdcIn = formatUsdcAmount(outcome.usdcIn.toString());
    const naviBurned = formatNaviAmount(BigInt(outcome.naviBurned.toString()));
    return {
      kind: "execution",
      id,
      txHash,
      usdcIn,
      naviBurned,
      timestamp,
      reason: formatBuybackExecutionReason(usdcIn, naviBurned),
    };
  }

  if (outcome.kind === "skipped") {
    return {
      kind: "skip",
      id,
      txHash,
      reasonCode: outcome.reasonCode,
      timestamp,
      reason: formatBuybackSkipReason(outcome.reasonCode),
    };
  }

  if (outcome.kind === "reverted") {
    return {
      kind: "failed",
      id,
      txHash,
      timestamp,
      reason: formatBuybackFailedReason(),
    };
  }

  return {
    kind: "failed",
    id,
    txHash,
    timestamp,
    reason: formatBuybackUnknownReason(),
  };
}

function BuybackHistoryRow({ entry }: { entry: BuybackHistoryEntry }) {
  const { t } = useLingui();
  const statusClass =
    entry.kind === "execution"
      ? "text-green-700"
      : entry.kind === "skip"
        ? "text-amber-700"
        : "text-red-700";

  const statusLabel =
    entry.kind === "execution"
      ? t`Successful`
      : entry.kind === "skip"
        ? t`Skipped`
        : t`Failed`;

  const usdcLabel =
    entry.kind === "execution" ? formatNaviDecimalAmount(entry.usdcIn) : "—";
  const navitLabel =
    entry.kind === "execution" ? formatNaviDecimalAmount(entry.naviBurned) : "—";

  return (
    <tr className="border-b border-gray-100">
      <td className={`px-4 py-3 text-sm font-medium ${statusClass}`}>{statusLabel}</td>
      <td className="px-4 py-3 text-sm text-gray-700">{entry.reason}</td>
      <td className="px-4 py-3 text-sm text-gray-700">
        {entry.kind === "execution" ? `${usdcLabel} USDC` : "—"}
      </td>
      <td className="px-4 py-3 text-sm text-gray-700">
        {entry.kind === "execution" ? `${navitLabel} NAVIT` : "—"}
      </td>
      <td className="px-4 py-3 text-sm text-gray-500">{formatNaviTimestamp(entry.timestamp)}</td>
      <td className="px-4 py-3 text-sm">
        <TxLink txHash={entry.txHash} />
      </td>
    </tr>
  );
}

const AdminActionsNaviOps: React.FC<{ className?: string }> = ({ className = "" }) => {
  const { t } = useLingui();
  const naviEnabled = useNaviEnabled();
  const { isOperator, loading: operatorLoading } = useIsOperator();
  const signer = useEthersSigner({ chainId: networkConfig.networkId });
  const wagmiParams = useWagmiParams();
  const { address: connectedAddress } = useAccount();
  const { persistTxToast } = usePersistTxToast();

  const {
    loading,
    emissionWeeks,
    latestWeek,
    buybackHistory,
    advanceEligibility,
    buybackPreflight,
    protocolConfig,
    protocolConfigError,
    isSubgraphLagging,
    subgraphLag,
    refetch,
  } = useNaviOpsDashboard();

  const [advanceTxHash, setAdvanceTxHash] = useState<string | null>(null);
  const [advancePending, setAdvancePending] = useState(false);
  const [buybackPending, setBuybackPending] = useState(false);
  const [localBuybackHistory, setLocalBuybackHistory] = useState<BuybackHistoryEntry[]>([]);

  const mergedBuybackHistory = useMemo(() => {
    const seen = new Set<string>();
    const merged = [...localBuybackHistory, ...buybackHistory]
      .filter((entry) => {
        if (seen.has(entry.txHash)) return false;
        seen.add(entry.txHash);
        return true;
      })
      .sort((a, b) => Number(b.timestamp) - Number(a.timestamp));
    return merged;
  }, [buybackHistory, localBuybackHistory]);

  const { isLoading: isAdvanceTxLoading, isSuccess: isAdvanceTxSuccess } = useTransactionReceipt({
    chainId: networkConfig.networkId,
    hash: advanceTxHash as `0x${string}` | undefined,
  });

  useEffect(() => {
    if (!advanceTxHash || isAdvanceTxLoading) return;

    if (isAdvanceTxSuccess) {
      toast.success(t`Emission week advanced successfully.`);
      setAdvanceTxHash(null);
      setAdvancePending(false);
      void refetch();
    }
  }, [advanceTxHash, isAdvanceTxLoading, isAdvanceTxSuccess, refetch, t]);

  const handleAdvanceWeek = useCallback(async () => {
    if (!signer || !connectedAddress) {
      toast.error(t`Please connect your wallet.`);
      return;
    }

    setAdvancePending(true);
    try {
      const hash = await advanceWeek(signer, wagmiParams);
      if (hash) {
        setAdvanceTxHash(hash);
        persistTxToast(t`Advance week transaction waiting to be mined at`, hash);
      } else {
        toast.error(t`Transaction was cancelled or failed.`);
        setAdvancePending(false);
      }
    } catch (err: unknown) {
      setAdvancePending(false);
      const { shortMessage, longMessage } = showError(err);
      toast.error(shortMessage);
      notify(`Advance week failed: ${longMessage.toString()}`, LogType.ERROR);
    }
  }, [signer, connectedAddress, wagmiParams, persistTxToast, t]);

  const handleExecuteBuyback = useCallback(async () => {
    if (!signer || !connectedAddress) {
      toast.error(t`Please connect your wallet.`);
      return;
    }

    setBuybackPending(true);
    try {
      const { txHash, outcome } = await executeBuyback(signer, wagmiParams);

      if (!txHash) {
        toast.error(t`Transaction was cancelled or failed.`);
        return;
      }

      if (outcome.kind === "executed") {
        const usdcLabel = formatUsdcAmount(outcome.usdcIn.toString());
        const navitLabel = formatNaviAmount(BigInt(outcome.naviBurned.toString()));
        toast.success(
          t`Buyback worked: ${usdcLabel} USDC spent, ${navitLabel} NAVIT burned.`
        );
      } else if (outcome.kind === "skipped") {
        toast.info(t`Buyback skipped: ${formatBuybackSkipReason(outcome.reasonCode)}`);
      } else if (outcome.kind === "reverted") {
        toast.error(t`Buyback failed: ${formatBuybackFailedReason()}`);
      } else {
        toast.warning(t`Buyback finished, but the result was unclear: ${formatBuybackUnknownReason()}`);
      }

      setLocalBuybackHistory((current) => [
        buybackOutcomeToHistoryEntry(txHash, outcome),
        ...current.filter((entry) => entry.txHash !== txHash),
      ]);

      await refetch();
    } catch (err: unknown) {
      const { shortMessage, longMessage } = showError(err);
      toast.error(shortMessage);
      notify(`Execute buyback failed: ${longMessage.toString()}`, LogType.ERROR);
    } finally {
      setBuybackPending(false);
    }
  }, [signer, connectedAddress, wagmiParams, refetch, t]);

  if (!naviEnabled) {
    return (
      <div className={`space-y-6 ${className}`}>
        <div className="rounded-lg bg-white p-6 shadow">
          <p className="text-gray-600">
            <Trans>NAVI is not enabled on this deployment.</Trans>
          </p>
        </div>
      </div>
    );
  }

  if (!operatorLoading && !isOperator) {
    return (
      <div className={`space-y-6 ${className}`}>
        <div className="rounded-lg bg-white p-6 shadow">
          <h1 className="mb-2 text-2xl font-bold text-gray-900">
            <Trans>NAVI Ops</Trans>
          </h1>
          <p className="text-red-600">
            <Trans>Access denied. Your wallet does not have the operator role.</Trans>
          </p>
        </div>
      </div>
    );
  }

  const canAdvance = advanceEligibility?.canAdvance ?? false;
  const nextEligibleAt = advanceEligibility?.nextEligibleAt ?? 0;
  const weekDuration = advanceEligibility?.weekDuration ?? protocolConfig?.emission.weekDuration ?? 0;
  const preview = advanceEligibility?.preview;
  const previewWeek = preview ? String(preview.week) : "";
  const previewConsolationWei = preview ? BigInt(preview.consolationAmount.toString()) : 0n;
  const previewReserveWei = preview ? BigInt(preview.reserveAmount.toString()) : 0n;
  const previewTotalWei = preview ? BigInt(preview.weeklyMint.toString()) : 0n;
  const previewSplit = formatEmissionSplitPercent(previewConsolationWei, previewReserveWei);
  const previewConsolation = formatNaviDisplayAmount(previewConsolationWei);
  const previewReserve = formatNaviDisplayAmount(previewReserveWei);
  const previewTotal = formatNaviDisplayAmount(previewTotalWei);
  const onChainWeek = protocolConfig?.emission.currentWeek ?? "—";
  const nextEligibleLabel = nextEligibleAt > 0 ? formatNaviTimestamp(String(nextEligibleAt)) : "—";
  const latestWeekLabel = latestWeek?.week ?? "";
  const latestWeekTimestamp = latestWeek ? formatNaviTimestamp(latestWeek.timestamp) : "";
  const buybackBalanceLabel = buybackPreflight
    ? formatUsdcAmount(buybackPreflight.usdcBalance.toString())
    : "";
  const buybackMinClipLabel = buybackPreflight
    ? formatUsdcAmount(buybackPreflight.minClip.toString())
    : "";
  const buybackTwapDeviationLabel =
    buybackPreflight?.preview?.twapDeviationBps !== null &&
    buybackPreflight?.preview?.twapDeviationBps !== undefined
      ? `${buybackPreflight.preview.twapDeviationBps} bps`
      : null;
  const subgraphLagLabel = subgraphLag !== null ? String(subgraphLag) : "";

  return (
    <div className={`space-y-6 ${className}`}>
      <div className="rounded-lg bg-white p-6 shadow">
        <h1 className="mb-2 text-2xl font-bold text-gray-900">
          <Trans>NAVI Ops</Trans>
        </h1>
        <p className="text-gray-600">
          <Trans>
            Operator dashboard for emission week advancement and buyback execution.
            History is sourced from the subgraph; button eligibility uses on-chain reads.
          </Trans>
        </p>
      </div>

      {isSubgraphLagging && (
        <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          {t`Subgraph may be behind chain head (${subgraphLagLabel} blocks). Recent transactions may not appear yet.`}
        </div>
      )}

      <NaviProtocolConfigPanel config={protocolConfig} loading={loading} error={protocolConfigError} />

      {/* Emission week card */}
      <div className="rounded-lg bg-white shadow">
        <div className="border-b border-gray-200 p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h2 className="text-xl font-semibold text-gray-900">
                <Trans>Emission week</Trans>
              </h2>
              <p className="mt-1 text-sm text-gray-600">
                <Trans>
                  Advance week mints NAVIT from the emission schedule and splits it between the
                  consolation vault and protocol reserve.
                </Trans>
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <span
                  className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${
                    canAdvance ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-600"
                  }`}
                >
                  {canAdvance ? <Trans>Ready to advance</Trans> : <Trans>Not yet eligible</Trans>}
                </span>
                <span className="text-sm text-gray-600">
                  {t`On-chain week: ${onChainWeek}`}
                </span>
              </div>
              {latestWeek ? (
                <p className="mt-1 text-sm text-gray-500">
                  {t`Last indexed distribution: week ${latestWeekLabel} on ${latestWeekTimestamp}`}
                </p>
              ) : (
                <p className="mt-1 text-sm text-gray-500">
                  <Trans>No emission distributions indexed yet.</Trans>
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() => void refetch()}
              disabled={loading}
              className="rounded-md bg-coolBlue px-4 py-2 text-white transition-colors hover:bg-coolBlue/90 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? <Trans>Refreshing…</Trans> : <Trans>Refresh</Trans>}
            </button>
          </div>
        </div>

        <div className="space-y-6 p-6">
          {preview && !preview.weeklyMint.isZero() ? (
            <div className="rounded-lg border border-gray-200 bg-gray-50 p-4">
              <h3 className="text-sm font-semibold text-gray-900">
                {t`Next distribution (week ${previewWeek})`}
              </h3>
              <p className="mt-1 text-2xl font-semibold text-gray-900">
                {previewTotal} NAVIT
              </p>
              <p className="text-sm text-gray-600">
                {t`Total NAVIT that will be minted when you advance week ${previewWeek}.`}
              </p>

              <dl className="mt-4 grid gap-3 sm:grid-cols-2">
                <div className="rounded-md border border-gray-200 bg-white p-3">
                  <dt className="text-xs font-medium uppercase tracking-wide text-gray-500">
                    <Trans>Consolation vault</Trans>
                  </dt>
                  <dd className="mt-1 text-lg font-semibold text-gray-900">
                    {previewConsolation} NAVIT
                  </dd>
                  <dd className="mt-1 text-sm text-gray-600">
                    {t`${previewSplit.consolationPct} of mint — funds losing-bettor consolation claims`}
                  </dd>
                </div>
                <div className="rounded-md border border-gray-200 bg-white p-3">
                  <dt className="text-xs font-medium uppercase tracking-wide text-gray-500">
                    <Trans>Protocol reserve</Trans>
                  </dt>
                  <dd className="mt-1 text-lg font-semibold text-gray-900">
                    {previewReserve} NAVIT
                  </dd>
                  <dd className="mt-1 text-sm text-gray-600">
                    {t`${previewSplit.reservePct} of mint — NAVI treasury / ops reserve`}
                  </dd>
                </div>
              </dl>
            </div>
          ) : (
            <div className="rounded-md border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
              <Trans>
                No upcoming emission preview is available from chain (weekly mint may be zero or
                emission controller is not readable).
              </Trans>
            </div>
          )}

          <div className="rounded-md border border-gray-200 p-4">
            <h3 className="text-sm font-semibold text-gray-900">
              <Trans>When you can advance</Trans>
            </h3>
            {canAdvance ? (
              <p className="mt-2 text-sm text-green-700">
                <Trans>Eligible now. You can submit Advance week.</Trans>
              </p>
            ) : nextEligibleAt > 0 ? (
              <div className="mt-2 space-y-1 text-sm text-gray-700">
                <p>
                  {t`Eligible at: ${nextEligibleLabel}`}
                </p>
                <p>
                  {t`Time remaining:`}{" "}
                  <CountdownTimer targetUnix={nextEligibleAt} />
                </p>
              </div>
            ) : (
              <p className="mt-2 text-sm text-gray-600">
                <Trans>Eligibility timing is unavailable.</Trans>
              </p>
            )}
            {weekDuration > 0 && (
              <p className="mt-2 text-sm text-gray-500">
                {t`Emission cadence: one advance every ${formatDurationSeconds(weekDuration)} (week duration on-chain).`}
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={() => void handleAdvanceWeek()}
            disabled={!canAdvance || advancePending || isAdvanceTxLoading}
            className="rounded-md bg-coolBlue px-4 py-2 text-white transition-colors hover:bg-coolBlue/90 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {advancePending || isAdvanceTxLoading ? (
              <Trans>Advancing week…</Trans>
            ) : (
              <Trans>Advance week</Trans>
            )}
          </button>

          {emissionWeeks.length > 0 && (
            <div>
              <h3 className="mb-3 text-sm font-semibold text-gray-900">
                <Trans>Distribution history</Trans>
              </h3>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead>
                    <tr className="bg-gray-50">
                      <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                        <Trans>Week</Trans>
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                        <Trans>Total NAVIT</Trans>
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                        <Trans>Consolation</Trans>
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                        <Trans>Consolation burned</Trans>
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                        <Trans>Net consolation</Trans>
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                        <Trans>Reserve</Trans>
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                        <Trans>Split</Trans>
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                        <Trans>Timestamp</Trans>
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {emissionWeeks.map((week) => {
                      const burnedAmount = week.burnedAmount ?? "0";
                      const split = formatEmissionSplitPercentFromDecimal(
                        week.consolationAmount,
                        week.reserveAmount,
                      );
                      const totalLabel = formatNaviDisplayAmount(
                        sumNaviDecimalAmounts(week.consolationAmount, week.reserveAmount),
                      );
                      const netConsolation = subtractNaviDecimalAmounts(
                        week.consolationAmount,
                        burnedAmount,
                      );
                      return (
                        <tr key={week.week} className="border-b border-gray-100">
                          <td className="px-4 py-3 text-sm text-gray-900">{week.week}</td>
                          <td className="px-4 py-3 text-sm font-medium text-gray-900">
                            {totalLabel}
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-700">
                            {formatNaviDisplayAmount(week.consolationAmount)}
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-700">
                            {formatNaviDisplayAmount(burnedAmount)}
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-700">
                            {formatNaviDisplayAmount(netConsolation)}
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-700">
                            {formatNaviDisplayAmount(week.reserveAmount)}
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-500">
                            {split.consolationPct} / {split.reservePct}
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-500">
                            {formatNaviTimestamp(week.timestamp)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Buyback card */}
      <div className="rounded-lg bg-white shadow">
        <div className="border-b border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-semibold text-gray-900">
                <Trans>Buyback</Trans>
              </h2>
              {buybackPreflight && (
                <div className="mt-2 space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        buybackPreflight.ready
                          ? "bg-green-100 text-green-800"
                          : "bg-gray-100 text-gray-600"
                      }`}
                    >
                      {buybackPreflight.ready ? (
                        <Trans>Ready to execute</Trans>
                      ) : (
                        <Trans>Not ready</Trans>
                      )}
                    </span>
                    <span className="text-sm text-gray-600">
                      {t`${buybackBalanceLabel} / ${buybackMinClipLabel} USDC`}
                      {buybackPreflight.paused && (
                        <span className="ml-2 text-amber-600">
                          ({t`paused`})
                        </span>
                      )}
                    </span>
                    {buybackTwapDeviationLabel && (
                      <span className="text-sm text-gray-500">
                        {t`TWAP deviation: ${buybackTwapDeviationLabel}`}
                      </span>
                    )}
                  </div>
                  {buybackPreflight.blockers.length > 0 && (
                    <ul className="list-disc space-y-1 pl-5 text-sm text-amber-800">
                      {buybackPreflight.blockers.map((blocker) => (
                        <li key={blocker}>{blocker}</li>
                      ))}
                    </ul>
                  )}
                  {buybackPreflight.ready && (
                    <p className="text-sm text-gray-600">
                      <Trans>
                        A successful buyback uses all USDC on the contract and burns the NAVIT
                        bought. A skipped buyback still confirms on-chain but does not move funds.
                      </Trans>
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="space-y-4 p-6">
          <button
            type="button"
            onClick={() => void handleExecuteBuyback()}
            disabled={!buybackPreflight?.ready || buybackPending}
            className="rounded-md bg-coolBlue px-4 py-2 text-white transition-colors hover:bg-coolBlue/90 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {buybackPending ? <Trans>Executing buyback…</Trans> : <Trans>Execute buyback</Trans>}
          </button>

          {mergedBuybackHistory.length > 0 && (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead>
                  <tr className="bg-gray-50">
                    <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                      <Trans>Status</Trans>
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                      <Trans>Reason</Trans>
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                      <Trans>USDC in</Trans>
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                      <Trans>NAVIT burned</Trans>
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                      <Trans>Timestamp</Trans>
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                      <Trans>Tx</Trans>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {mergedBuybackHistory.map((entry) => (
                    <BuybackHistoryRow key={entry.id} entry={entry} />
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminActionsNaviOps;
