import { Trans } from "@lingui/react/macro";
import useConnectWallet from "hooks/useConnectWallet";

import BorderButton from "components/shared/Buttons/BorderButton";

const MagicWallet = () => {
  const { showMagicLinkWalletInfo, showMagicLinkWallet } = useConnectWallet();


  return (
    <ul className="mb-5 flex items-center justify-between gap-4">
      <li>
        <BorderButton className="!px-3 text-xs capitalize" onClick={showMagicLinkWallet}>
          <Trans>Show Wallet</Trans>
        </BorderButton>
      </li>
      <li>
        <BorderButton className="!px-3 text-xs capitalize" onClick={showMagicLinkWalletInfo}>
          <Trans>Wallet Info</Trans>
        </BorderButton>
      </li>
    </ul>
  );
};

export default MagicWallet;
