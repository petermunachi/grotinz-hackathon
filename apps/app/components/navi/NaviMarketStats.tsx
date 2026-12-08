import React from "react";
import { shallowEqual } from "react-redux";
import { Trans } from "@lingui/react/macro";
import { useNaviMarketStats } from "hooks/useNaviMarketStats";
import Link from "next/link";
import { useAppSelector } from "redux/store";
import {
  formatNaviDecimalAmount,
  formatNaviTimestamp,
  formatTokenAmount,
} from "utils/naviFormat";

const NaviMarketStats: React.FC = () => {
  const { intId, paymentTokenDecimals, paymentTokenSymbol } = useAppSelector((state) => {
    const vm = state.betPageReducer.virtualMarket;
    return {
      intId: vm?.intId,
      paymentTokenDecimals: vm?.paymentToken?.decimals ?? 6,
      paymentTokenSymbol: vm?.paymentToken?.symbol ?? "",
    };
  }, shallowEqual);

  const { enabled, loading, creatorLock, feeSettlements, hasData } = useNaviMarketStats(intId);

  if (!enabled) {
    return null;
  }

  if (loading && !hasData) {
    return (
      <section className="mt-4 space-y-3 rounded-lg border border-stateSoft/15 bg-white p-4">
        <p className="text-sm text-textMuted">
          <Trans>Loading NAVI market stats…</Trans>
        </p>
      </section>
    );
  }

  if (!hasData) {
    return null;
  }

  const lockAmountLabel = creatorLock ? formatNaviDecimalAmount(creatorLock.amount) : "0";
  const hasLock = creatorLock ? parseFloat(creatorLock.amount) > 0 : false;
  const creatorAddress = creatorLock?.creator ?? "";
  const creatorShort = creatorAddress
    ? `${creatorAddress.slice(0, 6)}…${creatorAddress.slice(-4)}`
    : "";
  const latestSettlement = feeSettlements[0] ?? null;
  const createdAtLabel = creatorLock ? formatNaviTimestamp(creatorLock.createdAt) : "";
  const releasedAtLabel = creatorLock?.releasedAt
    ? formatNaviTimestamp(creatorLock.releasedAt)
    : "";
  const settledAtLabel = latestSettlement
    ? formatNaviTimestamp(latestSettlement.timestamp)
    : "";
  const grossLabel = latestSettlement
    ? formatTokenAmount(latestSettlement.grossAmount, paymentTokenDecimals)
    : "";
  const referralLabel = latestSettlement
    ? formatTokenAmount(latestSettlement.referralAmount, paymentTokenDecimals)
    : "";
  const opsLabel = latestSettlement
    ? formatTokenAmount(latestSettlement.opsAmount, paymentTokenDecimals)
    : "";
  const buybackLabel = latestSettlement
    ? formatTokenAmount(latestSettlement.buybackAmount, paymentTokenDecimals)
    : "";
  const tokenSymbol = paymentTokenSymbol;

  return (
    <section className="mt-4 space-y-4 rounded-lg border border-stateSoft/15 bg-white p-4">
      <h2 className="text-sm font-semibold uppercase tracking-wider text-textSubtle">
        <Trans>NAVI market stats</Trans>
      </h2>

      {creatorLock ? (
        <div className="space-y-1 text-sm text-textDefault">
          <p className="font-medium">
            <Trans>Creator lock</Trans>
          </p>
          {hasLock ? (
            <p>
              <Trans>{lockAmountLabel} NAVIT locked</Trans>
              {" · "}
              {creatorLock.released ? (
                <Trans>Released</Trans>
              ) : (
                <Trans>Active</Trans>
              )}
            </p>
          ) : (
            <p>
              <Trans>Free market — no NAVIT lock</Trans>
            </p>
          )}
          <p className="text-textMuted">
            <Trans>Created: {createdAtLabel}</Trans>
            {releasedAtLabel ? (
              <>
                {" · "}
                <Trans>Released: {releasedAtLabel}</Trans>
              </>
            ) : null}
          </p>
          {creatorAddress ? (
            <p className="text-textMuted">
              <Trans>Creator:</Trans>{" "}
              <Link href={`/profile/${creatorAddress}`} className="text-coolBlue hover:underline">
                {creatorShort}
              </Link>
            </p>
          ) : null}
        </div>
      ) : null}

      {latestSettlement ? (
        <div className="space-y-1 text-sm text-textDefault">
          <p className="font-medium">
            <Trans>Protocol fee settlement</Trans>
          </p>
          <ul className="space-y-0.5 text-textMuted">
            <li>
              <Trans>
                Gross: {grossLabel} {tokenSymbol}
              </Trans>
            </li>
            <li>
              <Trans>
                Referral: {referralLabel} {tokenSymbol}
              </Trans>
            </li>
            <li>
              <Trans>
                Ops: {opsLabel} {tokenSymbol}
              </Trans>
            </li>
            <li>
              <Trans>
                Buyback: {buybackLabel} {tokenSymbol}
              </Trans>
            </li>
          </ul>
          <p className="text-xs text-textMuted">
            <Trans>Settled: {settledAtLabel}</Trans>
          </p>
        </div>
      ) : null}

      <p className="text-xs text-textMuted">
        <Trans>NAVIT is the test token on this deployment.</Trans>
      </p>
    </section>
  );
};

export default NaviMarketStats;
