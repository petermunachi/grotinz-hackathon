import React from 'react';
import { Trans, useLingui } from '@lingui/react/macro';
import { BigNumber as BigDecimal } from "bignumber.js";
import networkConfig from 'config/networkConfig';
import { VirtualMarketStateEnum } from "lib/graph";
import { BetStateEnum } from 'utils/betState';
import { CHAINS } from 'utils/chains';
import { colors } from "utils/colors";
import { formatWithCommas, toFixedIfNecessary } from 'utils/helpers';

import InfoModal from 'components/shared/Modals/InfoModal';
import TimeInSelectedTimeZone from 'components/shared/TimeInSelectedTimeZone';
import { OutcomeI, UserOutcomeTimeSlotI } from 'components/shared/Types.type';

interface UserOutcomeProps {
  userOutcomeTimeSlot: UserOutcomeTimeSlotI;
  index: number;
  vf: any;
  uiState: BetStateEnum;
  winningOutcome: any;
  totalSupply: string;
}

const UserOutcome: React.FC<UserOutcomeProps> = ({
  userOutcomeTimeSlot,
  index,
  vf,
  uiState,
  winningOutcome,
  totalSupply
}) => {
  const {t} = useLingui();

  const calculatePotentialReturn = (commitmentAmount: string, beta: string, outcome: OutcomeI) => {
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
      if (!vf.winningOutcome || !vf.winnerProfits) return "0.00";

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

  const handleCheckWinningBet = (outcomeIndex: number) => {
    return uiState === BetStateEnum.Claimable && winningOutcome?.index === outcomeIndex;
  };

  const formatTotalSupply = (totalSupply: string) => {
    const result = toFixedIfNecessary(totalSupply);

    if (typeof result === 'string' || typeof result === 'number') {
      return formatWithCommas(result || '0');
    }

    return result;
  };

  const getTxHash = () => {
    const outcomeTimeslot = userOutcomeTimeSlot.outcomeTimeslot;
    const transfers = outcomeTimeslot?.outcomeTimeslotTransfers || [];
    const userAddress = userOutcomeTimeSlot.user?.id?.toLowerCase();

    // Find the transfer that matches the user
    const matchingTransfer = transfers.find((transfer: any) => {
      const transferTo = transfer.to?.id?.toLowerCase();
      return transferTo === userAddress;
    });

    return matchingTransfer?.txHash || null;
  };

  const txHash = getTxHash();
  const explorerUrl = txHash ? `${CHAINS[networkConfig.networkId].blockExplorerUrls}/tx/${txHash}` : null;

  const handleRowClick = () => {
    if (explorerUrl) {
      window.open(explorerUrl, '_blank', 'noopener,noreferrer');
    }
  };

  const showConditionalRenders = uiState !== BetStateEnum.Active_Open && uiState !== BetStateEnum.Claimable || uiState === BetStateEnum.Claimable;
  const gridCols = showConditionalRenders ? 'grid-cols-5' : 'grid-cols-4';

  return (
    <div
      key={index}
      onClick={handleRowClick}
      className={`border-b p-4 md:p-0 md:border-none md:grid ${gridCols} md:items-center md:py-2 text-[#1E1E1E] space-y-3 md:space-y-0 ${
        explorerUrl ? 'cursor-pointer hover:bg-gray-50 transition-colors' : ''
      }`}
    >
      <div className="flex justify-between items-center md:block">
        <span className="text-sm text-gray-500 md:hidden">
          <Trans>Timestamp</Trans>
        </span>
        <div className="text-end md:text-start md:text-sm text-xs font-light">
          <TimeInSelectedTimeZone time={userOutcomeTimeSlot.commitmentTimestamp} format="DD MMM YYYY" />{" "}
          <TimeInSelectedTimeZone time={userOutcomeTimeSlot.commitmentTimestamp} format="hh:mm A" />
        </div>
      </div>

      <div className="flex justify-between items-center md:justify-center">
        <span className="text-sm text-gray-500 md:hidden">
          <Trans>Option</Trans>
        </span>
        <div className="flex items-center justify-center space-x-1 pl-1">
          <div className={`w-2 h-2 rounded-full flex-shrink-0`} style={{
            backgroundColor:
              colors[userOutcomeTimeSlot.userOutcome.outcome.index] === 'Green'
                ? '#C0FFAF'
                : colors[userOutcomeTimeSlot.userOutcome.outcome.index] === 'Red'
                  ? '#FFBFCB'
                  : colors[userOutcomeTimeSlot.userOutcome.outcome.index].toLowerCase()
          }}>
          </div>
          <span className="text-xs md:text-sm font-light">{String(userOutcomeTimeSlot.userOutcome.outcome.title)}</span>
        </div>
      </div>

      <div className="flex justify-between items-center md:block">
        <span className="text-sm text-gray-500 md:hidden">
          <Trans>Bet</Trans>
        </span>
        <div className="text-end md:text-center">
          <span className={`text-xs md:text-sm font-light ${handleCheckWinningBet(userOutcomeTimeSlot.userOutcome.outcome.index) ? "!text-green" : ""
            }`}>
            {formatTotalSupply(userOutcomeTimeSlot.balancePlusClaimedBalance)} {vf.paymentToken.symbol}
          </span>
        </div>
      </div>

      <div className="flex justify-between items-center md:block">
        <span className="text-sm text-gray-500 md:hidden">
          <Trans>Booster</Trans>
        </span>
        <div className="text-xs md:text-sm text-end md:text-center font-light">
          <span>
            {toFixedIfNecessary(userOutcomeTimeSlot.outcomeTimeslot.beta)}
          </span>
        </div>
      </div>

      {showConditionalRenders && (
        <div className="flex justify-between items-center md:block">
          <span className="text-sm text-gray-500 md:hidden">
            {uiState === BetStateEnum.Claimable ? t`Actual Return` : t`Potential Return`}
          </span>
          <div className="text-end md:text-center text-xs md:text-sm">
            {uiState === BetStateEnum.Claimable ? (
              <span>
                {getActualReturn(
                  userOutcomeTimeSlot.balancePlusClaimedBalance,
                  userOutcomeTimeSlot.outcomeTimeslot.beta,
                  userOutcomeTimeSlot.userOutcome.outcome.index
                )}
              </span>
            ) : (
              <span>
                {calculatePotentialReturn(
                  userOutcomeTimeSlot.balancePlusClaimedBalance,
                  userOutcomeTimeSlot.outcomeTimeslot.beta,
                  userOutcomeTimeSlot.userOutcome.outcome
                )}
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default UserOutcome;
