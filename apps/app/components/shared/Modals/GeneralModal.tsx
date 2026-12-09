import React from "react";
import useResponsive from "hooks/useResponsive";

import FullLayoutModal, { DesktopModalPropsT } from "./FullLayoutModal";
import MobileModal, { ModalPropsT } from "./MobileModal";

const GeneralModal = ({ children, ...rest }: ModalPropsT & DesktopModalPropsT) => {
  const { isMobile } = useResponsive();

  if (isMobile) {
    return <MobileModal {...rest}>{children}</MobileModal>;
  } else {
    return <FullLayoutModal {...rest}>{children}</FullLayoutModal>;
  }
};

export default GeneralModal;
