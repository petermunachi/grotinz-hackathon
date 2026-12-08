import React, { ReactElement, useEffect, useRef } from "react";
import { CSSTransition } from "react-transition-group";
import useBodyScrollDisable from "hooks/useBodyScrollLock";

import Portal from "../Portal";

import DarkBackground from "./shared/DarkBackground";
import ModalHeader from "./shared/ModalHeader";

interface PropsI {
  children: React.ReactNode | any;
  handleGoBack?: () => void;
  onClose?: () => void;
  isOpen: boolean;
  header?: string | React.ReactNode;
  className?: string;
  bodyClassName?: string;
  isDark?: boolean;
  headerClassName?: string;
  portalClassName?: string;
}

interface FirstPropsI extends PropsI {
  setIsOpen: React.Dispatch<React.SetStateAction<boolean>>;
  handleClose?: () => void;
}

interface SecondPropsI extends PropsI {
  handleClose: () => void;
  setIsOpen?: React.Dispatch<React.SetStateAction<boolean>>;
}

export type ModalPropsT = FirstPropsI | SecondPropsI;

interface ModalPropsI {
  handleCloseModal: () => void;
  handleGoBack?: () => void;
}

const Modal = ({
  children,
  className = "",
  bodyClassName = "",
  onClose,
  isOpen,
  header,
  isDark,
  handleCloseModal,
  handleGoBack,
  headerClassName = "",
}: ModalPropsT & ModalPropsI): ReactElement => {
  useBodyScrollDisable(isOpen);

  useEffect(() => {
    return () => {
      if (!isOpen && onClose) {
        setTimeout(() => {
          onClose();
        }, 1000);
      }
    };
  }, [isOpen]);

  return (
    <section
      className={`flex max-h-[calc(100vh_-_8rem)]
                  w-full flex-col overflow-y-auto overflow-x-hidden rounded-tl-2xl rounded-tr-2xl
                  border px-5 pb-2 pt-2 md:pb-8 ${ isDark ? "border-darkGray bg-mirage" : "border-lightGray bg-white" }
                  ${ className }`}
    >
      <ModalHeader
        isDark={isDark}
        header={header}
        className={headerClassName}
        handleCloseModal={handleCloseModal}
        handleGoBack={handleGoBack}
      />
      <div className={`relative overflow-y-auto overflow-x-hidden ${ header ? "py-6" : "" } ${ bodyClassName }`}>
        {children}
      </div>
    </section>
  );
};

const MobileModal = (props: ModalPropsT): ReactElement => {
  const { setIsOpen, handleClose, isOpen, portalClassName = "" } = props;
  useBodyScrollDisable(isOpen);
  const modalRef = useRef(null);

  const handleCloseModal = () => {
    if (setIsOpen) setIsOpen(false);
    if (handleClose) handleClose();
  };

  return (
    <>
      <DarkBackground isOpen={isOpen} zIndex={"z-950"} onClick={handleCloseModal} />
      <CSSTransition
        in={isOpen}
        timeout={300}
        mountOnEnter={false}
        unmountOnExit
        classNames="global-mobile-modal"
        nodeRef={modalRef}
      >
        <Portal className={["z-950", "bottom-0", "!top-auto", "w-full", portalClassName]}>
          <>
            <div ref={modalRef} className="absolute bottom-20 left-0 w-full">
              <Modal handleCloseModal={handleCloseModal} {...props} />
            </div>
          </>
        </Portal>
      </CSSTransition>
    </>
  );
};

export default MobileModal;
