import { useState } from "react";
import { Trans, useLingui } from "@lingui/react/macro";
import networkConfig from "config/networkConfig";
import { CreateMarketTxSteps } from "hooks/useCreateMarketReadiness";
import { CreatorLockStatus } from "hooks/useCreatorLockStatus";
import { formatNaviAmount } from "utils/naviFormat";

type Props = {
  status: CreatorLockStatus;
  txSteps?: CreateMarketTxSteps;
};

const CreatorLockSummary = ({ status, txSteps }: Props) => {
  const { t } = useLingui();
  const [showPastLocks, setShowPastLocks] = useState(false);
  const [copied, setCopied] = useState(false);

  if (!status.enabled) {
    return null;
  }

  if (status.loading) {
    return (
      <section className="space-y-3 rounded-lg border border-stateSoft/15 bg-white p-4">
        <p className="text-sm text-textMuted">
          <Trans>Loading creator lock requirements…</Trans>
        </p>
      </section>
    );
  }

  const lockAmountLabel = formatNaviAmount(status.lockAmount);
  const balanceLabel = formatNaviAmount(status.naviBalance);
  const allowanceLabel = formatNaviAmount(status.naviAllowance);
  const naviTokenAddress = networkConfig.naviTokenAddress;

  const handleCopyAddress = async () => {
    if (!naviTokenAddress) return;
    await navigator.clipboard.writeText(naviTokenAddress);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <section className="space-y-3 rounded-lg border border-stateSoft/15 bg-white p-4">
      <h2 className="text-sm font-semibold uppercase tracking-wider text-textSubtle">
        <Trans>Creator lock</Trans>
      </h2>

      {status.requiresLock ? (
        <div className="space-y-2 text-sm text-textDefault">
          <p>
            <Trans>
              Creating this market stakes {lockAmountLabel} NAVIT in the creator vault. It is
              returned when the market resolves or is cancelled.
            </Trans>
          </p>
          <p className="text-textMuted">
            <Trans>Your balance: {balanceLabel} NAVIT</Trans>
            {" · "}
            <Trans>Allowance: {allowanceLabel} NAVIT</Trans>
          </p>
          {!status.canProceed ? (
            <p className="font-medium text-red-600">
              <Trans>Insufficient NAVIT balance for the creator lock.</Trans>
            </p>
          ) : status.needsNaviApproval ? (
            <p className="text-textMuted">
              <Trans>Step 1: approve NAVIT spending for the creator vault.</Trans>
            </p>
          ) : (
            <p className="text-textMuted">
              <Trans>NAVIT allowance is sufficient.</Trans>
            </p>
          )}
        </div>
      ) : (
        <div className="space-y-1 text-sm text-textDefault">
          <p>
            <Trans>Free market — no NAVIT lock required for this create.</Trans>
          </p>
          {status.freeMarketsRemaining > 0n ? (
            <p className="text-textMuted">
              <Trans>Free markets remaining: {status.freeMarketsRemaining.toString()}</Trans>
            </p>
          ) : null}
        </div>
      )}

      {naviTokenAddress ? (
        <div className="flex flex-wrap items-center gap-2 text-xs text-textMuted">
          <span className="break-all">
            <Trans>NAVIT token:</Trans> {naviTokenAddress}
          </span>
          <button
            type="button"
            className="text-coolBlue hover:underline"
            onClick={() => void handleCopyAddress()}
          >
            {copied ? t`Copied` : t`Copy address`}
          </button>
        </div>
      ) : null}

      {txSteps && txSteps.needsNaviApproval ? (
        <ol className="list-decimal space-y-1 pl-5 text-xs text-textMuted">
          <li>
            <Trans>Approve NAVIT for creator lock</Trans>
          </li>
          {txSteps.needsPaymentApproval ? (
            <li>
              <Trans>Approve payment token for starting pot</Trans>
            </li>
          ) : null}
          <li>
            <Trans>Create market (locks NAVIT on-chain)</Trans>
          </li>
        </ol>
      ) : null}

      {status.pastLocks.length > 0 ? (
        <div className="pt-2">
          <button
            type="button"
            className="text-sm text-coolBlue hover:underline"
            onClick={() => setShowPastLocks((open) => !open)}
          >
            {showPastLocks ? t`Hide past locks` : t`Show past locks (${status.pastLocks.length})`}
          </button>
          {showPastLocks ? (
            <ul className="mt-2 space-y-1 text-xs text-textMuted">
              {status.pastLocks.map((lock) => {
                const lockStatus = lock.released ? t`released` : t`active`;
                const lockDetail =
                  lock.amount !== "0"
                    ? t`VM ${lock.vmId} · ${lock.amount} NAVIT · ${lockStatus}`
                    : t`VM ${lock.vmId} · free · ${lockStatus}`;

                return <li key={lock.vmId}>{lockDetail}</li>;
              })}
            </ul>
          ) : null}
        </div>
      ) : null}
    </section>
  );
};

export default CreatorLockSummary;
