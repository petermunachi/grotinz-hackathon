import React, { ButtonHTMLAttributes, useEffect, useMemo, useState } from "react";
import { shallowEqual } from "react-redux";
import { useLingui } from "@lingui/react/macro";
import useResponsive from "hooks/useResponsive";
import { useAppDispatch, useAppSelector } from "redux/store";
import { getProvider } from "utils/getWalletProviders";
import { isCorrectNetwork, shortenAddress } from "utils/helpers";
import { WalletModalStagesEnum } from "utils/types.type";
import { useAccount } from "wagmi";

import { webAppReducerActions } from "components/ducks";
import BorderButton from "components/shared/Buttons/BorderButton";

export interface ConnectWalletPropsI extends ButtonHTMLAttributes<HTMLButtonElement> {
  className?: string;
}

const WalletButton = ({ className, ...rest }: ConnectWalletPropsI) => {
  const { address, isConnected, connector, chainId } = useAccount();
  
  const { isLg } = useResponsive();

  const { isCountryBlocked } =
    useAppSelector((state) => {
      const { isCountryBlocked } = state.webAppReducer;
      return {
        isCountryBlocked
      };
    }, shallowEqual);
    const {t} = useLingui();

  const [connectWalletText, setConnectWalletText] = useState< string>(t`Connect wallet`);

  const dispatch = useAppDispatch();

  useEffect(() => {
    if (isCountryBlocked) {
      dispatch(webAppReducerActions.setShowConnectWalletModal(false));
      setConnectWalletText(t`View Only Mode`);
      return;
    }
  }, [isCountryBlocked]);

  useEffect(() => {
    if (connector && address) setConnectWalletText(address);
    else setConnectWalletText(t`Connect wallet`);
  }, [address, connector]);

  const handleOpenWalletModal = () => {
    dispatch(webAppReducerActions.setShowConnectWalletModal(true));
    if (isConnected && isCorrectNetwork(chainId)) {
      dispatch(webAppReducerActions.setWalletModalStage(WalletModalStagesEnum.CONNECTED));
    }
  };

  const iconComponent = useMemo(() => {
    if (connector && getProvider(connector.id)) {
      return getProvider(connector.id).iconComponentFn("w-5 h-5 md:w-6 md:h-6");
    }
  }, [connector]);

  let renderWallet;
  if (isLg) {
    if (address && chainId && isConnected && isCorrectNetwork(chainId)) {
      renderWallet = (
        <>
        <p className="text-xs text-white">
          {iconComponent}
        </p>
          <p className="text-xs text-white">{shortenAddress(address)}</p>
        </>
      );
    } else renderWallet = shortenAddress(connectWalletText);
  } else {
    if (address && chainId && isConnected && isCorrectNetwork(chainId)) {
      renderWallet = (
        <>
          {iconComponent}
          <p className="text-xs text-white lg:block">{shortenAddress(address)}</p>
        </>
      );
    } else {
      renderWallet = shortenAddress(connectWalletText);
    };
  }

  return (
    <BorderButton
      type="button"
      className={`relative z-20 lg:w-full lg:!min-w-[3.5rem] flex items-center justify-center !rounded-full
                  gap-2 !py-2 px-3 lg:px-4 text-center !font-bold !text-white hover:!brightness-110 !bg-[#1E1E1E]
                  uppercase ${ className }`}
      onClick={handleOpenWalletModal}
      {...rest}
    >
      {renderWallet}
    </BorderButton>
  );
};

export default WalletButton;
