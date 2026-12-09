import { shallowEqual } from "react-redux";
import { useAppSelector } from "redux/store";
import { useAccount } from "wagmi";

import BetStateSteps from "components/betPage/shared/BettingBox/shared/BetStateSteps";

import BetBy from "../shared/BetBy";
import * as SC from "../shared/StyledComponents";
import TimeRemaining from "../shared/TimeRemaining";

const BetCreatorSetResultHeader = () => {
  const { tResultSetMax, reason, ownerId } = useAppSelector((state) => {
    const { virtualMarket, betState } = state.betPageReducer;
    return { tResultSetMax: virtualMarket?.tResultSetMax, ownerId: virtualMarket?.owner.id, reason: betState?.reason };
  }, shallowEqual);

  const { address } = useAccount();
  const isUserBetCreator = address?.toLowerCase() == ownerId;

  return (
    <>
      <SC.Header>
        <BetBy isEnded />
        {tResultSetMax ? (
          <TimeRemaining endTime={Number(tResultSetMax)} format="second" title="Input result within" />
        ) : (
          ""
        )}
      </SC.Header>
      <SC.HeaderTitle>
        <BetStateSteps currentStep={2} />
        <SC.Title>{!isUserBetCreator || !address ? reason : ""}</SC.Title>
      </SC.HeaderTitle>
    </>
  );
};

export default BetCreatorSetResultHeader;
