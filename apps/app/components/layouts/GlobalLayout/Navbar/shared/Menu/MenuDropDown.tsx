import React, { useMemo } from "react";
// import { shallowEqual } from "react-redux";
// import useInstallPWA from "hooks/useInstallPWA";
import { useRouter } from "next/router";
// import { useAppDispatch, useAppSelector } from "redux/store";
// import { getUserBrowser, isInStandaloneMode } from "utils/helpers";
// import { UserBrowser } from "utils/types.type";
import { useAccount } from "wagmi";

// import { webAppReducerActions } from "components/ducks";
import { VoidFunctionT } from "components/shared/Modals/PopperModal";

// import IOSChromeModal from "components/shared/PWA/IOSChromeModal";
// import SafariModal from "components/shared/PWA/SafariModal";
// import InstallPWAButton from "./InstallPWAButton";
import ListItem from "./ListItem";
import profileLinks from "./MenuLinks";

interface PropsI {
  handleClose: VoidFunctionT;
}

const MenuDropDown = ({ handleClose }: PropsI) => {
  const { address, isConnected, chainId } = useAccount();
  // const { handleInstallPWA, deferredPrompt } = useInstallPWA();
  const { pathname } = useRouter();

  // const { isShowPwaModal, showIosChromePwaModal } = useAppSelector((state) => {
  //   const { isShowPwaModal, showIosChromePwaModal } = state.webAppReducer;
  //   return { isShowPwaModal, showIosChromePwaModal };
  // }, shallowEqual);

  // const dispatch = useAppDispatch();
  // const browser = getUserBrowser();

  // const handleOpenPWAModal = () => {
  //   if (browser === UserBrowser.IOS_CHROME) dispatch(webAppReducerActions.setShowIosChromePwaModal(true));
  //   else dispatch(webAppReducerActions.setShowPwaModal(true));
  // };

  const links = useMemo(
    () => profileLinks.map((link) => (
      <ListItem
        key={link.title}
        link={link}
        handleClose={handleClose}
      />
    )),
    [isConnected, address, pathname, chainId]
  );

  // let renderPWAButton = <></>;
  // let renderSafariModal = <></>;

  // if (!isInStandaloneMode()) {
  //   if (browser === UserBrowser.SAFARI || browser === UserBrowser.IOS_CHROME) {
  //     renderPWAButton = <InstallPWAButton onClick={handleOpenPWAModal}>INSTALL Grotinz APP STEPS</InstallPWAButton>;
  //   } else if (deferredPrompt) {
  //     renderPWAButton = <InstallPWAButton onClick={handleInstallPWA}>INSTALL Grotinz APP</InstallPWAButton>;
  //   }

  //   if (browser === UserBrowser.SAFARI && isShowPwaModal) renderSafariModal = <SafariModal />;
  //   else if (browser === UserBrowser.IOS_CHROME && showIosChromePwaModal) renderSafariModal = <IOSChromeModal />;
  // }

  return (
    <>
      <nav className="w-full px-2 md:w-[14.6rem] md:px-0">
        <ul>{links}</ul>
      </nav>
      {/* {renderPWAButton} */}
      {/* {renderSafariModal} */}
    </>
  );
};

export default MenuDropDown;
