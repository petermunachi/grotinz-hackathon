import { useEffect } from "react";
import { toast } from "react-toastify";
import networkConfig from "config/networkConfig";
import { useRouter } from "next/router";
import { useAppDispatch } from "redux/store";
import { CHAINS, SupportedWalletsT } from "utils/chains";
import { isCorrectNetwork } from "utils/helpers";
import notify from "utils/notify";
import { WalletModalStagesEnum } from "utils/types.type";
import { useAccount, useConnect, useDisconnect } from "wagmi";

import { nextStep } from "components/createBetPage/ducks";
import { webAppReducerActions } from "components/ducks";

const useConnectWallet = () => {
  const { pathname } = useRouter();

  const { address, connector, isConnected, chainId } = useAccount();
  const { connect, connectors, error, isError } = useConnect();
  const { disconnect } = useDisconnect();

  const dispatch = useAppDispatch();

  const isRightNetwork = isCorrectNetwork(chainId);

  const handleResetWalletState = () => {
    dispatch(webAppReducerActions.setShowConnectWalletModal(false));
  };

  const handleToastWrongNetwork = () => {
    toast.warning(`Switch network to ${ CHAINS[networkConfig.networkId].chainName }`);
  };

  const disconnectWallet = () => {
    changeWalletModalStage(WalletModalStagesEnum.CONNECT);
    disconnect();
    handleResetWalletState();
  };


  const changeWalletModalStage = (stage: WalletModalStagesEnum) => {
    dispatch(webAppReducerActions.setWalletModalStage(stage));
  };

  const handleChooseWallet = async () => {
    changeWalletModalStage(WalletModalStagesEnum.CONNECT);
  };

  const showMagicLinkWallet = async () => {
    try {
      //@ts-ignore
      if (connector && connector.id === "magicWallet" && typeof connector.showWallet === "function") {
        //@ts-ignore
        await connector.showWallet();
      }
    } catch (error) {
      notify(error);
    }
  };

  const showMagicLinkWalletInfo = async () => {
    try {
      //@ts-ignore
      if (connector && connector.id === "magicWallet" && typeof connector.requestUserInfo === "function") {
        //@ts-ignore
        await connector.requestUserInfo();
      }
    } catch (error) {
      notify(error);
    }
  };

  const closeWalletModal = () => {
    dispatch(webAppReducerActions.setShowConnectWalletModal(false));
    setTimeout(() => {
      if (isConnected) changeWalletModalStage(WalletModalStagesEnum.CONNECTED);
      else changeWalletModalStage(WalletModalStagesEnum.CONNECT);
    }, 500);
  };

  const connectWallet = async (walletId: SupportedWalletsT) => {
    const inputConnector = connectors.filter((connector) => connector.id == walletId)[0];

    if (address && !isRightNetwork) return handleToastWrongNetwork();
    else if (address && isRightNetwork && pathname === "/make-prediction") {
      dispatch(nextStep(null));
    } else {
      connect({ connector: inputConnector });
      closeWalletModal();
    }
  };

  useEffect(() => {
    if (error && isError) {
      toast.error(error.message);
      notify(error);
    }
  }, [error, isError]);

  return {
    isRightNetwork,
    connectWallet,
    disconnectWallet,
    closeWalletModal,
    showMagicLinkWallet,
    showMagicLinkWalletInfo,
    handleChooseWallet,
    changeWalletModalStage
  };
};

export default useConnectWallet;
