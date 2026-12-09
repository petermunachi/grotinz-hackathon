import React from "react";
import { shallowEqual } from "react-redux";
import Image from "next/legacy/image";
import { useAppDispatch, useAppSelector } from "redux/store";
import getImageUrl from "utils/getImageUrl";
import { getUserBrowser, isInStandaloneMode } from "utils/helpers";
import { UserBrowser } from "utils/types.type";

import { webAppReducerActions } from "components/ducks";

import BorderButton from "../Buttons/BorderButton";
import FullLayoutModal from "../Modals/FullLayoutModal";

const IOSChromeModal = () => {
  const dispatch = useAppDispatch();
  const browser = getUserBrowser();

  const { showIosChromePwaModal } = useAppSelector((state) => {
    const { showIosChromePwaModal } = state.webAppReducer;
    return { showIosChromePwaModal };
  }, shallowEqual);

  const handleClosePWAModal = () => {
    dispatch(webAppReducerActions.setShowIosChromePwaModal(false));
  };

  return (
    <>
      {browser === UserBrowser.IOS_CHROME && showIosChromePwaModal && !isInStandaloneMode() ? (
        <FullLayoutModal
          handleClose={handleClosePWAModal}
          isOpen={true}
          className="text-center md:max-w-[35rem]"
          header={<h2 className="text-center text-2xl font-bold">Grotinz App</h2>}
          bodyClassName="overflow-auto"
        >
          <div className="relative mx-auto h-16 w-16">
            <Image
              loading="eager"
              layout="fill"
              objectFit="contain"
              src={getImageUrl("/imgs/grotinz-logo.png", true)}
              alt="Grotinz LOGO"
            />
          </div>
          <p className="text-md md:text-md mx-auto mb-4 mt-4 max-w-[20rem] text-center opacity-80">
            Use Safari to download app & Connect your favourite wallet.
          </p>
          <BorderButton
            className="mx-auto h-10 max-w-[15rem] text-sm w-full"
            onClick={handleClosePWAModal}
          >
            Continue in browser
          </BorderButton>
        </FullLayoutModal>
      ) : null}
    </>
  );
};

export default IOSChromeModal;
