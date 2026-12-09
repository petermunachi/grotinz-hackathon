import React, { ReactElement } from "react";
import { CSSTransition } from "react-transition-group";

import Portal from "../../Portal";

interface PropsI {
  isOpen: boolean;
  zIndex?: string;
  className?: string;
  onClick?: VoidFunction;
}

const DarkBackground = ({ isOpen, zIndex = "z-1001", className = "", onClick = () => "" }: PropsI): ReactElement => {
  return (
    <CSSTransition in={isOpen} timeout={400} mountOnEnter={false} unmountOnExit classNames="global-appear">
      <Portal className={[zIndex, "w-full", "h-full"]}>
        <div
          className={`absolute left-0 top-0 h-screen w-screen bg-black bg-opacity-20 backdrop-blur-sm ${ className }`}
          onClick={onClick}
        />
      </Portal>
    </CSSTransition>
  );
};

export default DarkBackground;
