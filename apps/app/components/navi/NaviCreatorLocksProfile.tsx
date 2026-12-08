import React from "react";
import { Trans, useLingui } from "@lingui/react/macro";
import { useNaviCreatorLocks } from "hooks/useNaviCreatorLocks";
import { useNaviEnabled } from "hooks/useNaviEnabled";
import Link from "next/link";
import { formatNaviDecimalAmount, formatNaviTimestamp } from "utils/naviFormat";

type Props = {
  address?: string;
};

const NaviCreatorLocksProfile: React.FC<Props> = ({ address }) => {
  const { t } = useLingui();
  const naviEnabled = useNaviEnabled();
  const { loading, locks, summary } = useNaviCreatorLocks(address);

  if (!naviEnabled) {
    return null;
  }

  if (loading && locks.length === 0) {
    return (
      <section className="mb-6 rounded-lg border border-stateSoft/15 bg-white p-4">
        <p className="text-sm text-textMuted">
          <Trans>Loading NAVI creator locks…</Trans>
        </p>
      </section>
    );
  }

  const totalLockedLabel = formatNaviDecimalAmount(String(summary.totalLockedNavi));
  const totalLocksLabel = String(summary.totalLocks);
  const activeLocksLabel = String(summary.activeLocks);
  const releasedLocksLabel = String(summary.releasedLocks);

  return (
    <section className="mb-6 space-y-4 rounded-lg border border-stateSoft/15 bg-white p-4">
      <div>
        <h2 className="text-sm font-semibold uppercase tracking-wider text-textSubtle">
          <Trans>NAVI creator locks</Trans>
        </h2>
        <p className="mt-1 text-sm text-textMuted">
          <Trans>
            {totalLocksLabel} total · {activeLocksLabel} active · {releasedLocksLabel} released
          </Trans>
        </p>
      </div>

      {locks.length === 0 ? (
        <p className="text-sm text-textMuted">
          <Trans>No NAVI creator locks indexed for this address yet.</Trans>
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200 text-sm">
            <thead>
              <tr className="bg-gray-50 text-left text-xs uppercase tracking-wider text-gray-500">
                <th className="px-3 py-2">
                  <Trans>Market</Trans>
                </th>
                <th className="px-3 py-2">
                  <Trans>Amount</Trans>
                </th>
                <th className="px-3 py-2">
                  <Trans>Status</Trans>
                </th>
                <th className="px-3 py-2">
                  <Trans>Created</Trans>
                </th>
              </tr>
            </thead>
            <tbody>
              {locks.map((lock) => {
                const amountValue = parseFloat(lock.amount) || 0;
                const amountLabel = formatNaviDecimalAmount(lock.amount);
                const status =
                  amountValue === 0
                    ? t`free`
                    : lock.released
                      ? t`released`
                      : t`active`;
                const createdLabel = formatNaviTimestamp(lock.createdAt);

                return (
                  <tr key={lock.vmId} className="border-b border-gray-100">
                    <td className="px-3 py-2">
                      <Link href={`/m/${lock.vmId}`} className="text-coolBlue hover:underline">
                        #{lock.vmId}
                      </Link>
                    </td>
                    <td className="px-3 py-2 text-textDefault">
                      {amountValue > 0 ? (
                        <Trans>{amountLabel} NAVIT</Trans>
                      ) : (
                        <Trans>Free</Trans>
                      )}
                    </td>
                    <td className="px-3 py-2 text-textMuted">{status}</td>
                    <td className="px-3 py-2 text-textMuted">{createdLabel}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {summary.totalLockedNavi > 0n ? (
        <p className="text-xs text-textMuted">
          <Trans>Total NAVIT locked (all markets): {totalLockedLabel}</Trans>
        </p>
      ) : null}

      <p className="text-xs text-textMuted">
        <Trans>NAVIT is the test token on this deployment.</Trans>
      </p>
    </section>
  );
};

export default NaviCreatorLocksProfile;
