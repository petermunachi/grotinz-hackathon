import { Trans, useLingui } from "@lingui/react/macro";
import useConnectWallet from "hooks/useConnectWallet";
import useResponsive from "hooks/useResponsive";
import { SupportedStateWalletEnum } from "utils/chains";
import { walletProviders } from "utils/getWalletProviders";

import OptionBox from "./OptionBox";

const CreateBetConnectWallet = () => {
  const { connectWallet } = useConnectWallet();
  const { isMobile } = useResponsive();
  const {t} = useLingui();

  const walletNameTranslations: Record<SupportedStateWalletEnum, string> = {
      [SupportedStateWalletEnum.METAMASK]: t`MetaMask`,
      [SupportedStateWalletEnum.WALLET_CONNECT]: t`WalletConnect`,
      [SupportedStateWalletEnum.COINBASE_WALLET]: t`Coinbase Wallet`,
      [SupportedStateWalletEnum.NETWORK]: t`Network`,
      [SupportedStateWalletEnum.GNOSIS_SAFE]: t`Gnosis Safe`,
      [SupportedStateWalletEnum.MAGIC_LINK]: t`Magic Link`,
    };

  return (
    <div className="relative mx-auto max-w-[30rem] py-16">
      <ul className="flex flex-wrap justify-center gap-6">
        {walletProviders.map(({ name, connector, showOnMobile, iconComponentFn }) => {
          if (isMobile === showOnMobile || showOnMobile) {
            return (
              <li key={name}>
                <CreateBetConnectWallet.OptionBox
                  onClick={() => connectWallet(connector)}
                  name={walletNameTranslations[name]}
                  iconComponentFn={iconComponentFn}
                />
              </li>
            );
          }
        })}
      </ul>
      <a 
        href="#"
        target="_blank" 
        rel="noopener noreferrer"
        className="block mt-6 text-center text-sm text-textMuted hover:text-textSubtle transition-colors"
      >
        <Trans>Read on GitBook</Trans>
      </a>
    </div>
  );
};

CreateBetConnectWallet.OptionBox = OptionBox;

export default CreateBetConnectWallet;
