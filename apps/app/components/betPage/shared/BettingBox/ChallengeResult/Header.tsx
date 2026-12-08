import { shallowEqual } from "react-redux";
import { useAppSelector } from "redux/store";

import ResolverReceiptBanner from "../ResolverReceiptBanner";
import BetBy from "../shared/BetBy";
import BetStateSteps from "../shared/BetStateSteps";
import * as SC from "../shared/StyledComponents";
import TimeRemaining from "../shared/TimeRemaining";

const ChallengeBetResultHeader = () => {
  const { tResultChallengeMax, reason, winningBetTitle } = useAppSelector((state) => {
    const { virtualMarket, betState, winningBet } = state.betPageReducer;
    return {
      tResultChallengeMax: virtualMarket?.tResultChallengeMax,
      reason: betState?.reason,
      winningBetTitle: winningBet?.title,
    };
  }, shallowEqual);

  return (
    <>
      <SC.Header>
        <BetBy isEnded />
        {tResultChallengeMax ? (
          <TimeRemaining endTime={Number(tResultChallengeMax)} format="second" title="Challenge time left" />
        ) : (
          ""
        )}
      </SC.Header>
      <SC.HeaderTitle>
        <BetStateSteps currentStep={2} />
        <SC.Title>{reason}</SC.Title>
        {winningBetTitle ? (
          <p className="mt-4 text-center text-base text-deepGray">{`The outcome is: ${ winningBetTitle }`}</p>
        ) : (
          ""
        )}
        <ResolverReceiptBanner />
      </SC.HeaderTitle>
    </>
  );
};

export default ChallengeBetResultHeader;
