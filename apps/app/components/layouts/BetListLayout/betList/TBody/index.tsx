import React, { useEffect, useRef, useState } from "react";
import { AiOutlineArrowUp } from "react-icons/ai";
import { CSSTransition } from "react-transition-group";

import BetListBody from "./BetListBody";


const TBody = () => {
  const [isShowScrollButton, setIsShowScrollButton] = useState<boolean>(false);
  const topOfList = useRef<HTMLTableRowElement>(null);

  useEffect(() => {
    document.addEventListener("scroll", () => {
      setIsShowScrollButton(window.scrollY > 200);
    });
  }, []);

  return (
    <>
      <tbody className="m-auto block h-full pt-4">
        <tr ref={topOfList}></tr>
        <BetListBody />
      </tbody>
      <CSSTransition in={isShowScrollButton} timeout={500} classNames="global-appear" unmountOnExit>
        <button
          type="button"
          className="fixed bottom-28 right-10 z-100 flex h-12 w-12 items-center translate-x-1/2
                      justify-center rounded-full bg-white/70 hover:bg-opacity-100 md:bottom-12"
          onClick={() => topOfList.current?.scrollIntoView({ block: "end" })}
        >
          <AiOutlineArrowUp size={20} color="black" />
        </button>
      </CSSTransition>
    </>
  );
};

export default TBody;
