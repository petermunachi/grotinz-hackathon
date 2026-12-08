import { createAction, createSlice, PayloadAction, Slice } from "@reduxjs/toolkit";
import assert from "assert";
import {
  GeneralBetListReducerI,
  generalInitialBetListState,
  getBetListReducer,
} from "redux/shared/reducer";
import { completedStatuses, goToFirstPage, toggleSortDirection } from "redux/shared/reducer/utils";
import { RootStateT } from "redux/store";
import { BetStateEnum, handleSetBetState } from "utils/betState";
import {
  BetStatusEnum,
  DirectionsEnum,
  PlacedBetStatusEnum,
  ShownFilteredBetStatusesEnum,
  VirtualMarketPlusOptionalBetCommitmentInfoI,
} from "utils/types.type";

import getBetPlacedData from "./thunk";

export const BET_PAGE_NUMBER_OF_BET = 1000;
// Define a type for the slice state

export interface PaidOutStatusI {
  claimed: boolean;
  unclaimed: boolean;
}

export const initialPaidOutStatus: PaidOutStatusI = {
  claimed: false,
  unclaimed: false,
};

export interface PlacedBetsReducerI extends GeneralBetListReducerI {
  betAtOrderDirection: DirectionsEnum | null;
  selectedPaidOutStatuses: (keyof PaidOutStatusI)[];
  paidOutStatus: PaidOutStatusI;
}

// Define the initial state using that type
const createInitialState = (): PlacedBetsReducerI => ({
  ...generalInitialBetListState,
  betAtOrderDirection: null,
  selectedPaidOutStatuses: [],
  paidOutStatus: initialPaidOutStatus,
});

const initialState: PlacedBetsReducerI = createInitialState();

export const resetPlacedBetsState = createAction("betPlaced/resetState");

export const handleSortByCommitmentTime = (
  direction: DirectionsEnum,
  currentBets: VirtualMarketPlusOptionalBetCommitmentInfoI[]
) => {
  const items = [...currentBets];

  if (direction === DirectionsEnum.ASCEND && items?.length > 0) {
    items.sort((a, b) => {
      assert(a.commitment);
      assert(b.commitment);
      return Number(a.commitment.timeOfCommitment) - Number(b.commitment.timeOfCommitment);
    });
  }
  if (direction == DirectionsEnum.DESCEND && items?.length > 0) {
    items.sort((a, b) => {
      assert(a.commitment);
      assert(b.commitment);
      return Number(b.commitment.timeOfCommitment) - Number(a.commitment.timeOfCommitment);
    });
  }
  return items;
};

export const betPlacedReducer: Slice<PlacedBetsReducerI> = createSlice({
  name: "betPlacedReducer",
  initialState,
  // @ts-ignore
  reducers: {
    ...getBetListReducer,
    setSelectPaidOutStatus: (state, action: PayloadAction<PaidOutStatusI>) => {
      const activePaidOutStatus = [] as (keyof PaidOutStatusI)[];
      if (action.payload.claimed) activePaidOutStatus.push("claimed");
      else if (action.payload.unclaimed) activePaidOutStatus.push("unclaimed");

      state.selectedPaidOutStatuses = activePaidOutStatus;
      state.paidOutStatus = action.payload;
      goToFirstPage(state);
    },
    setSortByBetAt: (state: PlacedBetsReducerI, action: PayloadAction<DirectionsEnum | null>) => {
      let direction;
      if (action.payload) direction = action.payload;
      else direction = toggleSortDirection(state.betAtOrderDirection);

      state.betAtOrderDirection = direction;
      state.poolAmountDirection = null;
      goToFirstPage(state);
    },
    setSortByPoolAmount: (state: PlacedBetsReducerI, action: PayloadAction<DirectionsEnum | null>) => {
      getBetListReducer.setSortByPoolAmount(state, action);
      state.betAtOrderDirection = null;
    },
    setFilteredBetStatuses: (state, action: PayloadAction<BetStatusEnum[]>) => {
      state.filteredBetStatuses = action.payload;
      let newShownStatuses: (ShownFilteredBetStatusesEnum | BetStatusEnum)[] = action.payload;
      if (action.payload.some(status => completedStatuses.includes(status))) {
        newShownStatuses = action.payload.filter((status) => !completedStatuses.includes(status)) as unknown as ShownFilteredBetStatusesEnum[];
        newShownStatuses.push(ShownFilteredBetStatusesEnum.COMPLETED);
      }
      state.shownFilteredBetStatuses = [...newShownStatuses] as ShownFilteredBetStatusesEnum[];
      goToFirstPage(state);
    },
    setClearFilters: (state) => {
      getBetListReducer.setClearFilters(state);
      state.selectedPaidOutStatuses = initialState.selectedPaidOutStatuses;
      state.paidOutStatus = initialState.paidOutStatus;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(resetPlacedBetsState, () => createInitialState())
      .addCase(getBetPlacedData.fulfilled, (state, action) => {
      const { includeTest = false, sortNewPlacedBets, } = action.payload;

      // setIsTestMode Logic 'dispatch(actions.setIsTestMode(includeTest))'
      const pageNumber = state.isTestMode === includeTest ? state.pageNumber : 0;
      state.pageNumber = pageNumber;
      state.isTestMode = includeTest;

      // setCurrentBets Logic 'dispatch(actions.setCurrentBets(sortNewPlacedBets))'
      const newBets = state.betAtOrderDirection
        ? handleSortByCommitmentTime(state.betAtOrderDirection, sortNewPlacedBets)
        : sortNewPlacedBets;

      if (newBets?.length > 0) {
        const filteredBets = newBets.filter(
          (placedBet: VirtualMarketPlusOptionalBetCommitmentInfoI) => {
            assert(placedBet.commitment !== null, "placedBet.commitment !== null");
            const commitment = placedBet.commitment;
            const { commitmentOutcome, amountCommitted, claimedBalance } = commitment;
            const betSubcategoryId = placedBet.virtualMarket.subcategory.id;
            const { status, uiState } = handleSetBetState(placedBet.virtualMarket);
            const isUnclaimed =
              commitmentOutcome !== PlacedBetStatusEnum.LOST && uiState === BetStateEnum.Claimable;
            let isSubcategoryIdSelected = true;
            if (state.selectedSubcategoriesId?.length > 0) {
              isSubcategoryIdSelected = state.selectedSubcategoriesId?.includes(betSubcategoryId);
            }
            const isPaidOutChecked = state.selectedPaidOutStatuses?.includes("claimed");
            const isWaitingToBePaidOutChecked = state.selectedPaidOutStatuses?.includes("unclaimed");

            if (isSubcategoryIdSelected) {
              if (
                (
                  isPaidOutChecked &&
                  amountCommitted === 0 &&
                  claimedBalance > 0
                ) || (
                  isWaitingToBePaidOutChecked &&
                  amountCommitted > 0 &&
                  claimedBalance === 0 &&
                  isUnclaimed
                )
              ) {
                return true;
              } else if (state.filteredBetStatuses?.length > 0) {
                return state.filteredBetStatuses?.includes(status);
              } else return true;
            }
          }
        );

        state.currentBets = filteredBets;
      }

      const hasMore = newBets?.length >= BET_PAGE_NUMBER_OF_BET;
      state.hasMore = hasMore;

      // setIsDataInitiallyCalled Logic 'dispatch(actions.setIsDataInitiallyCalled(isDataInitiallyCalled))'
      state.isDataInitiallyCalled = true;

      // setIsLoading Logic 'dispatch(actions.setIsLoading(isDataInitiallyCalled))'
      state.isLoading = false;

    });
  },
});

export const { actions } = betPlacedReducer;

// Other code such as selectors can use the imported `RootStateT` type
export const selectBetPlaced = (state: RootStateT): PlacedBetsReducerI => state.betPlacedReducer;

export default betPlacedReducer.reducer;
