// Utils
import styled from "styled-components";
import { white } from "styles/colors";

interface ButtonI {
  overlayColor?: string;
}

export const Button = styled.button<ButtonI>`
  position: relative;
  width: 15rem;
  height: 19rem;
  display: flex;
  align-items: flex-end;
  transform-style: preserve-3d;
  color: ${ white };
  z-index: 1;

  ${ (props) =>
    props.overlayColor
      ? `&::after {
      position: absolute;
      bottom: 0;
      left: 50%;
      content: "";
      width: 100%;
      height: 90%;
      background: ${ props.overlayColor };
      z-index: 20;
      transform: skew(-8deg) translateX(-50%) translateY(0.1rem);
      transition: 0.4s linear;

      @media only screen and (max-width: 767.9px) {
        transform: translateX(-50%) translateY(0.1rem);
        border-radius: 1rem;
      }
    } `
      : "" };

  img {
    -webkit-backface-visibility: hidden;
    -ms-transform: translateZ(0); /* IE 9 */
    -webkit-transform: translateZ(0); /* Chrome, Safari, Opera */
    transform: translateZ(0);
  }

  &:hover img {
    transform: scale(1.03) translateY(0.3rem) translateZ(0);
  }
`;
