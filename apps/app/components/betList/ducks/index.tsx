import { createSlice, PayloadAction, Slice } from "@reduxjs/toolkit";
import { VirtualMarketStateEnum } from "lib/graph";
import {
  GeneralBetListReducerI,
  generalInitialBetListState,
  getBetListReducer,
} from "redux/shared/reducer";
import { getVfState, goToFirstPage } from "redux/shared/reducer/utils";
import type { RootStateT } from "redux/store";
import { BetStatusEnum } from "utils/types.type";

import getBetListData from "./thunk";

export interface BetListReducerI extends GeneralBetListReducerI {
  vfState: VirtualMarketStateEnum[];
}

export const initialSelectedBetListStatuses = [
  BetStatusEnum.LIVE,
  BetStatusEnum.AWAITING_RESULT,
  BetStatusEnum.CHALLENGE_PERIOD,
];

const initialVfState = getVfState(initialSelectedBetListStatuses);

const initialBetListState = {
  ...generalInitialBetListState,
  vfState: initialVfState,
};

export const betListReducer: Slice<BetListReducerI> = createSlice({
  name: "betListReducer",
  initialState: initialBetListState,
  // @ts-ignore
  reducers: {
    ...getBetListReducer,
    setFilteredBetStatuses: (state, action: PayloadAction<BetStatusEnum[]>) => {

      state.filteredBetStatuses = action.payload;
      // @ts-ignore
      state.shownFilteredBetStatuses = action.payload;

      if (action.payload.length === 0) state.vfState = initialVfState;
      else state.vfState = getVfState(action.payload);
      goToFirstPage(state);
    },
    setClearFilters: (state) => {
      getBetListReducer.setClearFilters(state);
      state.vfState = initialVfState;
    },
    setReset: () => {
      return initialBetListState;
    },
  },
  extraReducers: (builder) => {
    builder.addCase(getBetListData.fulfilled, (state, action) => {
      const { hasMore, currentBets, includeTest } = action.payload;

      state.hasMore = hasMore;
      state.isTestMode = includeTest;
      state.currentBets = currentBets;
      state.isLoading = false;

      if (!state.isDataInitiallyCalled) state.isDataInitiallyCalled = true;
    });
  },
});

export const { actions } = betListReducer;

// Other code such as selectors can use the imported `RootStateT` type
export const selectBetList = (state: RootStateT): BetListReducerI => state.betListReducer;

export default betListReducer.reducer;
