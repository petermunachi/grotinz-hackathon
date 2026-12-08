import React from "react";
import { shallowEqual } from "react-redux";
import { Trans } from "@lingui/react/macro";
import { useAppSelector } from "redux/store";
import styled from "styled-components";
import { gunmetal, white } from "styles/colors";

const SCText = styled.p`
  padding: 0.8rem 0.625rem;
  font-size: 0.75rem;
  width: fit-content;
  background-color: ${gunmetal};
  color: ${white};
  border-radius: 0.5rem;
  white-space: nowrap;
`;

const BetMinMax = () => {
  const { min, max } = useAppSelector((state) => {
    const { optionalMinCommitmentAmount: min, optionalMaxCommitmentAmount: max } =
      state.betPageReducer.virtualMarket || {};
    return { min, max };
  }, shallowEqual);

  if (!min && !max) return <></>;

  return (
    <div className="flex items-center justify-end gap-3">
      {min ? <SCText><Trans>Min {min}</Trans></SCText> : ""}
      {max ? <SCText><Trans>Max {max}</Trans></SCText> : ""}
    </div>
  );
};

export default BetMinMax;
