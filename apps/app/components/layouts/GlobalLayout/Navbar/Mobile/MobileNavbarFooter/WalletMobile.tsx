import React from "react";
import { BiWalletAlt } from "react-icons/bi";
import { Trans } from "@lingui/react/macro";
import { useAppDispatch, useAppSelector } from "redux/store";
import { deepGray } from "styles/colors";
import { isCorrectNetwork } from "utils/helpers";
import { useAccount } from "wagmi";

import { webAppReducerActions } from "components/ducks";
import LockedWallet from "components/icons/LockedWallet";

import HighlightedNavBox from "./HighlightedNavBox";
import MobileNavItemText from "./MobileNavItemText";

const ProfileWalletConnectionMobile = () => {
  const { address, isConnected, chainId } = useAccount();
  const isActive = useAppSelector((state) => state.webAppReducer.isShowConnectWalletModal);

  const dispatch = useAppDispatch();

  const handleOpenWalletModal = () => {
    dispatch(webAppReducerActions.setShowConnectWalletModal(!isActive));
  };

  return (
    <button
      type="button"
      className="relative flex h-full !w-full flex-col items-center justify-between
          gap-2 text-center"
      onClick={handleOpenWalletModal}
    >
      <HighlightedNavBox isActive={isActive}>
        {address && chainId && isConnected && isCorrectNetwork(chainId) ? (
          <BiWalletAlt color={deepGray} className="mx-auto h-7 w-7" />
        ) : (
          <LockedWallet className="h-7 w-7 fill-deepGray text-deepGray" />
        )}
        <MobileNavItemText><Trans>Wallet</Trans></MobileNavItemText>
      </HighlightedNavBox>
    </button>
  );
};

export default ProfileWalletConnectionMobile;
