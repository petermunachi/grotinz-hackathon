// Utils
import styled from "styled-components";
import { boulder, coolBlue,green } from "styles/colors";

interface CheckBoxI {
  checked: boolean;
  color?: string;
  boxShadow?: string;
}

export const HiddenCheckbox = styled.input`
  border: 0;
  clip: rect(0 0 0 0);
  clippath: inset(50%);
  height: 1px;
  margin: -1px;
  overflow: hidden;
  padding: 0;
  position: absolute;
  white-space: nowrap;
  width: 1px;
`;

export const StyledCheckbox = styled.div<CheckBoxI>`
  display: inline-block;
  width: 1rem;
  height: 1rem;
  background: ${ ({ checked, color }) =>
    checked && color === "red"
      ? "salmon"
      : checked && color === "green"
        ? green
        : checked && color === "yellow"
          ? coolBlue
          : boulder };
  border: none;
  border-radius: 3px;
  transition: all 150ms;

  ${ HiddenCheckbox }:focus + & {
    box-shadow: ${ ({ boxShadow }) => boxShadow };
  }

  & > svg {
    visibility: ${ ({ checked }) => (checked ? "visible" : "hidden") };
  }

  &:hover {
    background-color: ${ ({ checked, color }) =>
    !checked &&
    (color === "red"
      ? "rgba(250, 128, 114, 0.6)"
      : color === "green"
        ? "rgba(45, 200, 91, 0.6)"
        : color === "yellow"
          ? "rgba(255, 203, 1, 0.6)"
          : "rgba(116, 116, 116, 0.6)") };
  }
`;
