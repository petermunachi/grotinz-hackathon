/* eslint-disable */

export * from './generated/graphql';

import assert from 'assert';
import BigNumber from 'bignumber.js';
type BigDecimal = BigNumber;
const BigDecimal = BigNumber;
import { BigNumber as EthersBigInteger, BytesLike, ethers } from 'ethers';
import {
  Outcome as OutcomeEntity,
  VirtualMarket as VirtualMarketEntity,
  VirtualMarketStateEnum as VirtualMarketEntityState
} from './generated/graphql';
import { VirtualMarketState as ContractVirtualMarketState } from './helpers/sol-enums';

// e.g. sum([1, 2, 3, 4]) => 10
export const sum = (values: number[]): number => values.reduce((a, b) => a + b)

export enum VirtualMarketClaimType {
  Payouts,
  Refunds
}

export interface PreparedClaim {
  claimType: VirtualMarketClaimType;
  tokenIds: EthersBigInteger[];
  totalClaimAmount: BigDecimal;
}

const MISSING = undefined;
const BLANK = null; // e.g. winnerOutome is "blank" when VM is not yet resolved

export const prepareVirtualMarketClaim = (vm: Partial<VirtualMarketEntity>): PreparedClaim | null => {
  // Assert that the fields have been included in the query
  assert(vm.state !== MISSING, 'Missing field: VirtualMarket.state');
  assert(vm.winningOutcome !== MISSING, 'Missing field: VirtualMarket.winningOutcome');
  assert(vm.winnerProfits !== MISSING, 'Missing field: VirtualMarket.winnerProfits');

  switch (vm.state) {
    case VirtualMarketEntityState.Claimable_Payouts: {
      // Since they are not missing, they must be non-blank since
      // on the Graph they are always set for a VM resolved with winners
      assert(vm.winningOutcome !== BLANK);
      assert(vm.winnerProfits !== BLANK);

      assert(vm.winningOutcome.totalWeightedSupply !== MISSING, 'Missing field: VirtualMarket.winningOutcome.totalWeightedSupply');

      const winnerProfits = new BigDecimal(vm.winnerProfits);
      const winningOutcomeTotalAmountTimesBeta = new BigDecimal(vm.winningOutcome.totalWeightedSupply);

      assert(vm.winningOutcome.userOutcomes !== MISSING);
      assert(vm.winningOutcome.userOutcomes.length === 0 || vm.winningOutcome.userOutcomes.length === 1);

      if (vm.winningOutcome.userOutcomes.length === 1) {

        const [userOutcome] = vm.winningOutcome.userOutcomes;

        assert(userOutcome.totalBalance !== MISSING);
        assert(userOutcome.totalWeightedBalance !== MISSING);

        const originalCommitment = new BigDecimal(userOutcome.totalBalance);
        const userTotalAmountTimesBeta = new BigDecimal(userOutcome.totalWeightedBalance);
        const profit = userTotalAmountTimesBeta.times(winnerProfits).div(winningOutcomeTotalAmountTimesBeta);
        const totalClaimAmount = originalCommitment.plus(profit);

        assert(userOutcome.userOutcomeTimeslots !== MISSING);

        const tokenIds = userOutcome.userOutcomeTimeslots.map(userOutcomeTimeslot => {
          assert(userOutcomeTimeslot.outcomeTimeslot !== MISSING);
          assert(userOutcomeTimeslot.outcomeTimeslot.tokenId !== MISSING);
          return EthersBigInteger.from(userOutcomeTimeslot.outcomeTimeslot.tokenId);
        });

        return {
          claimType: VirtualMarketClaimType.Payouts,
          totalClaimAmount,
          tokenIds
        }
      } else /* if (vm.winningOutcome.userOutcomes.length === 0) */ {
        return {
          claimType: VirtualMarketClaimType.Payouts,
          totalClaimAmount: new BigDecimal(0),
          tokenIds: []
        }
      }
    }
    case VirtualMarketEntityState.Claimable_Refunds_Flagged:
    case VirtualMarketEntityState.Claimable_Refunds_ResolvedNoWinners:
    case VirtualMarketEntityState.Claimable_Refunds_ResolvableNever: {
      assert(vm.outcomes !== MISSING);

      // ToDo: What we really want to assert here, is that all outcomes are included on the query response,
      // (e.g. the query has not filtered out one of the outcomes)
      // Ideally, we would generate bindings directly from named GQL queries,
      // and we would not need to encode these assertions manually.
      assert(vm.outcomes.length >= 2);

      const individualOutcomeSubClaims = vm.outcomes.map((outcome: OutcomeEntity): Omit<PreparedClaim, 'claimType'> => {
        assert(outcome.userOutcomes !== MISSING);
        assert(outcome.userOutcomes.length === 0 || outcome.userOutcomes.length === 1);
        if (outcome.userOutcomes.length === 1) {
          const [userOutcome] = outcome.userOutcomes;
          assert(userOutcome.totalBalance !== MISSING);
          const totalClaimAmount = new BigDecimal(userOutcome.totalBalance);
          assert(userOutcome.userOutcomeTimeslots !== MISSING);
          const tokenIds = userOutcome.userOutcomeTimeslots.map(userOutcomeTimeslot => {
            assert(userOutcomeTimeslot.outcomeTimeslot !== MISSING);
            assert(userOutcomeTimeslot.outcomeTimeslot.tokenId !== MISSING);
            return EthersBigInteger.from(userOutcomeTimeslot.outcomeTimeslot.tokenId);
          });
          return {
            totalClaimAmount,
            tokenIds
          };
        } else /* if (outcome.userOutcomes.length === 0) */ {
          return {
            totalClaimAmount: new BigDecimal(0),
            tokenIds: []
          };
        }
      });

      return {
        claimType: VirtualMarketClaimType.Refunds,
        ...individualOutcomeSubClaims.reduce((aggregate, subClaim) => ({
          totalClaimAmount: aggregate.totalClaimAmount.plus(subClaim.totalClaimAmount),
          tokenIds: [...aggregate.tokenIds, ...subClaim.tokenIds]
        }))
      };
    }
    default:
      return null;
  }
};

/**
 * Mirrors logic in VirtualMarkets.sol
 */
export const computeContractVirtualMarketState = (vm: VirtualMarketEntity, timestamp: number): ContractVirtualMarketState => {
  // ensure fields have been included on query
  assert(vm.tClose !== undefined);
  assert(vm.tResolve !== undefined);
  assert(vm.bonusAmount !== undefined);
  assert(vm.outcomes != undefined);
  assert(vm.outcomes.every(({ totalSupply }) => totalSupply !== undefined));

  const tClose = Number(vm.tClose);
  const tResolve = Number(vm.tResolve);

  // bonusAmount contributes to nonzeroOutcomeCount as if it were another outcome
  const totals = [...vm.outcomes.map(({ totalSupply }) => totalSupply), vm.bonusAmount];
  const nonzeroOutcomeCount = sum(totals.map(value => new BigDecimal(value).eq(0) ? 0 : 1));

  switch (vm.state) {
    case VirtualMarketEntityState.Active_ResultSet:
    case VirtualMarketEntityState.Active_ResultChallenged:
      return ContractVirtualMarketState.Active_Closed_ResolvableNow;
    case VirtualMarketEntityState.Active_ResultNone: {
      // solhint-disable-next-line not-rely-on-time
      if (timestamp < tClose) {
        if (nonzeroOutcomeCount >= 2) {
          return ContractVirtualMarketState.Active_Open_ResolvableLater;
        } else {
          return ContractVirtualMarketState.Active_Open_MaybeResolvableNever;
        }
      } else {
        if (nonzeroOutcomeCount >= 2) {
          if (timestamp < tResolve) {
            return ContractVirtualMarketState.Active_Closed_ResolvableLater;
          } else {
            return ContractVirtualMarketState.Active_Closed_ResolvableNow;
          }
        } else {
          return ContractVirtualMarketState.Active_Closed_ResolvableNever;
        }
      }
    }
    case VirtualMarketEntityState.Claimable_Refunds_Flagged:
      return ContractVirtualMarketState.Claimable_Refunds_Flagged;
    case VirtualMarketEntityState.Claimable_Refunds_ResolvableNever:
      return ContractVirtualMarketState.Claimable_Refunds_ResolvableNever;
    case VirtualMarketEntityState.Claimable_Refunds_ResolvedNoWinners:
      return ContractVirtualMarketState.Claimable_Refunds_ResolvedNoWinners;
    case VirtualMarketEntityState.Claimable_Payouts:
      return ContractVirtualMarketState.Claimable_Payouts;
  }
}

/**
 * Returns whether an Outcome in a Claimable_Payouts-state VM is the winner or not.
 */
export const isWinningOutcome = (outcomeOfVmInClaimablePayoutsState: OutcomeEntity) => {
  assert(outcomeOfVmInClaimablePayoutsState.index !== undefined, 'Missing .index');

  const vm= outcomeOfVmInClaimablePayoutsState.virtualMarket;
  assert(vm!== undefined, 'Missing .virtualMarket');

  const winningOutcome = vm.winningOutcome;
  // Before assert TypeScript knows that winningOutcome type is: Outcome | null | undefined
  // After assert TypeScript knows that winningOutcome type is: Outcome | null
  assert(winningOutcome !== undefined, 'Missing .virtualMarket.winningOutcome');

  assert(vm.state !== undefined, 'Missing .virtualMarket.state');

  assert(vm.state === VirtualMarketEntityState.Claimable_Payouts, 'isWinningOutcome(outcome) can only be called on a VM in Claimable_Payouts state');

  assert(winningOutcome !== null, 'Broken assumption: Outcome of a VM in Claimable_Payouts state always has non-null winningOutcome');

  return outcomeOfVmInClaimablePayoutsState.index === winningOutcome.index;
}

export const encodeExtraData = (data: string[][]): BytesLike => {
  return ethers.utils.defaultAbiCoder.encode(['tuple(string)'], data);
};