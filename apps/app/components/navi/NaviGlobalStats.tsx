import React from "react";
import { Trans, useLingui } from "@lingui/react/macro";
import { useNaviEnabled } from "hooks/useNaviEnabled";
import { useNaviGlobalStats } from "hooks/useNaviGlobalStats";
import {
  BUYBACK_SKIP_LABELS,
  formatNaviDecimalAmount,
  formatNaviTimestamp,
} from "utils/naviFormat";

import EmissionWeeksChart from "./EmissionWeeksChart";

const NaviGlobalStats: React.FC<{ className?: string }> = ({ className = "" }) => {
  const { t } = useLingui();
  const naviEnabled = useNaviEnabled();
  const { loading, emissionWeeks, buybackExecutions, buybackSkips, aggregates, refetch } =
    useNaviGlobalStats();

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

  const totalNaviBurnedLabel = formatNaviDecimalAmount(String(aggregates.totalNaviBurned));
  const totalUsdcSpentLabel = formatNaviDecimalAmount(String(aggregates.totalUsdcSpent));
  const emissionWeekCountLabel = String(aggregates.emissionWeekCount);

  return (
    <div className={`space-y-6 ${className}`}>
      <div className="rounded-lg bg-white p-6 shadow">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="mb-2 text-2xl font-bold text-gray-900">
              <Trans>NAVI stats</Trans>
            </h1>
            <p className="text-gray-600">
              <Trans>
                Protocol transparency dashboard — emission weeks and buyback activity from the
                subgraph.
              </Trans>
            </p>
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

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-lg bg-white p-4 shadow">
          <p className="text-sm text-gray-500">
            <Trans>Total NAVIT burned (buybacks)</Trans>
          </p>
          <p className="mt-1 text-xl font-semibold text-gray-900">{totalNaviBurnedLabel}</p>
        </div>
        <div className="rounded-lg bg-white p-4 shadow">
          <p className="text-sm text-gray-500">
            <Trans>Total USDC spent (buybacks)</Trans>
          </p>
          <p className="mt-1 text-xl font-semibold text-gray-900">{totalUsdcSpentLabel}</p>
        </div>
        <div className="rounded-lg bg-white p-4 shadow">
          <p className="text-sm text-gray-500">
            <Trans>Emission weeks indexed</Trans>
          </p>
          <p className="mt-1 text-xl font-semibold text-gray-900">{emissionWeekCountLabel}</p>
        </div>
      </div>

      <div className="rounded-lg bg-white p-6 shadow">
        <h2 className="mb-4 text-xl font-semibold text-gray-900">
          <Trans>Emission weeks</Trans>
        </h2>
        <EmissionWeeksChart weeks={emissionWeeks} />
        {emissionWeeks.length > 0 ? (
          <div className="mt-6 overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead>
                <tr className="bg-gray-50 text-left text-xs uppercase tracking-wider text-gray-500">
                  <th className="px-4 py-3">
                    <Trans>Week</Trans>
                  </th>
                  <th className="px-4 py-3">
                    <Trans>Consolation NAVIT</Trans>
                  </th>
                  <th className="px-4 py-3">
                    <Trans>Reserve NAVIT</Trans>
                  </th>
                  <th className="px-4 py-3">
                    <Trans>Timestamp</Trans>
                  </th>
                </tr>
              </thead>
              <tbody>
                {emissionWeeks.map((week) => (
                  <tr key={week.week} className="border-b border-gray-100">
                    <td className="px-4 py-3 text-sm text-gray-900">{week.week}</td>
                    <td className="px-4 py-3 text-sm text-gray-700">
                      {formatNaviDecimalAmount(week.consolationAmount)}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-700">
                      {formatNaviDecimalAmount(week.reserveAmount)}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-500">
                      {formatNaviTimestamp(week.timestamp)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-sm text-gray-500">
            <Trans>No emission weeks indexed yet.</Trans>
          </p>
        )}
      </div>

      <div className="rounded-lg bg-white p-6 shadow">
        <h2 className="mb-4 text-xl font-semibold text-gray-900">
          <Trans>Recent buybacks</Trans>
        </h2>
        {buybackExecutions.length === 0 && buybackSkips.length === 0 ? (
          <p className="text-sm text-gray-500">
            <Trans>No buyback activity indexed yet.</Trans>
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead>
                <tr className="bg-gray-50 text-left text-xs uppercase tracking-wider text-gray-500">
                  <th className="px-4 py-3">
                    <Trans>Status</Trans>
                  </th>
                  <th className="px-4 py-3">
                    <Trans>Details</Trans>
                  </th>
                  <th className="px-4 py-3">
                    <Trans>Timestamp</Trans>
                  </th>
                </tr>
              </thead>
              <tbody>
                {buybackExecutions.map((execution) => {
                  const usdcLabel = formatNaviDecimalAmount(execution.usdcIn);
                  const navitLabel = formatNaviDecimalAmount(execution.naviBurned);
                  return (
                    <tr key={execution.id} className="border-b border-gray-100">
                      <td className="px-4 py-3 text-sm text-gray-900">
                        <Trans>Executed</Trans>
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-700">
                        <Trans>
                          {usdcLabel} USDC → {navitLabel} NAVIT burned
                        </Trans>
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-500">
                        {formatNaviTimestamp(execution.timestamp)}
                      </td>
                    </tr>
                  );
                })}
                {buybackSkips.map((skip) => {
                  const reasonCodeLabel = String(skip.reasonCode);
                  const reasonLabel =
                    BUYBACK_SKIP_LABELS[skip.reasonCode] ?? t`Code ${reasonCodeLabel}`;
                  return (
                    <tr key={skip.id} className="border-b border-gray-100">
                      <td className="px-4 py-3 text-sm text-amber-700">
                        <Trans>Skipped</Trans>
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-700">{reasonLabel}</td>
                      <td className="px-4 py-3 text-sm text-gray-500">
                        {formatNaviTimestamp(skip.timestamp)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <p className="text-xs text-gray-500">
        <Trans>NAVIT is the test token on this deployment.</Trans>
      </p>
    </div>
  );
};

export default NaviGlobalStats;
