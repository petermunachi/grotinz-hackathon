// Utils
import styled from "styled-components";
import { green } from "styles/colors";

interface StepContainerI {
  isActive: boolean;
}

interface CircleI {
  isActive?: boolean;
  isFailed?: boolean;
  isEmpty?: boolean;
}

export const StepContainer = styled.li<StepContainerI>`
  list-style-type: none;
  width: 25%;
  float: left;
  font-size: 0.625rem;
  position: relative;
  text-align: center;
  text-transform: uppercase;

  &:after {
    width: 100%;
    height: 2px;
    content: "";
    position: absolute;
    background-color: ${ (props) => (props.isActive ? green : "#D9D9D9") };
    top: 50%;
    left: -50%;
    transform: translateY(-50%);
    z-index: -1;
    background-color: ${ (props) => (props.isActive ? green : "#D9D9D9") };
  }

  &:first-child:after {
    content: none;
  }

  @media only screen and (max-width: 767.9px) {
    &:nth-child(even) > p {
      top: -1.25rem;
      bottom: inherit;
    }
  }
`;

export const Circle = styled.div<CircleI>`
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto;
  border-radius: 50%;
  position: relative;
  width: 0.75rem;
  height: 0.75rem;
  background-color: ${ (props) => (props.isEmpty ? "white" : props.isFailed ? "red" : props.isActive ? green : "#D9D9D9") };
`;
