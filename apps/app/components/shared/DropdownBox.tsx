import React, { ReactNode } from "react";
import { IoMdClose } from "react-icons/io";
import { Placement } from "@popperjs/core";

import PopperModal, { VoidFunctionT } from "./Modals/PopperModal";

interface ModalPropsI {
  children: React.ReactNode | any;
  handleClose: VoidFunctionT;
  header?: string;
  dropDownClassName?: string;
  bodyClassName?: string;
  hasCloseButton?: boolean;
  isWhite?: boolean;
}

const DropDown = ({
  children,
  header,
  handleClose,
  dropDownClassName = "",
  bodyClassName = "",
  hasCloseButton = true,
  isWhite,
}: ModalPropsI) => {

  const handleDropDownClose = (e: any) => {
    e.preventDefault();
    e.stopPropagation();
    handleClose();
  };

  return (
    <div
      className={`relative z-100 rounded-md border ${ isWhite ? "border-dark/40 bg-white" : "border-darkGray bg-snowWhite"
        }
                  py-4 transition-all ${ dropDownClassName }`}
    >
      {header ? (
        <>
          <header className="mb-4 flex items-center justify-between px-4">
            <p className={`text-xl uppercase ${ isWhite ? "" : "text-deepGray/50" }`}>{header}</p>
          </header>
          <hr className="mx-4 mb-4 opacity-30" />
        </>
      ) : (
        ""
      )}
      {hasCloseButton ? (
        <button
          type="button"
          className={`absolute right-4 top-4 z-100 rounded-full border p-1
                    ${ isWhite ? "border-dark/40 bg-white" : "border-white/20 bg-snowWhite" }`}
          onClick={handleDropDownClose}
        >
          <IoMdClose
            className="opacity-50 transition-all hover:opacity-70"
            color={isWhite ? "black" : "white"}
            size={20}
          />
        </button>
      ) : (
        ""
      )}
      <section
        className={`overflow-y-auto overflow-x-hidden ${ header ? "h-[calc(100%_-_4rem)]" : "h-full" } ${ bodyClassName }`}
      >
        {children(handleClose)}
      </section>
    </div>
  );
};

interface PropsI {
  children: React.ReactNode | any;
  buttonChildren: ReactNode;
  header?: string;
  buttonClassName?: string;
  bodyClassName?: string;
  wrapperClassName?: string;
  modalClassName?: string;
  dropDownClassName?: string;
  onOpen?: () => void;
  onClose?: () => void;
  placement?: Placement;
  hasCloseButton?: boolean;
  hasPortal?: boolean;
  isInitiallyMounted?: boolean;
  isWhite?: boolean;
  cssTransitionProps?: {
    [key: string]: any;
  };
}

const DropdownBox = ({
  children,
  header,
  buttonChildren,
  onOpen,
  onClose,
  dropDownClassName = "",
  bodyClassName = "",
  buttonClassName = "",
  wrapperClassName = "",
  modalClassName = "",
  placement,
  hasCloseButton,
  cssTransitionProps,
  hasPortal = false,
  isWhite,
}: PropsI) => {
  return (
    <PopperModal
      wrapperClassName={wrapperClassName}
      buttonClassName={`p-4 ${ buttonClassName }`}
      popperClassName={`${ hasPortal ? "" : "!w-full" } !min-w-fit`}
      modalClassName={`${ hasPortal ? "" : "!w-full" } ${ modalClassName }`}
      buttonChildren={buttonChildren}
      placement={placement}
      cssTransitionProps={{
        mountOnEnter: false,
        unmountOnExit: true,
        ...cssTransitionProps,
      }}
      hasPortal={hasPortal}
      isShownByClick
      onOpen={onOpen}
      onClose={onClose}
    >
      {(handleHideToolTip: VoidFunctionT) => (
        <DropDown
          header={header}
          dropDownClassName={dropDownClassName}
          bodyClassName={bodyClassName}
          handleClose={handleHideToolTip}
          hasCloseButton={hasCloseButton}
          isWhite={isWhite}
        >
          {children}
        </DropDown>
      )}
    </PopperModal>
  );
};

export default DropdownBox;
