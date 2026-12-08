import React from 'react';
import { shallowEqual } from 'react-redux';
import { Trans, useLingui } from '@lingui/react/macro';
import assert from 'assert';
import { useAppSelector } from 'redux/store';
import { BetStateEnum } from 'utils/betState';
import { useAccount } from 'wagmi';

import NaviMarketStats from 'components/navi/NaviMarketStats';
import { UserOutcomeTimeSlotI } from 'components/shared/Types.type';

import UserOutcome from './UserOutcome';

interface BetSectionProps {
  title: string;
  userOutcomeTimeSlots: UserOutcomeTimeSlotI[];
  vf: any;
  uiState: any;
  winningOutcome: any;
  totalSupply: any;
  gridCols?: string;
}

const BetSection: React.FC<BetSectionProps> = ({
  title,
  userOutcomeTimeSlots,
  vf,
  uiState,
  winningOutcome,
  totalSupply,
  gridCols,
}) => (
  <div className="space-y-3">
    <p className="pb-1 text-base pt-5">{userOutcomeTimeSlots?.length} {title}</p>

    <div className={`hidden md:grid ${gridCols} justify-center text-center text-sm text-gray-600 border-b border-t py-4`}>
      <span className="text-start">
        <Trans>Timestamp</Trans>
      </span>
      <span>
        <Trans>Option</Trans>
      </span>
      <span>
        <Trans>Bet</Trans>
      </span>
      <span>
        <Trans>Booster</Trans>
      </span>
      {gridCols === 'grid-cols-5' && (
        <span>
          {uiState === BetStateEnum.Claimable ? (
            <Trans>Actual Return</Trans>
          ) : (
            <Trans>Potential Return</Trans>
          )}
        </span>
      )}
    </div>

    <div className="max-h-72 overflow-y-auto">
      {userOutcomeTimeSlots?.length > 0 ? (
        userOutcomeTimeSlots.map((userOutcomeTimeSlot: UserOutcomeTimeSlotI, index) => (
          <UserOutcome
            key={`${userOutcomeTimeSlot.commitmentTimestamp}-${index}`}
            userOutcomeTimeSlot={userOutcomeTimeSlot}
            index={index}
            vf={vf}
            uiState={uiState}
            winningOutcome={winningOutcome}
            totalSupply={totalSupply}
          />
        ))
      ) : (
        <div className="text-center text-gray-500 py-4"><Trans>No bets found</Trans></div>
      )}
    </div>
  </div>
);

const BetSummary: React.FC = () => {
  const { address: account } = useAccount();
  const {t} = useLingui();

  const {
    vf,
    winningOutcome,
    totalSupply,
    outcomes,
    uiState
  } = useAppSelector((state) => {
    const { virtualMarket, uiState } = state.betPageReducer;
    const { winningOutcome, owner, bonusAmount, totalSupply, outcomes } = virtualMarket || {};

    return {
      vf: virtualMarket,
      winningOutcome,
      ownerId: owner?.id,
      bonusAmount,
      totalSupply,
      outcomes,
      uiState
    };
  }, shallowEqual);

  assert(vf, "vf === null");

  const getUserOutcomeTimeSlots = (filterByAccount = true) => {
    return outcomes
      ?.filter((outcome) => outcome.userOutcomes.length > 0)
      .flatMap((outcome) => outcome.userOutcomes)
      .filter((userOutcome) => {
        if (filterByAccount && account) {
          return userOutcome.user.id === account.toLowerCase();
        }
        return true;
      })
      .filter((userOutcome) => userOutcome.userOutcomeTimeslots.length > 0)
      .flatMap((userOutcome) => userOutcome.userOutcomeTimeslots)
      .sort((a, b) => Number(a.commitmentTimestamp) - Number(b.commitmentTimestamp)) || [];
  };

  const userOutcomeTimeSlots = getUserOutcomeTimeSlots(true);
  const userOutcomeTimeSlotsOverall = getUserOutcomeTimeSlots(false);

  // const hasStartingPot = Number(bonusAmount) > 0;

  const showConditionalRenders = uiState !== BetStateEnum.Active_Open && uiState !== BetStateEnum.Claimable || uiState === BetStateEnum.Claimable;
  const gridCols = showConditionalRenders ? 'grid-cols-5' : 'grid-cols-4';

  return (
    <>
    <NaviMarketStats />
    <div className="bg-white rounded-2xl shadow-sm p-6">
      <h3 className="text-lg font-medium text-black mb-4">
        <Trans>Bet Summary</Trans>
      </h3>

      <BetSection
        title={t`Bets Placed`}
        userOutcomeTimeSlots={userOutcomeTimeSlots}
        vf={vf}
        uiState={uiState}
        winningOutcome={winningOutcome}
        totalSupply={totalSupply}
        gridCols={gridCols}
      />

      <BetSection
        title={t`Overall Bets`}
        userOutcomeTimeSlots={userOutcomeTimeSlotsOverall}
        vf={vf}
        uiState={uiState}
        winningOutcome={winningOutcome}
        totalSupply={totalSupply}
        gridCols={gridCols}
      />
    </div>
    </>
  );
};

export default BetSummary;
