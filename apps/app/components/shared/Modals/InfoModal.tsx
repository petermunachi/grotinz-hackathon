import { AiOutlineInfoCircle } from "react-icons/ai";
import { Placement } from "@popperjs/core";
import { boulder } from "styles/colors";
import { capitalizeFirstLetter } from "utils/helpers";

import PopperModal from "./PopperModal";

interface PropsI {
  children?: React.ReactNode;
  text: string;
  iconColor?: string;
  placement?: Placement;
  iconSize?: number;
  modalClassName?: string;
  textClassName?: string;
  toolTipClassName?: string;
  wrapperClassName?: string;
  popperClassName?: string;
  arrowClassName?: string;
  hasPortal?: boolean;
}

const InfoModal = ({
  children,
  text,
  iconColor = boulder,
  iconSize = 20,
  placement = "auto",
  modalClassName = "",
  textClassName = "",
  toolTipClassName = "",
  wrapperClassName = "",
  popperClassName = "",
  arrowClassName = "",
  hasPortal,
}: PropsI) => {
  let renderBody;
  if (children) renderBody = children;
  else {
    renderBody = <AiOutlineInfoCircle size={iconSize} color={iconColor} />;
  }

  return (
    <PopperModal
      buttonChildren={renderBody}
      buttonClassName={`flex cursor-help items-center ${ toolTipClassName }`}
      placement={placement}
      transitionClassName="global-popup"
      modalClassName={`w-64 md:max-w-[20rem] rounded-lg border border-lightGray bg-white py-3 px-6 drop-shadow-lg z-40
      ${ modalClassName }`}
      popperClassName={`!max-w-[60vw] min-w-fit z-40 ${ popperClassName }`}
      arrowClassName={`z-40 ${ arrowClassName }`}
      wrapperClassName={wrapperClassName}
      cssTransitionProps={{ unmountOnExit: true }}
      hasPortal={hasPortal}
      hasArrow
    >
      {() => <p className={`text-justify text-sm text-darkGray ${ textClassName }`}>{capitalizeFirstLetter(text)}</p>}
    </PopperModal>
  );
};

export default InfoModal;
