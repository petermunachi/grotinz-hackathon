import { Trans, useLingui } from "@lingui/react/macro";
import networkConfig from "config/networkConfig";
import { formatNaviAmount } from "utils/naviFormat";

import GeneralModal from "components/shared/Modals/GeneralModal";

type Props = {
  isOpen: boolean;
  onClose: () => void;
  requiredAmount: bigint;
  balance: bigint;
};

const CreatorLockErrorMsg = ({ isOpen, onClose, requiredAmount, balance }: Props) => {
  const { t } = useLingui();
  const requiredLabel = formatNaviAmount(requiredAmount);
  const balanceLabel = formatNaviAmount(balance);
  const naviTokenAddress = networkConfig.naviTokenAddress;

  return (
    <GeneralModal
      isOpen={isOpen}
      handleClose={onClose}
      className="md:w-96"
      header={t`Insufficient NAVIT`}
    >
      <div className="space-y-4 text-sm text-textDefault">
        <p>
          <Trans>
            Creating this market requires {requiredLabel} NAVIT locked in the creator vault. Your
            wallet balance is {balanceLabel} NAVIT.
          </Trans>
        </p>
        {naviTokenAddress ? (
          <p className="break-all text-textMuted">
            <Trans>
              Import NAVIT into your wallet using token contract {naviTokenAddress}, then try
              again.
            </Trans>
          </p>
        ) : (
          <p className="text-textMuted">
            <Trans>Add NAVIT to your wallet and try again.</Trans>
          </p>
        )}
        <button
          type="button"
          className="w-full rounded-md bg-coolBlue px-4 py-2 text-white hover:brightness-110"
          onClick={onClose}
        >
          <Trans>Close</Trans>
        </button>
      </div>
    </GeneralModal>
  );
};

export default CreatorLockErrorMsg;
