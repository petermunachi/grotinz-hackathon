import { createAction, createSlice, PayloadAction, Slice } from "@reduxjs/toolkit";
import { VirtualMarketStateEnum } from "lib/graph";
import {
  GeneralBetListReducerI,
  generalInitialBetListState,
  getBetListReducer,
} from "redux/shared/reducer";
import { completedStatuses, getVfState, goToFirstPage } from "redux/shared/reducer/utils";
import type { RootStateT } from "redux/store";
import { handleSetBetState } from "utils/betState";
import { getNumberOfBetsPerPage, getUniqueBet } from "utils/helpers";
import { BetStatusEnum, ShownFilteredBetStatusesEnum, VirtualMarketPlusOptionalBetCommitmentInfoI } from "utils/types.type";

import getOwnedBetsData from "./thunk";


const initialVfState = getVfState([
  BetStatusEnum.LIVE,
  BetStatusEnum.AWAITING_RESULT,
  BetStatusEnum.CHALLENGE_PERIOD,
  BetStatusEnum.CANCELLED,
  BetStatusEnum.RESOLVED,
  BetStatusEnum.UNRESOLVED,
]);

export interface OwnedBetListReducerI extends GeneralBetListReducerI {
  vfState: VirtualMarketStateEnum[];
}
const createInitialState = (): OwnedBetListReducerI => ({
  ...generalInitialBetListState,
  order: { ...generalInitialBetListState.order, by: 'tCreated' },
  vfState: initialVfState,
});

const initialState: OwnedBetListReducerI = createInitialState();

export const resetOwnedBetsState = createAction("ownedBets/resetState");

export const ownedBetReducer: Slice<OwnedBetListReducerI> = createSlice({
  name: "ownedBetsReducer",
  // `createSlice` will infer the state type from the `initialState` argument
  initialState,
  // @ts-ignore
  reducers: {
    ...getBetListReducer,
    setFilteredBetStatuses: (state, action: PayloadAction<BetStatusEnum[]>) => {
      state.filteredBetStatuses = action.payload;
      let newShownStatuses: (ShownFilteredBetStatusesEnum | BetStatusEnum)[] = action.payload;
      if (action.payload.some(status => completedStatuses.includes(status))) {
        newShownStatuses = action.payload.filter((status) => !completedStatuses.includes(status)) as unknown as ShownFilteredBetStatusesEnum[];
        newShownStatuses.push(ShownFilteredBetStatusesEnum.COMPLETED);
      }
      state.shownFilteredBetStatuses = [...newShownStatuses] as ShownFilteredBetStatusesEnum[];

      if (action.payload.length === 0) state.vfState = initialVfState;
      else state.vfState = getVfState(action.payload);
      goToFirstPage(state);
    },
    setClearFilters: (state) => {
      getBetListReducer.setClearFilters(state);
      state.vfState = initialVfState;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(resetOwnedBetsState, () => createInitialState())
      .addCase(getOwnedBetsData.fulfilled, (state, action) => {
      const {
        includeTest,
        virtualMarketPlusOptionalBetCommitmentInfo,
      } = action.payload;

      // setIsTestMode Logic 'dispatch(actions.setIsTestMode(includeTest))'
      const pageNumber = state.isTestMode === includeTest ? state.pageNumber : 0;
      state.pageNumber = pageNumber;
      state.isTestMode = includeTest;

      // setCurrentBets Logic 'dispatch(actions.setCurrentBets(virtualMarketPlusOptionalBetCommitmentInfo))'
      const newBets = virtualMarketPlusOptionalBetCommitmentInfo;

      if (newBets.length > 0) {
        const oldPlusNewBets = getUniqueBet([...state.currentBets, ...newBets]);
        const filteredBets = oldPlusNewBets.filter((bet: VirtualMarketPlusOptionalBetCommitmentInfoI) => {
          const betSubcategoryId = bet.virtualMarket.subcategory.id;
          let isSubcategoryIdSelected = true;
          if (state.selectedSubcategoriesId.length > 0) isSubcategoryIdSelected = state.selectedSubcategoriesId.includes(betSubcategoryId);

          const betStatus = handleSetBetState(bet.virtualMarket).status;
          let isSelectedBetStatus = true;
          if (state.filteredBetStatuses.length > 0) isSelectedBetStatus = state.filteredBetStatuses.includes(betStatus);

          return isSubcategoryIdSelected && isSelectedBetStatus;
        });

        state.currentBets = filteredBets;
      };

      const hasMore = newBets.length >= getNumberOfBetsPerPage();
      state.hasMore = hasMore;

      // setIsDataInitiallyCalled Logic 'dispatch(actions.setIsDataInitiallyCalled(isDataInitiallyCalled))'
      state.isDataInitiallyCalled = true;

      // setIsLoading Logic 'dispatch(actions.setIsLoading(isDataInitiallyCalled))'
      state.isLoading = false;

    });
  },
});

export const { actions } = ownedBetReducer;

// Other code such as selectors can use the imported `RootStateT` type
export const selectOwnedBet = (state: RootStateT): OwnedBetListReducerI => state.ownedBetReducer;

export default ownedBetReducer.reducer;
