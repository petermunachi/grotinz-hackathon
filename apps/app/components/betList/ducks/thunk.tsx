import { createAsyncThunk } from "@reduxjs/toolkit";
import client from "config/apolloConfig";
import networkConfig from "config/networkConfig";
import { ALL_PUBLIC_VIRTUAL_FLOORS } from "graphql/queries";
import { initialSubcategoryIds } from "redux/shared/reducer/utils";
import { handleSetBetState } from "utils/betState";
import { CATEGORIES } from "utils/categories";
import { currentUnixTime, getNumberOfBetsPerPage, getUniqueBet, isTestModeActivated } from "utils/helpers";
import { VirtualMarketPlusOptionalBetCommitmentInfoI } from "utils/types.type";

import { VirtualMarketI } from "components/shared/Types.type";

import { actions, BetListReducerI } from ".";

interface getBetListDataParams {
  action?: any;
}

const getBetListData = createAsyncThunk("getBetListData", async ({ action }: getBetListDataParams, thunkAPI) => {
  if (action) {
    if (Array.isArray(action)) action.forEach((a) => thunkAPI.dispatch(a));
    else thunkAPI.dispatch(action);
  }
  const state = thunkAPI.getState() as any;
  const betList = state.betListReducer as BetListReducerI;
  if (betList.pageNumber === 0) thunkAPI.dispatch(actions.setIsLoading(true));
  let activeSubCatId: string[] = [];
  if (betList.selectedSubcategoriesId.length > 0) activeSubCatId = betList.selectedSubcategoriesId as string[];
  else activeSubCatId = initialSubcategoryIds;

  const includeTest = isTestModeActivated();
  const categoryIds =
    betList.categoryIds.length > 0 ? betList.categoryIds : Object.keys(CATEGORIES);
  const { data } = await client.query<{ virtualMarkets: VirtualMarketI[]; }>({
    query: ALL_PUBLIC_VIRTUAL_FLOORS,
    fetchPolicy: "network-only",
    variables: {
      first: getNumberOfBetsPerPage(),
      skip: getNumberOfBetsPerPage() * betList.pageNumber,
      orderBy: betList.order.by,
      orderDirection: betList.order.direction,
      includeTest,
      searchText: betList.searchText,
      subcategoryIds: activeSubCatId,
      categoryIds,
      vfState: betList.vfState,
    },
  });

  const newBets: VirtualMarketPlusOptionalBetCommitmentInfoI[] = data.virtualMarkets.flatMap((vf) => [
    { commitment: null, virtualMarket: vf },
  ]);

  let filteredBets = betList.currentBets;
  if (newBets?.length > 0) {
    const oldPlusNewBets = getUniqueBet([...betList.currentBets, ...newBets]);
    if (betList.filteredBetStatuses?.length > 0) {
      filteredBets = oldPlusNewBets.filter((bet: VirtualMarketPlusOptionalBetCommitmentInfoI) => {
        const betSubcategoryId = bet.virtualMarket.subcategory.id;
        const isSelectedSubcategoryId = activeSubCatId.includes(betSubcategoryId);

        const betStatus = handleSetBetState(bet.virtualMarket)?.status;
        const isSelectedBetStatus = betList.filteredBetStatuses.includes(betStatus);
        return isSelectedBetStatus && isSelectedSubcategoryId;
      });
    } else {
      filteredBets = oldPlusNewBets.filter((bet: VirtualMarketPlusOptionalBetCommitmentInfoI) => {
        const betSubcategoryId = bet.virtualMarket.subcategory.id;
        const isSelectedSubcategoryId = activeSubCatId.includes(betSubcategoryId);
        return isSelectedSubcategoryId;
      });
    };

    if (!networkConfig.naviEnabled) {
      // Filter out unresolved bets: remove bets that are past tClose time and don't have required outcomesWithSupply
      filteredBets = filteredBets.filter((bet: VirtualMarketPlusOptionalBetCommitmentInfoI) => {
        const vm = bet.virtualMarket;
        const tClose = Number(vm.tClose);
        const currentTime = currentUnixTime();

        if (currentTime < tClose) {
          return true;
        }

        const outcomesWithSupply = vm.outcomes.filter(o => Number(o.totalSupply) > 0);
        const hasBonusAmount = Number(vm.bonusAmount) > 0;
        const minOutcomesRequired = hasBonusAmount ? 1 : 2;
        return outcomesWithSupply.length >= minOutcomesRequired;
      });
    }
  }

  const hasMore = newBets?.length >= getNumberOfBetsPerPage();

  return {
    hasMore,
    currentBets: filteredBets,
    includeTest,
  };
});

export default getBetListData;
