import { shallowEqual } from "react-redux";
import { useAppSelector } from "redux/store";

import BetBy from "./shared/BetBy";
import BetStateSteps from "./shared/BetStateSteps";
import * as SC from "./shared/StyledComponents";
import TimeRemaining from "./shared/TimeRemaining";

const LaterResolvableBet = () => {
  const { reason, tResultSetMin } = useAppSelector((state) => {
    const { virtualMarket, betState } = state.betPageReducer;
    return { reason: betState?.reason, tResultSetMin: virtualMarket?.tResultSetMin };
  }, shallowEqual);

  return (
    <>
      <SC.Header>
        <BetBy isEnded />
        <TimeRemaining endTime={Number(tResultSetMin)} format="second" title="Result due in" />
      </SC.Header>
      <SC.HeaderTitle>
        <BetStateSteps currentStep={1} />
        <SC.Title>{reason}</SC.Title>
      </SC.HeaderTitle>
    </>
  );
};

export default LaterResolvableBet;
