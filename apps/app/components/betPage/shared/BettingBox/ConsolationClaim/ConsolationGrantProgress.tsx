import { Trans, useLingui } from "@lingui/react/macro";
import { ConsolationGrantStatus, NaviConsolationGrantRecord } from "hooks/useConsolationGrant";
import { formatNaviDisplayAmount } from "utils/naviFormat";

type Props = {
  status: ConsolationGrantStatus;
};

const ConsolationGrantProgress = ({ status }: Props) => {
  const { grants, vestingProgress } = status;

  if (grants.length === 0) {
    return null;
  }

  const nowSeconds = Math.floor(Date.now() / 1000);
  const earliestCliffEnd = grants.reduce<number | null>((min, grant) => {
    const cliffEnd = Number(grant.cliffEnd);
    if (Number.isNaN(cliffEnd)) return min;
    if (min === null || cliffEnd < min) return cliffEnd;
    return min;
  }, null);

  const latestEnd = grants.reduce<number | null>((max, grant) => {
    const end = Number(grant.end);
    if (Number.isNaN(end)) return max;
    if (max === null || end > max) return end;
    return max;
  }, null);

  const formatTimestamp = (timestamp: number) =>
    new Date(timestamp * 1000).toLocaleString();

  const cliffPending = earliestCliffEnd !== null && nowSeconds < earliestCliffEnd;
  const progressLabel = vestingProgress.toFixed(1);
  const cliffEndLabel = earliestCliffEnd !== null ? formatTimestamp(earliestCliffEnd) : "";
  const vestingEndLabel = latestEnd !== null ? formatTimestamp(latestEnd) : "";

  return (
    <div className="space-y-3">
      <div className="h-2 w-full overflow-hidden rounded-full bg-stateSoft/20">
        <div
          className="h-full rounded-full bg-coolBlue transition-all"
          style={{ width: `${Math.min(100, Math.max(0, vestingProgress))}%` }}
        />
      </div>
      <p className="text-sm text-textMuted">
        <Trans>{progressLabel}% claimed</Trans>
      </p>
      {cliffPending && earliestCliffEnd !== null ? (
        <p className="text-sm text-textMuted">
          <Trans>Cliff ends {cliffEndLabel}</Trans>
        </p>
      ) : latestEnd !== null && nowSeconds < latestEnd ? (
        <p className="text-sm text-textMuted">
          <Trans>Vesting completes {vestingEndLabel}</Trans>
        </p>
      ) : null}
      <GrantDetails grants={grants} />
    </div>
  );
};

function GrantDetails({ grants }: { grants: NaviConsolationGrantRecord[] }) {
  const { t } = useLingui();

  return (
    <ul className="space-y-1 text-xs text-textMuted">
      {grants.map((grant) => {
        const tokenId = grant.tokenId;
        const claimed = formatNaviDisplayAmount(grant.claimed);
        const total = formatNaviDisplayAmount(grant.total);
        return (
          <li key={grant.id}>
            {t`Grant ${tokenId}: ${claimed} / ${total} NAVIT`}
          </li>
        );
      })}
    </ul>
  );
}

export default ConsolationGrantProgress;
