import React, { ReactElement, useEffect } from "react";
import { CSSTransition } from "react-transition-group";
import useBodyScrollDisable from "hooks/useBodyScrollLock";

import Portal from "../Portal";

import DarkBackground from "./shared/DarkBackground";
import ModalHeader from "./shared/ModalHeader";

interface PropsI {
  children: React.ReactNode;
  isOpen: boolean;
  handleGoBack?: () => void;
  onClose?: () => void;
  header?: string | React.ReactNode;
  className?: string;
  bodyClassName?: string;
  isDark?: boolean;
  hasHeader?: boolean;
  hasHeaderImage?: string;
  zIndex?: `z-${ number }` | `z-[${ number }]`;
}

interface FirstPropsI extends PropsI {
  setIsOpen: React.Dispatch<React.SetStateAction<boolean>>;
  handleClose?: () => void;
}

interface SecondPropsI extends PropsI {
  setIsOpen?: React.Dispatch<React.SetStateAction<boolean>>;
  handleClose: () => void;
}

export type DesktopModalPropsT = FirstPropsI | SecondPropsI;

interface ModalPropsI {
  handleCloseModal: () => void;
}

const Modal = ({
  children,
  className = "",
  bodyClassName = "",
  handleGoBack,
  onClose,
  header,
  isOpen,
  isDark,
  hasHeader = true,
  hasHeaderImage = "",
  handleCloseModal,
}: DesktopModalPropsT & ModalPropsI): ReactElement => {
  useBodyScrollDisable(isOpen);

  useEffect(() => {
    return () => {
      if (onClose && !isOpen) {
        setTimeout(() => {
          onClose();
        }, 1000);
      }
    };
  }, [isOpen]);

  return (
    <section
      className={`fixed left-1/2 top-1/2 flex h-fit max-h-[90%] w-full max-w-[90%] -translate-x-1/2
                  -translate-y-1/2 flex-col overflow-hidden rounded-2xl
                  border ${ isDark ? "border-darkGray bg-mirage" : "border-lightGray bg-white" }
                  ${ className }`}
    >
      {hasHeader || hasHeaderImage ? (
        <ModalHeader
          isDark={isDark}
          header={header}
          handleCloseModal={handleCloseModal}
          handleGoBack={handleGoBack}
          hasHeaderImage={hasHeaderImage ? hasHeaderImage : ""}
        />
      ) : (
        ""
      )}
      <div
        className={`relative overflow-y-auto overflow-x-hidden px-5
                   ${ header ? "mt-6 pb-8" : "py-8" } ${ bodyClassName }`}
      >
        {children}
      </div>
    </section>
  );
};

const FullLayoutModal = (props: DesktopModalPropsT): ReactElement => {
  const { isOpen, setIsOpen, handleClose, zIndex = "z-1001" } = props;

  const handleCloseModal = () => {
    if (setIsOpen) setIsOpen(false);
    if (handleClose) handleClose();
  };

  return (
    <>
      <DarkBackground isOpen={isOpen} zIndex={zIndex} onClick={handleCloseModal} />
      <CSSTransition in={isOpen} timeout={400} unmountOnExit classNames="global-appear">
        <Portal className={[zIndex]}>
          <Modal handleCloseModal={handleCloseModal} {...props} />
        </Portal>
      </CSSTransition>
    </>
  );
};

export default FullLayoutModal;
