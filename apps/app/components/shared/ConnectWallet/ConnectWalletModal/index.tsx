import React from "react";
import { shallowEqual } from "react-redux";
import { useLingui } from "@lingui/react/macro";
import useConnectWallet from "hooks/useConnectWallet";
import { useAppSelector } from "redux/store";
import { WalletModalStagesEnum } from "utils/types.type";
import { useAccount } from "wagmi";

import GeneralModal from "components/shared/Modals/GeneralModal";
import { IndexableI } from "components/shared/Types.type";

import Connect from "./Connect";
import Connected from "./Connected";
import Connecting from "./Connecting";
import ErrorConnecting from "./ErrorConnecting";
import Footer from "./Footer";
import TransactionHistory from "./TransactionHistory";
import TransferUSDTModal from "./TransferUSDTModal";

interface ConnectionStagesUII {
  [key: string]: {
    header: string;
    body: React.ReactNode;
  };
}


const ConnectWalletModal = () => {
  const { closeWalletModal, changeWalletModalStage } = useConnectWallet();
  const { isConnected } = useAccount();
  const {t} = useLingui();

  const { isShowConnectWalletModal, walletModalStage, isCountryBlocked } =
    useAppSelector((state) => {
      const { isShowConnectWalletModal, walletModalStage, isCountryBlocked } = state.webAppReducer;
      return {
        isShowConnectWalletModal,
        walletModalStage,
        isCountryBlocked,
      };
    }, shallowEqual);

  const ConnectionStagesUI: ConnectionStagesUII = {
    [WalletModalStagesEnum.CONNECT]: {
      header: t`Connect wallet`,
      body: <Connect />,
    },
    [WalletModalStagesEnum.CONNECTING]: {
      header: t`Connecting wallet`,
      body: <Connecting />,
    },
    [WalletModalStagesEnum.CONNECTED]: {
      header: t`Account`,
      body: <Connected />,
    },
    [WalletModalStagesEnum.TRANSFER]: {
      header: t`Transfer Token`,
      body: <TransferUSDTModal />,
    },
    [WalletModalStagesEnum.TRANSACTIONS]: {
      header: t`Transaction history`,
      body: <TransactionHistory />,
    },
    [WalletModalStagesEnum.FAILED]: {
      header: t`Error connecting`,
      body: <ErrorConnecting />,
    },
  };

  if (isCountryBlocked) return null;

  const { header, body } = (ConnectionStagesUI as IndexableI)[walletModalStage] || {};

  const handleGoBack = () => {
    changeWalletModalStage(WalletModalStagesEnum.CONNECTED);
  };

  let goBackFn;
  if (isConnected && walletModalStage !== WalletModalStagesEnum.CONNECTED) goBackFn = handleGoBack;

  return (
    <GeneralModal
      handleClose={closeWalletModal}
      isOpen={isShowConnectWalletModal}
      header={header}
      handleGoBack={goBackFn}
      className="md:w-[30rem] pt-2"
      {...([WalletModalStagesEnum.CONNECT, WalletModalStagesEnum.CONNECTING, WalletModalStagesEnum.CONNECTED].includes(walletModalStage)
        ? { hasHeaderImage: "/imgs/grotinz-logo.png" }
        : {})}
    >
      {body}
      {walletModalStage === WalletModalStagesEnum.CONNECT && <Footer />}
    </GeneralModal>
  );
};

export default ConnectWalletModal;
