import { shallowEqual } from "react-redux";
import { Trans } from "@lingui/react/macro";
import assert from "assert";
import { BigNumber as BigDecimal } from "bignumber.js";
import { VirtualMarketStateEnum } from "lib/graph";
import { useAppSelector } from "redux/store";
import { BetStateEnum } from "utils/betState";
import { colors } from "utils/colors";
import { decimalNumber, toFixedIfNecessary } from "utils/helpers";

import InfoModal from "components/shared/Modals/InfoModal";
import TimeInSelectedTimeZone from "components/shared/TimeInSelectedTimeZone";
import { OutcomeI, UserOutcomeTimeSlotI } from "components/shared/Types.type";

import BetOptionCircle from "./BetOptionCircle";
import * as S from "./StyledComponents";

interface PropsI {
  account?: string;
}


const BetSummaryTBody = ({ account }: PropsI) => {
  const { vf, winningOutcome, bonusAmount, totalSupply, outcomes, uiState } = useAppSelector((state) => {
    const { virtualMarket, uiState } = state.betPageReducer;
    const { winningOutcome, owner, bonusAmount, totalSupply, outcomes } = virtualMarket || {};
    return { vf: virtualMarket, winningOutcome, ownerId: owner?.id, bonusAmount, totalSupply, outcomes, uiState };
  }, shallowEqual);

  assert(vf, "vf === null");

  const calculatePotentialReturn = (commitmentAmount: string, beta: string, outcome: OutcomeI) => {
    assert(totalSupply);

    const totalPoolAmount = new BigDecimal(totalSupply);
    const outcomeTotalWeightedSupply = new BigDecimal(outcome.totalWeightedSupply);
    const userTotalAmountTimesBeta = new BigDecimal(commitmentAmount).times(beta);

    const potentialWinning = totalPoolAmount.div(outcomeTotalWeightedSupply).times(userTotalAmountTimesBeta);

    const x = potentialWinning.div(new BigDecimal(commitmentAmount));
    const y = x.times(100);

    return `${y.toFixed(2)}%`;
  };

  const getActualReturn = (commitmentAmount: string, beta: string, outcomeIndex: number) => {
    if (vf.state === VirtualMarketStateEnum.Claimable_Payouts) {
      assert(vf.winningOutcome);
      assert(vf.winnerProfits);

      const winnerProfits = new BigDecimal(vf.winnerProfits);
      const winningOutcomeTotalAmountTimesBeta = new BigDecimal(vf.winningOutcome.totalWeightedSupply);

      if (vf.winningOutcome.index === outcomeIndex) {
        const originalCommitment = new BigDecimal(commitmentAmount);
        const userTotalAmountTimesBeta = new BigDecimal(commitmentAmount).times(beta);

        const profit = userTotalAmountTimesBeta.times(winnerProfits).div(winningOutcomeTotalAmountTimesBeta);
        const totalClaimAmount = originalCommitment.plus(profit);
        if (totalClaimAmount) {
          const numberOfDecimals = totalClaimAmount?.dp();
          if (totalClaimAmount?.isGreaterThan(0) && numberOfDecimals && numberOfDecimals > 2) {
            return (
              <InfoModal text={totalClaimAmount.toString()} modalClassName="!w-fit">
                <>{totalClaimAmount.toFixed(2)}</>
              </InfoModal>
            );
          } else {
            return totalClaimAmount.toString();
          }
        }
      }
      return "0.00";
    }
    return commitmentAmount;
  };

  const hasStartingPot = Number(bonusAmount) > 0;

  const handleCheckWinningBet = (outcomeIndex: number) => {
    return uiState === BetStateEnum.Claimable && winningOutcome?.index === outcomeIndex;
  };

  const userOutcomeTimeSlots = outcomes
    ?.filter((outcome) => outcome.userOutcomes.length > 0)
    .flatMap((outcome) => outcome.userOutcomes)
    .filter((userOutcome) => {
      if (account) return userOutcome.user.id === account.toLowerCase();
      else return userOutcome;
    })
    .filter((userOutcome) => userOutcome.userOutcomeTimeslots.length > 0)
    .flatMap((userOutcome) => userOutcome.userOutcomeTimeslots)
    .sort((a, b) => Number(a.commitmentTimestamp) - Number(b.commitmentTimestamp));

  return (
    <tbody className="block max-h-[19rem] w-full overflow-auto">
      {hasStartingPot ? (
        <S.Tr>
          <td className="!text-xs md:!text-sm"></td>
          <td><Trans>Seed Pot</Trans></td>
          <td>{bonusAmount ? decimalNumber(bonusAmount) : ""}</td>
          <td>0</td>
        </S.Tr>
      ) : (
        ""
      )}
      {userOutcomeTimeSlots?.length && userOutcomeTimeSlots?.length > 0
        ? userOutcomeTimeSlots?.map((userOutcomeTimeSlot: UserOutcomeTimeSlotI, index) => {
          return (
            <S.Tr key={index}>
              <>
                <td className="!text-xs md:!text-sm">
                  <TimeInSelectedTimeZone time={userOutcomeTimeSlot.commitmentTimestamp} format="DD MMM YYYY" />{" "}
                  <TimeInSelectedTimeZone time={userOutcomeTimeSlot.commitmentTimestamp} format="hh:mm A" />
                </td>
                <td>
                  <BetOptionCircle
                    title={String(userOutcomeTimeSlot.userOutcome.outcome.title)}
                    color={colors[userOutcomeTimeSlot.userOutcome.outcome.index]}
                  />
                </td>
                <td
                  className={
                    handleCheckWinningBet(userOutcomeTimeSlot.userOutcome.outcome.index) ? "!text-green" : ""
                  }
                >
                  {toFixedIfNecessary(userOutcomeTimeSlot.balancePlusClaimedBalance)}
                </td>
                <td>{toFixedIfNecessary(userOutcomeTimeSlot.outcomeTimeslot.beta)}</td>
                {uiState !== BetStateEnum.Active_Open && uiState !== BetStateEnum.Claimable ? (
                  <td>
                    {calculatePotentialReturn(
                      userOutcomeTimeSlot.balancePlusClaimedBalance,
                      userOutcomeTimeSlot.outcomeTimeslot.beta,
                      userOutcomeTimeSlot.userOutcome.outcome
                    )}
                  </td>
                ) : (
                  ""
                )}
                {uiState === BetStateEnum.Claimable ? (
                  <td>
                    {getActualReturn(
                      userOutcomeTimeSlot.balancePlusClaimedBalance,
                      userOutcomeTimeSlot.outcomeTimeslot.beta,
                      userOutcomeTimeSlot.userOutcome.outcome.index
                    )}
                  </td>
                ) : (
                  ""
                )}
              </>
            </S.Tr>
          );
        })
        : ""}
    </tbody>
  );
};

export default BetSummaryTBody;
