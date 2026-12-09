import React, { useEffect, useRef, useState } from "react";
import ReactDOM from "react-dom";
import { usePopper } from "react-popper";
import { CSSTransition } from "react-transition-group";
import { Placement } from "@popperjs/core";
import useComponentVisible from "hooks/useComponentVisible";
import useResponsive from "hooks/useResponsive";
import styled from "styled-components";
import { lightGray } from "styles/colors";

export type VoidFunctionT = () => void;

const SCArrow = styled.div`
  position: absolute;
  width: 8px;
  height: 8px;
  visibility: hidden;

  &::before {
    content: "";
    position: absolute;
    width: 8px;
    height: 8px;
    transform: rotate(45deg);
    background: white;
    visibility: visible;
  }
`;

interface SCPopupWrapperI {
  hasPortal?: boolean;
}

const SCPopupWrapper = styled.div<SCPopupWrapperI>`
  &[data-popper-placement^="top"] ${ SCArrow } {
    bottom: -4px;

    &::before {
      left: 0;
      border-right: 1px solid ${ lightGray };
      border-bottom: 1px solid ${ lightGray };
    }
  }

  &[data-popper-placement^="bottom"] ${ SCArrow } {
    top: -4px;

    &::before {
      left: 0;
      border-left: 1px solid ${ lightGray };
      border-top: 1px solid ${ lightGray };
    }
  }

  &[data-popper-placement^="left"] ${ SCArrow } {
    right: ${ ({ hasPortal }) => (hasPortal ? "-4px" : "-8px") };

    &::before {
      left: ${ ({ hasPortal }) => (hasPortal ? "0" : "-4px") };
      border-right: 1px solid ${ lightGray };
      border-top: 1px solid ${ lightGray };
    }
  }

  &[data-popper-placement^="right"] ${ SCArrow } {
    left: ${ ({ hasPortal }) => (hasPortal ? "-4px" : "-8px") };

    &::before {
      right: ${ ({ hasPortal }) => (hasPortal ? "0" : "-4px") };
      border-left: 1px solid ${ lightGray };
      border-bottom: 1px solid ${ lightGray };
    }
  }
`;

interface PropsI {
  children: React.ReactNode | any;
  buttonChildren: React.ReactNode | any;
  onOpen?: () => void;
  onClose?: () => void;
  placement?: Placement;
  hasArrow?: boolean;
  isShownByClick?: boolean;
  hasPortal?: boolean;
  buttonClassName?: string;
  wrapperClassName?: string;
  modalClassName?: string;
  popperClassName?: string;
  arrowClassName?: string;
  transitionClassName?: string;
  cssTransitionProps?: {
    [key: string]: any;
  };
}

interface PopperWrapperI {
  children: React.ReactNode | any;
  hasPortal?: boolean;
}

const PopperWrapper = ({ children, hasPortal }: PopperWrapperI) => {
  if (hasPortal) return ReactDOM.createPortal(children, document.body);
  else return children;
};

const PopperModal = ({
  children,
  buttonClassName = "",
  wrapperClassName = "",
  modalClassName = "",
  popperClassName = "",
  arrowClassName = "",
  transitionClassName = "global-drop-down",
  onOpen,
  onClose,
  buttonChildren,
  isShownByClick,
  hasArrow,
  hasPortal,
  placement = "auto",
  cssTransitionProps,
}: PropsI) => {
  const [referenceElement, setReferenceElement] = useState<HTMLButtonElement | null>(null);
  const [popperElement, setPopperElement] = useState<HTMLDivElement | null>(null);
  const [arrowElement, setArrowElement] = useState<HTMLDivElement | null>(null);
  const nodeRef = useRef(null);
  const { isMobile } = useResponsive();

  const handleHideToolTip = () => {
    setIsShown(false);
    if (typeof onClose === "function") {
      onClose();
    }
  };

  const {
    ref,
    isComponentVisible: isShown,
    setIsComponentVisible: setIsShown,
  } = useComponentVisible({ cbFn: handleHideToolTip });

  const { styles, attributes, update } = usePopper(referenceElement, popperElement, {
    placement,
    strategy: hasPortal ? "fixed" : "absolute",
    modifiers: [
      {
        name: "offset",
        options: {
          offset: [0, 10],
        },
      },
      {
        name: "arrow",
        options: {
          element: arrowElement,
        },
      },
    ],
  });

  const handleShowToolTip = () => {
    if (!isMobile && !isShownByClick) setIsShown(true);
  };

  const handleMouseLeave = () => {
    if (!isMobile && !isShownByClick) handleHideToolTip();
  };

  const handleToggleToolTip = () => {
    if (isMobile || isShownByClick) {
      if (isShown) handleHideToolTip();
      else setIsShown(true);
    }
  };

  useEffect(() => {
    if (isShown && onOpen) onOpen();
    if (update) update();
  }, [isShown]);

  return (
    <div ref={ref} className={`relative flex items-center justify-center ${ wrapperClassName }`}>
      <button
        ref={setReferenceElement}
        type="button"
        className={`relative ${ buttonClassName }`}
        onMouseOver={handleShowToolTip}
        onMouseLeave={handleMouseLeave}
        onClick={handleToggleToolTip}
        aria-describedby="tooltip"
      >
        {React.cloneElement(buttonChildren, { isShown })}
      </button>
      <CSSTransition
        in={isShown}
        timeout={300}
        classNames={transitionClassName}
        component={null}
        nodeRef={nodeRef}
        {...cssTransitionProps}
      >
        <PopperWrapper hasPortal={hasPortal}>
          <SCPopupWrapper
            ref={setPopperElement}
            style={styles.popper}
            {...attributes.popper}
            role="tooltip"
            className={`z-40 w-fit max-w-full ${ popperClassName }`}
            hasPortal={hasPortal}
          >
            <div ref={nodeRef} className="max-w-full">
              <div className={`relative w-fit max-w-full ${ modalClassName }`}>
                {children(handleHideToolTip, isShown)}
              </div>
              {hasArrow && <SCArrow ref={setArrowElement} style={styles.arrow} className={arrowClassName} />}
            </div>
          </SCPopupWrapper>
        </PopperWrapper>
      </CSSTransition>
    </div>
  );
};

export default PopperModal;
