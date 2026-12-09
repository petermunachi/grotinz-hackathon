import { Trans } from "@lingui/react/macro";
import { CreateMarketTxSteps } from "hooks/useCreateMarketReadiness";
import { useCreatorLockStatus } from "hooks/useCreatorLockStatus";
import { useMarketFeeConfig } from "hooks/useMarketFeeConfig";
import { formatFeePercent } from "utils/marketFees";
import { formatNaviAmount } from "utils/naviFormat";

type Props = {
  isReviewStep?: boolean;
  txSteps?: CreateMarketTxSteps;
};

const CreateMarketRequirementsBanner = ({ isReviewStep = false, txSteps }: Props) => {
  const creatorLock = useCreatorLockStatus();
  const feeConfig = useMarketFeeConfig();

  const showLockLine = creatorLock.enabled && creatorLock.requiresLock;
  const lockAmountLabel = formatNaviAmount(creatorLock.lockAmount);

  return (
    <div className="mx-auto mb-6 w-full max-w-2xl rounded-lg border border-stateSoft/15 bg-white px-4 py-3 text-sm">
      <p className="font-medium text-textDefault">
        <Trans>Before you create a market</Trans>
      </p>

      <ul className="mt-2 list-disc space-y-1 pl-5 text-textMuted">
        {showLockLine ? (
          <li>
            <Trans>
              {lockAmountLabel} NAVIT will be locked until the market resolves or is cancelled.
            </Trans>
          </li>
        ) : creatorLock.enabled && !creatorLock.loading ? (
          <li>
            <Trans>No NAVIT lock required for your next market.</Trans>
          </li>
        ) : null}

        {feeConfig.loading ? (
          <li>
            <Trans>Loading fee limits…</Trans>
          </li>
        ) : (
          <li>
            <Trans>
              Host fee up to {formatFeePercent(feeConfig.maxHostFeePercent)} on this network. The
              platform takes {formatFeePercent(feeConfig.protocolFeePercent)} of market fees.
            </Trans>
          </li>
        )}

        <li>
          <Trans>
            You must set the result within 5 hours of the result time to receive your host payout.
          </Trans>
        </li>
      </ul>

      {isReviewStep && txSteps && txSteps.totalSteps > 0 ? (
        <div className="mt-3 border-t border-stateSoft/10 pt-3">
          <p className="mb-2 font-medium text-textDefault">
            <Trans>Wallet steps to create</Trans>
          </p>
          <ol className="list-decimal space-y-1 pl-5 text-textMuted">
            {txSteps.needsNaviApproval ? (
              <li>
                <Trans>Approve NAVIT for creator lock</Trans>
              </li>
            ) : null}
            {txSteps.needsPaymentApproval ? (
              <li>
                <Trans>Approve payment token for starting pot</Trans>
              </li>
            ) : null}
            <li>
              <Trans>Create market</Trans>
            </li>
          </ol>
        </div>
      ) : null}
    </div>
  );
};

export default CreateMarketRequirementsBanner;
