import React, { useEffect, useState } from "react";
import useBodyScrollDisable from "hooks/useBodyScrollLock";
import useGetPage from "hooks/useGetPage";
import { useAppDispatch, useAppSelector } from "redux/store";

import { webAppReducerActions } from "components/ducks";
import BetListFilter from "components/layouts/BetListLayout/betList/THead/Filter";
import { IndexableI } from "components/shared/Types.type";

import HelpPageMobileNavbar from "./HelpPageMobileNavbar";
import LogoLink from "./LogoLinkMobile";
import MenuMobile from "./MenuMobile";
import Notifications from "./NotificationsMobile";
import ProfileWalletConnectionMobile from "./WalletMobile";

const Li = ({ children, onClick = () => "" }: { children: React.ReactNode; onClick?: () => void; }) => {
  return (
    <li className="relative flex h-full w-full items-center justify-center" onClick={onClick}>
      {children}
    </li>
  );
};

interface MobileModalOpenI {
  wallet: boolean;
  notifications: boolean;
  menu: boolean;
}

const initialMobileNavModalOpen = {
  wallet: false,
  notifications: false,
  menu: false,
};

const MobileNavbarFooter = () => {
  const isShowConnectWalletModal = useAppSelector((state) => state.webAppReducer.isShowConnectWalletModal);
  const [isMobileModalOpen, setIsMobileModalOpen] = useState<MobileModalOpenI>(initialMobileNavModalOpen);
  const { isBetsPlaced, isBetList, isOwnedBets } = useGetPage();

  useBodyScrollDisable(isMobileModalOpen.menu, isMobileModalOpen.notifications, isMobileModalOpen.wallet);

  const dispatch = useAppDispatch();

  const handleSetModalOpen = (section: keyof MobileModalOpenI) => {
    setIsMobileModalOpen((prevState) => ({
      ...initialMobileNavModalOpen,
      [section]: !(prevState as IndexableI)[section],
    }));
  };

  const handleClickOnLink = () => {
    setIsMobileModalOpen(initialMobileNavModalOpen);
    if (isShowConnectWalletModal) dispatch(webAppReducerActions.setShowConnectWalletModal(false));
  };

  useEffect(() => {
    if (isShowConnectWalletModal) setIsMobileModalOpen({ ...initialMobileNavModalOpen, wallet: true });
    else setIsMobileModalOpen((prevState) => ({ ...prevState, wallet: false }));
  }, [isShowConnectWalletModal]);

  useEffect(() => {
    if (isMobileModalOpen.notifications || isMobileModalOpen.menu)
      dispatch(webAppReducerActions.setShowConnectWalletModal(false));
  }, [isMobileModalOpen.menu, isMobileModalOpen.notifications]);

  return (
    <footer
      className="fixed bottom-0 left-0 z-1010 w-full border-t border-white/20
                 bg-white backdrop-blur-md backdrop-brightness-90 transition-all"
    >
      <ul className="relative grid h-20 grid-cols-5 items-center justify-between gap-2 px-2">
        <Li>
          <ProfileWalletConnectionMobile />
        </Li>
        <Li>
          <Notifications
            isModalOpen={isMobileModalOpen.notifications}
            setIsModalOpen={() => handleSetModalOpen("notifications")}
          />
        </Li>
        <Li onClick={handleClickOnLink}>
          <LogoLink />
        </Li>
        <Li onClick={handleClickOnLink}>
          {isBetsPlaced || isBetList || isOwnedBets ? <BetListFilter /> : <HelpPageMobileNavbar />}
        </Li>
        <Li>
          <MenuMobile isModalOpen={isMobileModalOpen.menu} setIsModalOpen={() => handleSetModalOpen("menu")} />
        </Li>
      </ul>
    </footer>
  );
};

export default MobileNavbarFooter;
