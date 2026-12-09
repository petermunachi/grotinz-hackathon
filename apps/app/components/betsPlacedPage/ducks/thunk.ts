import { createAsyncThunk } from "@reduxjs/toolkit";
import assert from "assert";
import BigDecimal from "bignumber.js";
import client from "config/apolloConfig";
import { PLACED_BETS_QUERY } from "graphql/queries";
import { isWinningOutcome, VirtualMarketStateEnum } from "lib/graph";
import { initialSubcategoryIds } from "redux/shared/reducer/utils";
import { isTestModeActivated } from "utils/helpers";
import { DirectionsEnum, PlacedBetStatusEnum, VirtualMarketPlusOptionalBetCommitmentInfoI } from "utils/types.type";

import { UserI, UserOutcomeTimeSlotI } from "components/shared/Types.type";

import { actions, BET_PAGE_NUMBER_OF_BET, handleSortByCommitmentTime,PlacedBetsReducerI } from ".";

interface getBetPlacedDataParams {
  address: `0x${string}` | undefined;
  action?: any;
}

const getBetPlacedData = createAsyncThunk("getBetPlacedData", async ({action, address}: getBetPlacedDataParams, thunkAPI) => {
  if (action) thunkAPI.dispatch(action);
  const state = thunkAPI.getState() as any;
  const betPlaced = state.betPlacedReducer as PlacedBetsReducerI;
  if (betPlaced.pageNumber === 0) thunkAPI.dispatch(actions.setIsLoading(true));
  let activeSubCatId: string[] = [];
  if (betPlaced.selectedSubcategoriesId.length > 0) activeSubCatId = betPlaced.selectedSubcategoriesId as string[];
  else activeSubCatId = initialSubcategoryIds;

  const includeTest = isTestModeActivated();

  const { data } = await client.query<{ user: UserI | null }>({
    query: PLACED_BETS_QUERY,
    variables: {
      first: BET_PAGE_NUMBER_OF_BET,
      // skip: BET_PAGE_NUMBER_OF_BET * betPlaced.pageNumber,
      skip: 0,
      userId: address?.toLowerCase(),
    }
  });

  let newPlacedBets: VirtualMarketPlusOptionalBetCommitmentInfoI[] = [];
  if (data.user) {
    assert(data.user.userVirtualMarkets !== undefined);

    const allUserOutcomes = data.user.userVirtualMarkets.flatMap(({ userOutcomes }) => {
      assert(userOutcomes !== undefined, "userOutcomes !== undefined");
      return userOutcomes;
    });

    const allUserOutcomeTimeslots = allUserOutcomes.flatMap(({ userOutcomeTimeslots }) => {
      assert(userOutcomeTimeslots !== undefined, "userOutcomeTimeslots !== undefined");
      return userOutcomeTimeslots;
    });

    newPlacedBets = allUserOutcomeTimeslots
      .filter((userOutcomeTimeslot) => {
        assert(userOutcomeTimeslot.outcomeTimeslot, "userOutcomeTimeslot.outcomeTimeslot");
        assert(userOutcomeTimeslot.outcomeTimeslot.outcome, "userOutcomeTimeslot.outcomeTimeslot.outcome");
        const outcome = userOutcomeTimeslot.outcomeTimeslot.outcome;
        assert(outcome !== undefined, "filter: outcome !== undefined");
        assert(outcome.virtualMarket !== undefined, "outcome.virtualMarket !== undefined");
        assert(outcome.virtualMarket.subcategory !== undefined, "outcome.virtualMarket.subcategory !== undefined");
        assert(
          outcome.virtualMarket.subcategory.id !== undefined,
          "outcome.virtualMarket.subcategory.id !== undefined"
        );

        const isTest = outcome.virtualMarket.isTest;
        const subcategoryId = outcome.virtualMarket.subcategory.id;

        return activeSubCatId.includes(subcategoryId) && isTest === includeTest;
      })
      .map((bet: UserOutcomeTimeSlotI) => {
        assert(bet.outcomeTimeslot !== undefined, "bet.outcomeTimeslot !== undefined");
        assert(bet.commitmentTimestamp !== undefined, "bet.commitmentTimestamp !== undefined");

        const outcome = bet.outcomeTimeslot.outcome;
        assert(outcome !== undefined, "map: outcome !== undefined");
        assert(outcome.title !== undefined);
        assert(outcome.virtualMarket !== undefined, "outcome.virtualMarket !== undefined");
        assert(outcome.virtualMarket.state !== undefined, "outcome.virtualMarket.state !== undefined");

        let commitmentOutcome: PlacedBetStatusEnum;
        const vfState = outcome.virtualMarket.state;

        if (vfState === VirtualMarketStateEnum.Claimable_Payouts) {
          commitmentOutcome = isWinningOutcome(outcome) ? PlacedBetStatusEnum.WON : PlacedBetStatusEnum.LOST;
        } else {
          commitmentOutcome = PlacedBetStatusEnum.DRAW;
        }

        const timeOfCommitment = Number(bet.commitmentTimestamp);

        assert(outcome.virtualMarket.tOpen !== undefined);
        const tOpen = Number(outcome.virtualMarket.tOpen);

        const committedBeforeTOpen = timeOfCommitment <= tOpen;

        return {
          virtualMarket: outcome.virtualMarket,
          commitment: {
            timeOfCommitment,
            amountCommitted: new BigDecimal(bet.balance).toNumber(),
            optionSelected: outcome.title,
            claimedBalance: new BigDecimal(bet.claimedBalance).toNumber(),
            commitmentOutcome,
            committedBeforeTOpen,
            beta: bet.outcomeTimeslot.beta,
          },
        };
      });
  }

  const sortNewPlacedBets = handleSortByCommitmentTime(DirectionsEnum.DESCEND, newPlacedBets);

  return {
    includeTest,
    sortNewPlacedBets,
  };
});

export default getBetPlacedData;
