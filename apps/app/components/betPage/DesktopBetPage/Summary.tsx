import { shallowEqual } from "react-redux";
import { Trans, useLingui } from "@lingui/react/macro";
import { useAppSelector } from "redux/store";
import { useAccount } from "wagmi";

import BetSummary from "components/betPage/shared/BetSummary";
import * as SC from "components/betPage/shared/StyledComponents";

import * as S from "./StyledComponents";

const Summary = () => {
  const { address } = useAccount();
  const {t} = useLingui();

  const { outcomes } = useAppSelector((state) => {
    const { virtualMarket } = state.betPageReducer;
    const { outcomes } = virtualMarket || {};
    return { outcomes };
  }, shallowEqual);

  const userOutcomeTimeSlots = outcomes
    ?.filter((outcome) => outcome.userOutcomes.length > 0)
    .flatMap((outcome) => outcome.userOutcomes)
    .filter((userOutcome) => {
      if (address) return userOutcome.user.id === address.toLowerCase();
      else return false;
    })
    .filter((userOutcome) => userOutcome.userOutcomeTimeslots.length > 0)
    .flatMap((userOutcome) => userOutcome.userOutcomeTimeslots)
    .sort((a, b) => Number(a.commitmentTimestamp) - Number(b.commitmentTimestamp));

  return (
    <SC.BoxWrapper>
      <S.Title>
        <Trans>Bet Summary</Trans>
      </S.Title>
      {userOutcomeTimeSlots && userOutcomeTimeSlots?.length > 0 && <BetSummary title={t`Bets Placed`} account={address} />}
      <BetSummary title={t`Overall Summary`} />
    </SC.BoxWrapper>
  );
};

export default Summary;
