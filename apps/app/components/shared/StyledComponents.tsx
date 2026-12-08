// Utils
import styled from "styled-components";
import { boulder, brightGray, coolBlue,darkGray, mirage } from "styles/colors";

export const yellowButtonCss = `
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: ${ coolBlue };
  width: 100%;
  border: none;
  border-radius: 0.5rem;
  font-size: 0.875rem;
  text-transform: uppercase;
  font-weight: 600;
  padding: 0.5rem;
  transition: all 0.2s ease-out;
  color: black;

  &:active {
    box-shadow: 1px 0px 10px 0px ${ coolBlue };
  }
`;

export default `
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: transparent;
  border: none;
  color: ${ darkGray };
  border-radius: 0.5rem;
  font-size: 0.875rem;
`;

export const Wrapper = styled.section`
  width: 100%;
  margin: 0 auto;
  height: fit-content;
  border-radius: 0.75rem;
  padding: 1.25rem 2rem;
  background-color: ${ mirage };
  border: 1px solid ${ brightGray };

  @media only screen and (max-width: 767.9px) {
    padding: 1.25rem;
  }
`;

export const ModalContainer = styled.div`
  background-color: black;
  border-radius: 0.625rem;
  border: 1px ${ boulder } solid;
  padding: 0.625rem 1.5rem;
  overflow: auto;
  cursor: default;
`;
