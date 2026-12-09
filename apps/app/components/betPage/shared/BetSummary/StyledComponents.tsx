import styled from "styled-components";
import { deepGray,quaternary, white } from "styles/colors";

export const Tr = styled.tr`
  background-color: ${quaternary};
  width: 100%;
  display: grid;
  grid-template-columns: 12rem 4rem 1fr 1fr 1fr;
  gap: 1rem;

  &:nth-child(even) {
    background-color: ${white};
  }

  & > td,
  th {
    font-size: 0.875rem;
    padding: 1rem;
    white-space: nowrap;
    text-overflow: ellipsis;
    color: ${ deepGray };
    text-align: center;

    &:nth-child(2) {
      display: flex;
      justify-content: center;
      align-items: center;
    }
  }
`;
