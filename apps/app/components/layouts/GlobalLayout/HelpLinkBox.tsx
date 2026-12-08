import React, { useEffect, useState } from "react";
import { IoMdClose } from "react-icons/io";
import { shallowEqual } from "react-redux";
import { CSSTransition } from "react-transition-group";
import networkConfig from "config/networkConfig";
import { useEthersSigner } from "connectors/ethers";
import { BigNumber } from "ethers";
import { useErc20Balance } from "hooks/useErc20Balance";
import Link from "next/link";
import { useRouter } from "next/router";
import { useAppDispatch, useAppSelector } from "redux/store";
import { addNetwork } from "utils/chains";
import { isCorrectNetwork, polygonMainnet, polygonTestnet, ZERO } from "utils/helpers";
import { useAccount, useBalance } from "wagmi";

import { webAppReducerActions } from "components/ducks";

const Text = ({ children }: { children: React.ReactNode; }) => {
  return (
    <h6
      className="flex h-full w-full items-center justify-center px-5 text-center
                 text-xs !font-bold uppercase text-white transition-all md:text-sm"
    >
      {children}
    </h6>
  );
};

enum TextEnum {
  GET_STARTED = "Get started and place your bets in 2 easy steps",
  SWITCH_NETWORK = "Please switch to the Polygon mainnet by clicking here",
  GET_USDT = "Bets can be placed with $USDT. Get them here!",
  GET_MATIC = "You will need Matic to pay for gas (like ETH for Ethereum transactions)",
  READY_TO_START = "You're all set. Browse and place bets",
}

const { networkId } = networkConfig;

const unSupportedPages = ["/help"];

const HelpLinkBox = () => {
  const { address, isConnected, chainId } = useAccount();

  const signer = useEthersSigner();
  const isShowHelpLink = useAppSelector((state) => state.webAppReducer.isShowHelpLink);
  const dispatch = useAppDispatch();
  const router = useRouter();
  const isRightNetwork = isCorrectNetwork(chainId);
  const pathName = router.pathname;

  const [text, setText] = useState<TextEnum | null>(null);


  const handleClose = () => {
    dispatch(webAppReducerActions.setIsShowHelpLink(false));
    setText(null);
  };

  const { USDTAddress } = useAppSelector((state) => {
    const { USDTAddress } = state.webAppReducer;
    return {
      USDTAddress,
    };
  }, shallowEqual);

  const USDTBalance = useErc20Balance({
    address,
    token: USDTAddress as unknown as `0x${ string }`,
    chainId: networkConfig.networkId,
  });

  const maticBalance = useBalance({
    address,
    chainId: networkConfig.networkId,
  });

  const handleCheckWallet = () => {
    let newText = null;
    if (!address) newText = TextEnum.GET_STARTED;
    else if (networkId !== polygonMainnet && networkId !== polygonTestnet) {
      newText = TextEnum.GET_STARTED;
    } else if (isConnected && !isRightNetwork) newText = TextEnum.SWITCH_NETWORK;
    else if (isRightNetwork && USDTBalance.data && maticBalance.data) {
      const userMaticBalance = BigNumber.from(maticBalance.data.value);
      const userUSDTBalance = BigNumber.from(USDTBalance.data.value);

      if (userMaticBalance.eq(ZERO) && userUSDTBalance.eq(ZERO)) newText = TextEnum.GET_STARTED;
      else if (userUSDTBalance.eq(ZERO)) newText = TextEnum.GET_USDT;
      else if (userMaticBalance.eq(ZERO)) newText = TextEnum.GET_MATIC;
      else if (userMaticBalance.gt(ZERO) && userUSDTBalance.gt(ZERO)) newText = TextEnum.READY_TO_START;
      else newText = TextEnum.GET_STARTED;
    }
    setText(newText);
  };

  useEffect(() => {
    if (isShowHelpLink) {
      setTimeout(() => {
        handleCheckWallet();
      }, 5000);
    }
  }, []);

  useEffect(() => {
    if (isShowHelpLink) handleCheckWallet();
  }, [address, chainId, isConnected, pathName, signer, isRightNetwork]);
  // TODO: @petermunachi make the dependencies above less

  return (
    <CSSTransition
      in={isShowHelpLink && Boolean(text) && !unSupportedPages.includes(pathName)}
      timeout={500}
      classNames="help-link"
      mountOnEnter
      unmountOnExit
    >
      <section className="fixed left-0 bottom-20 z-949 w-full md:bottom-0 md:top-auto">
        <div className="relative h-10 w-full bg-coolBlue flex items-center justify-center">
          {text === TextEnum.SWITCH_NETWORK ? (
            <button type="button" onClick={() => addNetwork(networkId)}>
              <Text>{text}</Text>
            </button>
          ) : (
            <Link href="/help" className="block h-full w-full">
              <Text>{text === null ? TextEnum.GET_STARTED : text}</Text>
            </Link>
          )}

          <button
            className="absolute right-0 top-1/2 -translate-y-1/2 p-2 md:right-4"
            onClick={handleClose}
          >
            <IoMdClose
              className="opacity-50 transition-all hover:opacity-70"
              color="white"
              size={20}
            />
          </button>
        </div>
      </section>
    </CSSTransition>
  );
};

export default HelpLinkBox;
