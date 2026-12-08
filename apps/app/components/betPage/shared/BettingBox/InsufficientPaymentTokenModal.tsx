import React, { useRef, useState } from "react";
import { shallowEqual } from "react-redux";
import { CSSTransition, SwitchTransition } from "react-transition-group";
import { useAppDispatch, useAppSelector } from "redux/store";
import { paymentTokenLabel } from "utils/walletNetwork";

import { setIsShowPaymentTokenInsufficient } from "components/betPage/ducks";
import BorderButton from "components/shared/Buttons/BorderButton";
import CryptoPlatformModalContent from "components/shared/BuyMaticAndUSDT/CryptoPlatformModalContent";
import {CryptoPlatformI,CryptoPlatforms } from "components/shared/BuyMaticAndUSDT/cryptoPlatforms";
import GeneralModal from "components/shared/Modals/GeneralModal";

const InsufficientPaymentTokenModal = () => {
  const [chosenPlatform, setChosenPlatform] = useState<CryptoPlatformI | null>(null);
  const [isNext, setIsNext] = useState<boolean>(false);

  const { isShowPaymentTokenInsufficient, paymentToken } = useAppSelector((state) => {
    const { virtualMarket, isShowPaymentTokenInsufficient } = state.betPageReducer;
    return {
      paymentToken: virtualMarket?.paymentToken,
      isShowPaymentTokenInsufficient: isShowPaymentTokenInsufficient,
    };
  }, shallowEqual);
  const dispatch = useAppDispatch();

  const first = useRef(null);
  const second = useRef(null);
  const nodeRef = isNext ? first : second;

  const handleOnClick = (cryptoPlatform: CryptoPlatformI) => {
    setChosenPlatform(cryptoPlatform);
    setIsNext(true);
  };

  const handleGoBack = () => {
    setIsNext(false);
  };

  const handleCloseModal = () => {
    dispatch(setIsShowPaymentTokenInsufficient(false));
  };

  return (
    <GeneralModal
      isOpen={isShowPaymentTokenInsufficient}
      handleClose={handleCloseModal}
      className="md:w-96"
      header={`Insufficient ${paymentTokenLabel(paymentToken?.symbol, paymentToken?.address)}`}
      handleGoBack={isNext ? handleGoBack : undefined}
      bodyClassName="!overflow-hidden"
    >
      <SwitchTransition mode="out-in">
        <CSSTransition
          key={isNext ? "1" : "0"}
          nodeRef={nodeRef}
          addEndListener={(done: any) => {
            // @ts-ignore
            nodeRef.current.addEventListener("transitionend", done, false);
          }}
          classNames={isNext ? "fade-lr" : "fade-rl"}
          timeout={600}
        >
          {isNext ? (
            <div ref={nodeRef} className="h-full">
              <CryptoPlatformModalContent chosenPlatform={chosenPlatform} />
            </div>
          ) : (
            <div ref={nodeRef}>
              <p className="mb-8">
                It seems you need more {paymentTokenLabel(paymentToken?.symbol, paymentToken?.address)} to bet. Don&apos;t worry you can but from the links below.
              </p>
              <ul className="space-y-3">
                {CryptoPlatforms().map((cryptoPlatform) => (
                  <li key={cryptoPlatform.title} className="w-full">
                    <BorderButton
                      onClick={() => handleOnClick(cryptoPlatform)}
                    >
                      {cryptoPlatform.title}
                    </BorderButton>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </CSSTransition>
      </SwitchTransition>
    </GeneralModal>
  );
};

export default InsufficientPaymentTokenModal;
