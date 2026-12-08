import React from "react";
import { Trans } from "@lingui/react/macro";
import useConnectWallet from "hooks/useConnectWallet";
import { SupportedWalletsT } from "utils/chains";
import { useAccount } from "wagmi";

import BorderButton from "components/shared/Buttons/BorderButton";
import TransparentButton from "components/shared/Buttons/TransparentButton";

const ErrorConnecting = () => {
  const { connector } = useAccount();
  const { handleChooseWallet, connectWallet } = useConnectWallet();

  const handleRetryWalletConnection = () => connector && connectWallet(connector.id as unknown as SupportedWalletsT);

  return (
    <section className="text-center">
      <p className="mb-8 text-sm">
        <Trans>The connection attempt failed. Please click try again and follow the steps to connect in your wallet.</Trans>
      </p>
      <BorderButton
        className="w-full"
        onClick={handleRetryWalletConnection}
      >
        <Trans>Try again</Trans>
      </BorderButton>
      <TransparentButton className="m-auto my-4" onClick={handleChooseWallet}>
        <Trans>Back to wallet selection</Trans>
      </TransparentButton>
    </section>
  );
};

export default ErrorConnecting;
