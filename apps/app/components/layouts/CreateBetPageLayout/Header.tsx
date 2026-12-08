import React, { useEffect, useState } from "react";
import { useLingui } from "@lingui/react/macro";
import useResponsive from "hooks/useResponsive";
import { useAppDispatch, useAppSelector } from "redux/store";
import { isCorrectNetwork } from "utils/helpers";
import SwiperCore from "swiper";
import { Swiper, SwiperSlide } from "swiper/react";
import { useAccount } from "wagmi";

import { setStep } from "../../createBetPage/ducks";

enum CreateBetStepsEnum {
  CONNECT_WALLET = "connect a wallet",
  CHOOSE_CATEGORY = "Choose a category",
  EVENT_INFORMATION = "event information",
  BET_OPTION_DETAILS = "bet option details",
  BET_DETAILS = "bet details",
  OTHER = "other",
}
const Header = () => {
  const {t} = useLingui();

  const stepLabels = {
    [CreateBetStepsEnum.CONNECT_WALLET]: t`Connect a wallet`,
    [CreateBetStepsEnum.CHOOSE_CATEGORY]: t`Choose a category`,
    [CreateBetStepsEnum.EVENT_INFORMATION]: t`Event information`,
    [CreateBetStepsEnum.BET_OPTION_DETAILS]: t`Bet option details`,
    [CreateBetStepsEnum.BET_DETAILS]: t`Bet details`,
    [CreateBetStepsEnum.OTHER]: t`Other`,
  };

  const CreateBetStepsArray = Object.entries(stepLabels).map(([label], index) => ({
    title: label,
    step: index,
  }));

  const { isConnected, chainId } = useAccount();
  const { isMobile } = useResponsive();
  const currentStep = useAppSelector((state) => state.createBetReducer?.step);
  const dispatch = useAppDispatch();
  const [swiper, setSwiper] = useState<SwiperCore | null>(null);

  function handleGoToStep (step: number) {
    if (!isConnected || !isCorrectNetwork(chainId)) return;
    if (currentStep > step) dispatch(setStep(step));
  }

  useEffect(() => {
    if ((currentStep || currentStep === 0) && swiper) swiper.slideTo(currentStep, 1000);
  }, [currentStep, swiper]);

  useEffect(() => {
    if (!isConnected) dispatch(setStep(0));
  }, [isConnected]);


  return (
    <header
      className="sticky top-0 z-100 mx-auto flex w-full flex-col items-center pb-8
      pt-4 backdrop-blur-sm md:top-[5.5rem] md:max-w-[60rem]"
    >
      <Swiper
        slidesPerView={isMobile ? 1 : 3}
        spaceBetween={0}
        centeredSlides
        className="mySwiper w-full"
        onSwiper={setSwiper}
        noSwiping
        scrollbar={{ draggable: false }}
        allowTouchMove={false}
      >
        {CreateBetStepsArray.map(({ title, step }) => (
          <SwiperSlide key={title}>
            {({ isActive }) => (
              <button
                type="button"
                onClick={() => handleGoToStep(step)}
                className={`mx-auto flex h-16 items-center justify-center lg:p-6 font-bold uppercase text-deepGray
                 ${ isActive ? "text-2xl" : "text-base text-opacity-50" }
                 ${ currentStep > step && currentStep > 0
                    ? "cursor-pointer transition hover:text-opacity-75"
                    : "cursor-default"
                  }
                 `}
              >
                {title}
              </button>
            )}
          </SwiperSlide>
        ))}
      </Swiper>
      <div className="mx-auto flex w-56 items-center justify-between md:mt-6">
        {CreateBetStepsArray.map(({ step }) => {
          const isStepActive = currentStep >= step + 1;
          const isStepSemiActive = currentStep === step;
          return (
            <div
              key={step}
              className={`h-1 w-8 transition-all
                          ${ isStepActive || isStepSemiActive ? "bg-coolBlue" : "bg-white" }
                          ${ isStepActive ? "" : "opacity-50" }`}
            />
          );
        })}
      </div>
    </header>
  );
};

export default Header;
