import React from "react";
import { Trans } from "@lingui/react/macro";

import MenuIcon from "components/icons/MenuIcon";
import MobileModal from "components/shared/Modals/MobileModal";

import MenuDropDown from "../../shared/Menu/MenuDropDown";

import HighlightedNavBox from "./HighlightedNavBox";
import MobileNavItemText from "./MobileNavItemText";

interface PropsI {
  isModalOpen: boolean;
  setIsModalOpen: () => void;
}

const MenuMobile = ({ isModalOpen, setIsModalOpen }: PropsI) => {
  return (
    <>
      <button className="relative mx-auto h-full w-full" onClick={setIsModalOpen}>
        <HighlightedNavBox isActive={isModalOpen}>
          <MenuIcon isShown={isModalOpen} />
          <MobileNavItemText>
            <Trans>Menu</Trans>
          </MobileNavItemText>
        </HighlightedNavBox>
      </button>
      <MobileModal header="Menu" isOpen={isModalOpen} setIsOpen={setIsModalOpen} className="px-0 pt-5">
        <MenuDropDown handleClose={setIsModalOpen} />
      </MobileModal>
    </>
  );
};

export default MenuMobile;
