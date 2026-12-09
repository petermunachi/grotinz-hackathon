import styled from "styled-components";
import { venus } from "styles/colors";

export const Title = styled.h6`
  font-size: 1rem;
  width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

export const SubTitle = styled.p`
  font-size: 0.75rem;
  color: ${ venus };
  margin-top: 0.5rem;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;
