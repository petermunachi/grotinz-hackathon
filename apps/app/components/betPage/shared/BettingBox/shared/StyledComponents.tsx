import styled from "styled-components";
import { bgGray, white } from "styles/colors";

export const Container = styled.section`
  background: ${ bgGray };
  border-radius: 0.5rem;
  padding: 1.5rem;
  max-width: fit-content;
  margin: 3rem auto 0;
  width: 100%;
  max-width: 37.5rem;
  transition: all 0.4s ease-out;

  @media only screen and (max-width: 767.9px) {
    width: 100%;
    min-width: 100%;
    background: transparent;
    padding: 0;
    margin: 2rem auto;
  }
`;

export const Header = styled.header`
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 1.25rem;
  padding-bottom: 1.25rem;
  border-bottom: 1px solid #929292;
`;

export const Text = styled.p`
  font-size: 0.875rem;
  font-weight: 600 !important;
  color: ${ white };
`;

export const HeaderTitle = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  flex-direction: column;
  height: fit-content;
`;

export const Title = styled.h2`
  margin-top: 3rem;
  color: #1E1E1E;
  text-align: center;
  font-size: 1rem;
`;

export const Subtitle = styled.h3`
  color: black;
  text-align: center;
  font-size: 1.25rem;
`;
