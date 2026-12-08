// Utils
import styled from "styled-components";
import { brightGray, white } from "styles/colors";

export const Input = styled.input`
  color: ${ white };
  height: 3rem;
  width: 100%;
  background-color: ${ brightGray };
  border: none;
  border-radius: 0.375rem;
  padding: 1rem;
  font-size: 0.875rem;

  &::placeholder {
    color: rgba(255, 255, 255, 0.3);
  }

  &::-webkit-outer-spin-button,
  ::-webkit-inner-spin-button {
    /* display: none; <- Crashes Chrome on hover */
    -webkit-appearance: none;
    margin: 0; /* <-- Apparently some margin are still there even though it's hidden */
  }

  &[type="number"] {
    -moz-appearance: textfield; /* Firefox */
  }
`;

export const Textarea = styled.textarea`
  color: ${ white };
  height: 8rem;
  width: 100%;
  background-color: ${ brightGray };
  border: none;
  border-radius: 0.5rem;
  resize: none;
  padding: 1rem;
  font-size: 0.875rem;

  &::placeholder {
    color: rgba(255, 255, 255, 0.3);
  }
`;
