import { createAsyncThunk } from "@reduxjs/toolkit";
import assert from "assert";
import client from "config/apolloConfig";
import { USER_OWNED_VIRTUAL_FLOORS } from "graphql/queries";
import { initialSubcategoryIds } from "redux/shared/reducer/utils";
import { getNumberOfBetsPerPage, isTestModeActivated } from "utils/helpers";
import { VirtualMarketPlusOptionalBetCommitmentInfoI } from "utils/types.type";

import { UserI, VirtualMarketI } from "components/shared/Types.type";

import { actions, OwnedBetListReducerI } from ".";

interface getBetListDataParams {
  address: `0x${string}` | undefined;
  action?: any;
}

const getOwnedBetsData = createAsyncThunk("getOwnedBetsData", async ({ action, address }: getBetListDataParams, thunkAPI) => {
  if (action) thunkAPI.dispatch(action);
  const state = thunkAPI.getState() as any;
  const ownedBet = state.ownedBetReducer as OwnedBetListReducerI;
  if (ownedBet.pageNumber === 0) thunkAPI.dispatch(actions.setIsLoading(true));
  let activeSubCatId: string[] = [];
  if (ownedBet.selectedSubcategoriesId.length > 0) activeSubCatId = ownedBet.selectedSubcategoriesId as string[];
  else activeSubCatId = initialSubcategoryIds;

  const includeTest = isTestModeActivated();

  const { data } = await client.query<{ user: UserI | null; }>({
    query: USER_OWNED_VIRTUAL_FLOORS,
    variables: {
      first: getNumberOfBetsPerPage(),
      skip: getNumberOfBetsPerPage() * ownedBet.pageNumber,
      orderBy: ownedBet.order.by,
      orderDirection: ownedBet.order.direction,
      userId: address?.toLowerCase(),
      includeTest,
      vfState: ownedBet.vfState,
      subcategoryIds: activeSubCatId,
    },
  });

  let betData: VirtualMarketI[];
  if (data.user === null || data.user.ownedVirtualMarkets.length === 0) {
    betData = [];
  } else {
    assert(data.user.ownedVirtualMarkets !== undefined);
    betData = data.user.ownedVirtualMarkets;
  }

  const newBets: VirtualMarketPlusOptionalBetCommitmentInfoI[] = betData.flatMap((x) => [
    { commitment: null, virtualMarket: x },
  ]);

  return {
    virtualMarketPlusOptionalBetCommitmentInfo: newBets,
    includeTest,
  };
});

export default getOwnedBetsData;
