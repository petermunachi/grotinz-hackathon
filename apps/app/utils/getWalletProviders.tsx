// import GnosisSafeWalletLogo from "components/icons/GnosisSafeWalletLogo";
// import MagicLinkWalletLogo from "components/icons/MagicLinkWalletLogo";
import MetaMaskLogo from "components/icons/MetaMaskLogo";
import WalletConnectLogo from "components/icons/WalletConnectLogo";

import { SupportedStateWalletEnum, SupportedWalletsT } from "./chains";

const defaultClassNames = "h-6 w-6";

interface WalletProviderI {
  name: SupportedStateWalletEnum;
  connector: SupportedWalletsT;
  showOnMobile: boolean;
  iconComponentFn: (className?: string) => React.ReactNode;
}

export const walletProviders: WalletProviderI[] = [
  {
    name: SupportedStateWalletEnum.METAMASK,
    connector: "metaMaskSDK",
    showOnMobile: false,
    iconComponentFn: (className = defaultClassNames) => <MetaMaskLogo className={className} />,
  },
  {
    name: SupportedStateWalletEnum.WALLET_CONNECT,
    connector: "walletConnect",
    showOnMobile: true,
    iconComponentFn: (className = defaultClassNames) => <WalletConnectLogo className={className} />,
  }
];

export const getProvider = (connector: string) => {
  return walletProviders.filter((wallet) => wallet.connector === connector)[0];
};

// eslint-disable-next-line import/no-anonymous-default-export
export default {
  walletProviders,
  getProvider,
};