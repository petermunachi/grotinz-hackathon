import React, { useEffect, useState } from "react";
import { shallowEqual } from "react-redux";
import { Trans } from "@lingui/react/macro";
import useInstallPWA from "hooks/useInstallPWA";
import Image from "next/legacy/image";
import { useAppDispatch, useAppSelector } from "redux/store";
import getImageUrl from "utils/getImageUrl";
import { getUserBrowser, isInStandaloneMode } from "utils/helpers";
import { UserBrowser } from "utils/types.type";

import { webAppReducerActions } from "components/ducks";
import FullLayoutModal from "components/shared/Modals/FullLayoutModal";

import IOSChromeModal from "./IOSChromeModal";
import PWADesktopInfo from "./PWADesktopInfo";
import PWAModalButtons from "./PWAModalButtons";
import SafariModal from "./SafariModal";

const PWA = () => {
  const { isShowPwaModal, showIosChromePwaModal } = useAppSelector((state) => {
    const { isShowPwaModal, showIosChromePwaModal } = state.webAppReducer;
    return { isShowPwaModal, showIosChromePwaModal };
  }, shallowEqual);
  const { deferredPrompt, isPwaInstallable } = useInstallPWA();

  const [showModal, setShowModal] = useState(false);
  const dispatch = useAppDispatch();
  const browser = getUserBrowser();

  const handleClosePWAModal = () => {
    if (browser === UserBrowser.IOS_CHROME) dispatch(webAppReducerActions.setShowIosChromePwaModal(false));
    else dispatch(webAppReducerActions.setShowPwaModal(false));
  };

  useEffect(() => {
    setShowModal(deferredPrompt && !isInStandaloneMode() && isShowPwaModal);
  }, [isShowPwaModal, isPwaInstallable, deferredPrompt]);

  if (browser === UserBrowser.SAFARI && isShowPwaModal && !isInStandaloneMode()) return <SafariModal />;
  if (browser === UserBrowser.IOS_CHROME && showIosChromePwaModal && !isInStandaloneMode()) return <IOSChromeModal />;

  return (
    <>
      {showModal ? (
        <FullLayoutModal
          handleClose={handleClosePWAModal}
          isOpen={true}
          className="text-center md:max-w-[35rem]"
          header={<h2 className="text-center text-2xl font-bold"><Trans>Grotinz App</Trans></h2>}
          bodyClassName="overflow-auto"
        >
          <div className="relative mx-auto h-16 w-16">
            <Image
              loading="eager"
              layout="fill"
              objectFit="contain"
              src={getImageUrl("/imgs/app-logo.webp", true)}
              alt="Grotinz LOGO"
            />
          </div>
          <>
            <p className="pt-4 text-center text-xl opacity-70 md:text-2xl">
              <Trans>
                Hey!
                <br />
                Would you like to install the app?
              </Trans>
            </p>
            <PWADesktopInfo />
            <PWAModalButtons />
          </>
        </FullLayoutModal>
      ) : null}
    </>
  );
};

export default PWA;
