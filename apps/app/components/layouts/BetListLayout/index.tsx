import React from "react";
import { useAccount } from "wagmi";

import WalletButton from "components/shared/ConnectWallet";

import BetList from "./betList";

interface PropsI {
  hasConnectWallet?: boolean;
}

const BetListPageLayout = ({ hasConnectWallet }: PropsI) => {
  const { address } = useAccount();

  if (hasConnectWallet && !address) {
    return <WalletButton className="!fixed left-1/2 top-1/2 !h-14 !w-4/5 -translate-x-1/2 -translate-y-1/2 md:!w-96" />;
  } else return <BetList />;
};

export default BetListPageLayout;
