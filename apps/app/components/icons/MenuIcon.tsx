import React from "react";
import styled from "styled-components";

interface SCButtonI {
  isActive: boolean;
}

const SCButton = styled.button<SCButtonI>`
  cursor: pointer;
  -webkit-tap-highlight-color: black;
  transition: transform 400ms;
  user-select: none;

  @media only screen and (max-width: 767.9px) {
    transform: translateY(-0.5rem);
  }

  .line {
    fill: none;
    transition: stroke-dasharray 400ms, stroke-dashoffset 400ms;
    stroke: black;
    stroke-width: 5.5;
    stroke-linecap: round;
  }

  .top {
    stroke-dasharray: 40 160;
    transform-origin: 50%;
  }
  .middle {
    stroke-dasharray: 40 142;
    transform-origin: 50%;
    transition: transform 400ms;
  }
  .bottom {
    stroke-dasharray: 40 85;
    transform-origin: 50%;
    transition: transform 400ms, stroke-dashoffset 400ms;
  }

  ${ (props) =>
    props.isActive
      ? `
    transform: rotate(45deg);

    @media only screen and (max-width: 767.9px) {
      transform: translateY(-0.5rem) rotate(45deg);
    }

    transform-origin: 50%;

    .top {
      stroke-dashoffset: -64px;
    }
    .middle {
      //stroke-dashoffset: -20px;
      transform: rotate(90deg);
    }
    .bottom {
      stroke-dashoffset: -64px;
    }
  `
      : `
  `}
`;

interface PropsI {
  isShown: boolean;
}

const MenuIcon = ({ isShown }: PropsI) => {
  return (
    <SCButton isActive={isShown}>
      <svg className="!h-12 !w-12" viewBox="0 0 100 100">
        <path
          className="line top"
          d="m 30,33 h 40 c 3.722839,0 7.5,3.126468 7.5,8.578427 0,5.451959 -2.727029,8.421573 -7.5,8.421573 h -20"
        />
        <path className="line middle" d="m 30,50 h 40" />
        <path
          className="line bottom"
          d="m 70,67 h -40 c 0,0 -7.5,-0.802118 -7.5,-8.365747 0,-7.563629 7.5,-8.634253 7.5,-8.634253 h 20"
        />
      </svg>
    </SCButton>
  );
};

export default MenuIcon;
