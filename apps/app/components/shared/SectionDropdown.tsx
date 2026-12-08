import React from "react";
import { FaChevronDown } from "react-icons/fa";
import { CSSTransition } from "react-transition-group";
import styled, { css, keyframes } from "styled-components";

const transitionAnimation = keyframes`
  0% {
    left: 0;
    transform: translate(0, -50%);
  }

  100% {
    left: 50%;
    transform: translate(-50%, -50%);
  }
`;

const reverseTransitionAnimation = keyframes`
  0% {
    left: 50%;
    transform: translate(-50%, -50%);
  }

  100% {
    left: 0;
    transform: translate(0, -50%);
  }
`;

const typingAnimation = keyframes`
  from {
    max-width: 0;
  }

  to {
    max-width: 100%;
  }
`;

interface SCAccordionButtonI {
  isOpen: boolean;
}

const SCAccordionButton = styled.button<SCAccordionButtonI>`
  ${ ({ isOpen }) =>
    isOpen
      ? css`
          p {
            animation: ${ typingAnimation } 0.8s forwards;
            margin-left: 0.5rem;
          }
        `
      : css`
          &:hover p {
            animation: ${ typingAnimation } 0.8s forwards;
            margin-left: 0.5rem;
          }
        `}
`;

const SCAccordionHeader = styled.div<SCAccordionButtonI>`
  ${ ({ isOpen }) =>
    isOpen
      ? css`
          animation: ${ transitionAnimation } 0.4s forwards;
        `
      : css`
          animation: ${ reverseTransitionAnimation } 0.4s forwards;
        `}
`;

interface PropsI {
  children: React.ReactNode;
  isOpen: boolean;
  handleToggle?: () => void;
  title?: string;
  hashtag?: string;
  contentClassName?: string;
}

const SectionDropdown = ({
  children,
  title = "",
  hashtag = "",
  contentClassName = "",
  isOpen = false,
  handleToggle,
}: PropsI) => {

  return (
    <section
      id={title}
      className="mx-auto my-4 max-h-[100rem] overflow-hidden rounded-lg border-2 border-coolBlue/50
                 bg-mirage/30 text-center text-white transition-all"
    >
      {
        title ? (
          <header>
            <SCAccordionButton
              className={`relative h-20 w-full whitespace-nowrap px-8 py-6 text-xl md:text-2xl
                     ${ Boolean(handleToggle) ? "cursor-pointer" : "cursor-default" }`}
              onClick={handleToggle}
              isOpen={isOpen}
              disabled={!Boolean(handleToggle)}
            >
              <div className="relative h-full w-full">
                <SCAccordionHeader
                  className={`absolute top-1/2 flex -translate-y-1/2 items-center transition-all
                         ${ isOpen ? "left-1/2 -translate-x-1/2" : "left-0" }`}
                  isOpen={isOpen}
                >
                  <h2 className="overflow-hidden text-ellipsis font-bold">{title}</h2>
                  {
                    hashtag ?
                      <p className="hidden max-w-0 overflow-hidden font-bold text-coolBlue md:block">#{hashtag}</p>
                      : ""
                  }
                </SCAccordionHeader>
              </div>
              {
                handleToggle ?
                  <FaChevronDown
                    color="white"
                    size={20}
                    className={`absolute right-8 top-1/2 -translate-y-1/2 translate-x-1/2 transition-all ${ isOpen ? "rotate-180" : "rotate-0"
                      } `}
                  />
                  : ""
              }
            </SCAccordionButton>
          </header>
        ) : ""
      }
      <CSSTransition
        in={isOpen}
        timeout={500}
        classNames="global-accordion"
        mountOnEnter
      >
        <section className={`px-6 transition-all ${ isOpen ? "py-6" : "" } ${ contentClassName }`}>
          {children}
        </section>
      </CSSTransition>
    </section>
  );
};

export default SectionDropdown;
