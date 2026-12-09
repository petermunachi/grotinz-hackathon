import React, { ReactNode } from "react";
import { Trans } from "@lingui/react/macro";
import assert from "assert";
import { VirtualMarketStateEnum as ContractVirtualMarketState } from "lib/contracts";
import {
  computeContractVirtualMarketState,
  ResultUpdateAction,
  VirtualMarketStateEnum as VirtualMarketEntityState,
} from "lib/graph";

import { VirtualMarketI } from "components/shared/Types.type";

import { currentUnixTime } from "./helpers";
import { BetStatusEnum } from "./types.type";

export const isRunning = (virtualMarket: VirtualMarketI): boolean => {
  return (
    virtualMarket.state === VirtualMarketEntityState.Active_ResultNone && currentUnixTime() < Number(virtualMarket.tClose)
  );
};

export const isClosed = (virtualMarket: VirtualMarketI): boolean => {
  return (
    virtualMarket.state === VirtualMarketEntityState.Active_ResultNone && currentUnixTime() >= Number(virtualMarket.tClose)
  );
};

interface PropsI {
  title: ReactNode;
  description?: ReactNode;
}
const Reason = ({ title, description }: PropsI) => {
  return (
    <>
      <span className="text-2xl capitalize text-deepGray">{title}</span>
      {description ? (
        <>
          <br />
          <br />
          <span>{description}</span>
        </>
      ) : (
        ""
      )}
    </>
  );
};

export enum BetStateEnum {
  Active_Open = "Active_Open",
  Active_Closed_ResolvableNever = "Active_Closed_ResolvableNever",
  Active_Closed_ResolvableLater = "Active_Closed_ResolvableLater",
  Active_Closed_ResolvableNow_ResultNone_CreatorMaySetResult = "Active_Closed_ResolvableNow_ResultNone_CreatorMaySetResult",
  Active_Closed_ResolvableNow_ResultNone_AdminMayFinalizeUnsetResult = "Active_Closed_ResolvableNow_ResultNone_AdminMayFinalizeUnsetResult",
  Active_Closed_ResolvableNow_ResultSet_SomeoneMayChallengeSetResult = "Active_Closed_ResolvableNow_ResultSet_SomeoneMayChallengeSetResult",
  Active_Closed_ResolvableNow_ResultSet_SomeoneMayConfirmUnchallengedResult = "Active_Closed_ResolvableNow_ResultSet_SomeoneMayConfirmUnchallengedResult",
  Active_Closed_ResolvableNow_ResultChallenged = "Active_Closed_ResolvableNow_ResultChallenged",
  Claimable = "Claimable",
}

export interface BetInfoI {
  uiState: BetStateEnum;
  reason: string | React.ReactNode;
  status: BetStatusEnum;
}

export const handleSetBetState = (vf: VirtualMarketI): BetInfoI => {
  // To be sure they've been included in query
  assert(vf.state !== undefined);
  assert(vf.tResolve !== undefined);
  assert(vf.tResultSetMin !== undefined);
  assert(vf.tResultSetMax !== undefined);

  const graphEntityState = vf.state;
  const tResolve = Number(vf.tResolve);
  const tResultSetMin = Number(vf.tResultSetMin);
  const tResultSetMax = Number(vf.tResultSetMax);

  assert(tResultSetMin === tResolve);

  const t = currentUnixTime();

  // Really we could just read this from the contract via getVirtualMarketState(vmId),
  // but instead we "predict" what the contract would output
  // by combining the graph VF entity with the current system time,
  // in order to respect the pattern where we always read state through the Graph.
  const onChainState = computeContractVirtualMarketState(vf, t);

  assert(onChainState !== ContractVirtualMarketState.None); // because computeContractVirtualMarketState should never output it

  switch (onChainState) {
    case ContractVirtualMarketState.Active_Open_MaybeResolvableNever:
    case ContractVirtualMarketState.Active_Open_ResolvableLater: {
      return { 
        uiState: BetStateEnum.Active_Open, 
        reason: (
          <Reason
            title={<Trans>Bet is open</Trans>}
          />
        ),
        status: BetStatusEnum.LIVE 
      };
    }
    case ContractVirtualMarketState.Active_Closed_ResolvableNever: {
      return {
        uiState: BetStateEnum.Active_Closed_ResolvableNever,
        reason: (
          <Reason
            title={<Trans>Bet is closed</Trans>}
            description={
              <Trans>Bet is unresolvable because there weren’t bets on at least two outcomes.</Trans>
            }
          />
        ),
        status: BetStatusEnum.UNRESOLVED,
      };
    }
    case ContractVirtualMarketState.Active_Closed_ResolvableLater: {
      return {
        uiState: BetStateEnum.Active_Closed_ResolvableLater,
        reason: (
          <Reason
            title={<Trans>Betting period ended</Trans>}
            description={
              <Trans>Bet creator will input result at shown Result time</Trans>
            }
          />
        ),
        status: BetStatusEnum.AWAITING_RESULT,
      };
    }
    case ContractVirtualMarketState.Claimable_Refunds_Flagged:
      // ToDo: Replace with: `Bet was cancelled because it was flagged for the following reason: ${virtualMarket.flaggingReason}`
      return {
        uiState: BetStateEnum.Claimable,
        reason: <Reason title={<Trans>Bet was cancelled</Trans>} description={<Trans>The bet was flagged</Trans>} />,
        status: BetStatusEnum.CANCELLED,
      };
    case ContractVirtualMarketState.Claimable_Refunds_ResolvedNoWinners:
      return {
        uiState: BetStateEnum.Claimable,
        reason: <Reason title={<Trans>Bet was cancelled</Trans>} description={<Trans>There were no winners</Trans>} />,
        status: BetStatusEnum.CANCELLED,
      };
    case ContractVirtualMarketState.Claimable_Refunds_ResolvableNever:
      // Possible scenarios:
      // 1. bets on 0 outcomes && bonusAmount == 0 => nonZeroCount == 0
      // 2. bets on 0 outcomes && bonusAmount >  0 => nonZeroCount == 1
      // 3. bets on 1 outcomes && bonusAmount == 0 => nonZeroCount == 1
      return {
        uiState: BetStateEnum.Claimable,
        reason: <Reason title={<Trans>Bet was cancelled</Trans>} description={<Trans>There weren’t bets on at least two outcomes</Trans>} />,
        status: BetStatusEnum.CANCELLED,
      };
    case ContractVirtualMarketState.Claimable_Payouts:
      return {
        uiState: BetStateEnum.Claimable,
        reason: <Reason title={<Trans>Bet was resolved</Trans>} />,
        status: BetStatusEnum.RESOLVED,
      };
    case ContractVirtualMarketState.Active_Closed_ResolvableNow: {
      assert(
        graphEntityState === VirtualMarketEntityState.Active_ResultNone ||
        graphEntityState === VirtualMarketEntityState.Active_ResultSet ||
        graphEntityState === VirtualMarketEntityState.Active_ResultChallenged
      ); // because computeContractVirtualMarketState should only output Active_Closed_ResolvableNow in these states
      assert(t >= tResultSetMin);
      switch (graphEntityState) {
        case VirtualMarketEntityState.Active_ResultNone: {
          if (t <= tResultSetMax) {
            return {
              uiState: BetStateEnum.Active_Closed_ResolvableNow_ResultNone_CreatorMaySetResult,
              reason: <Reason title={<Trans>Bet is closed</Trans>} description={<Trans>Waiting for the Bet creator to input result</Trans>} />,
              status: BetStatusEnum.AWAITING_RESULT,
            };
          } else {
            return {
              uiState: BetStateEnum.Active_Closed_ResolvableNow_ResultNone_AdminMayFinalizeUnsetResult,
              reason: (
                <Trans>
                  <span className="text-2xl text-deepGray">Betting is closed</span>
                  <br />
                  <br />
                  <span>Bet creator did not input the result within 5 hours of the scheduled Result time.</span>
                  <br />
                  <span>Admin will set the result soon.</span>
                </Trans>
              ),
              status: BetStatusEnum.AWAITING_RESULT,
            };
          }
        }
        case VirtualMarketEntityState.Active_ResultSet: {
          assert(vf.tResultChallengeMax !== undefined); // it was included in the query
          assert(vf.tResultChallengeMax !== null); // it has been set to a non-null value
          const tResultChallengeMax = Number(vf.tResultChallengeMax);
          // Assert our knowledge about the timeline
          assert(
            tResultSetMin < tResultChallengeMax,
            `Broken assumption "tResultSetMin = ${tResultSetMin} < tResultChallengeMax = ${tResultChallengeMax}"`
          );
          if (t <= tResultChallengeMax) {
            const setByResolver = vf.resultUpdateAction === ResultUpdateAction.ResolverSetResult;
            return {
              uiState: BetStateEnum.Active_Closed_ResolvableNow_ResultSet_SomeoneMayChallengeSetResult,
              reason: (
                <Reason
                  title={
                    setByResolver ? (
                      <Trans>Bet result set by Grotinz Resolver</Trans>
                    ) : (
                      <Trans>Bet result set by Bet creator</Trans>
                    )
                  }
                  description={<Trans>Check if you agree, or raise a challenge</Trans>}
                />
              ),
              status: BetStatusEnum.CHALLENGE_PERIOD,
            };
          } else {
            return {
              uiState: BetStateEnum.Active_Closed_ResolvableNow_ResultSet_SomeoneMayConfirmUnchallengedResult,
              reason: <Reason title={<Trans>Result Complaint period has expired</Trans>} />,
              status: BetStatusEnum.RESOLVED,
            };
          }
        }
        case VirtualMarketEntityState.Active_ResultChallenged: {
          return {
            uiState: BetStateEnum.Active_Closed_ResolvableNow_ResultChallenged,
            reason: <Reason title={<Trans>Result has been challenged by a participant</Trans>} description={<Trans>Under AI review</Trans>} />,
            status: BetStatusEnum.AWAITING_RESULT,
          };
        }
      }
    }
  }
};
