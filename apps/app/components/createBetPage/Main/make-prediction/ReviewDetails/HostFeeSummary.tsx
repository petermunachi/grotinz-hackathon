import { Trans } from "@lingui/react/macro";
import { useMarketFeeConfig } from "hooks/useMarketFeeConfig";
import { formatFeePercent } from "utils/marketFees";

type Props = {
  rake: number;
  netCreatorFeePercent: string;
  hostFeeValid: boolean;
  hostFeeError: string | null;
};

const HostFeeSummary = ({
  rake,
  netCreatorFeePercent,
  hostFeeValid,
  hostFeeError,
}: Props) => {
  const feeConfig = useMarketFeeConfig();

  if (feeConfig.loading) {
    return (
      <section className="space-y-3 rounded-lg border border-stateSoft/15 bg-white p-4">
        <p className="text-sm text-textMuted">
          <Trans>Loading host fee details…</Trans>
        </p>
      </section>
    );
  }

  return (
    <section className="space-y-3 rounded-lg border border-stateSoft/15 bg-white p-4">
      <h2 className="text-sm font-semibold uppercase tracking-wider text-textSubtle">
        <Trans>Host fee</Trans>
      </h2>

      <div className="space-y-2 text-sm text-textDefault">
        <p>
          <Trans>
            You set a host fee of {formatFeePercent(rake)} (max{" "}
            {formatFeePercent(feeConfig.maxHostFeePercent)} on this network).
          </Trans>
        </p>
        <p className="text-textMuted">
          <Trans>
            Platform takes {formatFeePercent(feeConfig.protocolFeePercent)} of market fees. Your
            estimated net share is about {netCreatorFeePercent} of total pool volume.
          </Trans>
        </p>
        {rake === 0 ? (
          <p className="font-medium text-[#E35706]">
            <Trans>You set 0% host fee — you will not earn a creator payout.</Trans>
          </p>
        ) : null}
        {!hostFeeValid && hostFeeError ? (
          <p className="font-medium text-red-600">{hostFeeError}</p>
        ) : null}
      </div>
    </section>
  );
};

export default HostFeeSummary;
