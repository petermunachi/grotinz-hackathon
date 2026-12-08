import { isCorrectNetwork } from "utils/helpers";
import { useAccount } from "wagmi";

import SectionDivider from "./shared/SectionDivider";
import ConnectedFooter from "./ConnectedFooter";
import MagicWallet from "./MagicWallet";
import WalletBalance from "./WalletBalance";
import WalletInfo from "./WalletInfo";

const Connected = () => {
  const { address, connector, chainId, isConnected } = useAccount();

  if (address && chainId && isConnected && isCorrectNetwork(chainId) && connector) {
    return (
      <section className="w-full px-3">
        <WalletInfo />
        {connector?.id === "magicWallet" ? <MagicWallet /> : ""}

        <WalletBalance />

        <ConnectedFooter />
      </section>
    );
  } else return <></>;
};

Connected.SectionDivider = SectionDivider;

export default Connected;
