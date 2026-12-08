import { Trans } from "@lingui/react/macro";
import { TimeZone } from "@vvo/tzdb";
import { SET_WINDOW_DURATION_SECONDS } from "utils/marketFees";

type Props = {
  tResolve: number | null | undefined;
  resultSetDeadline: number | null;
  timeZone?: TimeZone | null;
};

const formatTimestamp = (timestamp: number, timeZoneName?: string) =>
  new Date(timestamp * 1000).toLocaleString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
    timeZone: timeZoneName,
  });

const ResolutionDeadlineSummary = ({ tResolve, resultSetDeadline, timeZone }: Props) => {
  if (!tResolve || !resultSetDeadline) {
    return null;
  }

  const resolvableAt = formatTimestamp(tResolve, timeZone?.name);
  const deadlineAt = formatTimestamp(resultSetDeadline, timeZone?.name);
  const windowHours = SET_WINDOW_DURATION_SECONDS / 3600;

  return (
    <section className="space-y-3 rounded-lg border border-stateSoft/15 bg-white p-4">
      <h2 className="text-sm font-semibold uppercase tracking-wider text-textSubtle">
        <Trans>Resolution deadline</Trans>
      </h2>

      <div className="space-y-2 text-sm text-textDefault">
        <p>
          <Trans>Market becomes resolvable at {resolvableAt}.</Trans>
        </p>
        <p className="font-medium text-[#E35706]">
          <Trans>
            Resolve by {deadlineAt} ({windowHours} hours after result time) or you forfeit your
            host payout.
          </Trans>
        </p>
      </div>
    </section>
  );
};

export default ResolutionDeadlineSummary;
