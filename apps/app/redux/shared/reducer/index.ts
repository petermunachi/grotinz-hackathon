import { PayloadAction } from "@reduxjs/toolkit";
import {
  AllSubcategoriesI,
  BetStatusEnum,
  DirectionsEnum,
  OrderI,
  ShownFilteredBetStatusesEnum,
  VirtualMarketPlusOptionalBetCommitmentInfoI,
} from "utils/types.type";

import { goToFirstPage, initialSubcategories, ReduxStateI, toggleSortDirection } from "./utils";

// Define a type for the slice state

export interface GeneralBetListReducerI {
  currentBets: VirtualMarketPlusOptionalBetCommitmentInfoI[];
  filteredBetStatuses: BetStatusEnum[];
  shownFilteredBetStatuses: ShownFilteredBetStatusesEnum[];
  hasMore: boolean;
  pageNumber: number;
  isTestMode: boolean;
  order: OrderI;
  searchText: string | null | undefined;
  selectedSubcategoriesId: (keyof AllSubcategoriesI)[];
  allSubcategoriesObj: AllSubcategoriesI;
  resultTimeDirection: DirectionsEnum | null;
  poolAmountDirection: DirectionsEnum | null;
  isLoading: boolean;
  isDataInitiallyCalled: boolean;
  categoryIds: string[];
}

const initialOrder = {
  by: "totalSupply",
  direction: DirectionsEnum.DESCEND,
};

// Define the initial state using that type
export const generalInitialBetListState: GeneralBetListReducerI = {
  currentBets: [],
  filteredBetStatuses: [],
  shownFilteredBetStatuses: [],
  hasMore: false,
  pageNumber: 0,
  isTestMode: false,
  order: initialOrder,
  searchText: "",
  allSubcategoriesObj: initialSubcategories,
  selectedSubcategoriesId: [],
  resultTimeDirection: DirectionsEnum.DESCEND,
  poolAmountDirection: null,
  isLoading: false,
  isDataInitiallyCalled: false,
  categoryIds: [],
};

export const getBetListReducer = {
  setSortByResultTime: (state: ReduxStateI, action: PayloadAction<DirectionsEnum | null>) => {
    let direction;
    if (action.payload) direction = action.payload;
    else direction = toggleSortDirection(state.resultTimeDirection);

    state.resultTimeDirection = direction;
    state.order = {
      by: "tResultSetMin",
      direction,
    };
    state.poolAmountDirection = null;
    goToFirstPage(state);
  },
  setSortByPoolAmount: (state: ReduxStateI, action: PayloadAction<DirectionsEnum | null>) => {
    let direction;
    if (action.payload) direction = action.payload;
    else direction = toggleSortDirection(state.poolAmountDirection);

    state.poolAmountDirection = direction;
    state.order = {
      by: "totalSupply",
      direction,
    };
    state.resultTimeDirection = null;
    goToFirstPage(state);
  },
  setSearchText: (state: ReduxStateI, action: PayloadAction<string|null|undefined>) => {
    if (state.searchText !== action.payload) {
      state.searchText = action.payload;
      goToFirstPage(state);
    }
  },
  setHasMore: (state: ReduxStateI, action: PayloadAction<boolean>) => {
    state.hasMore = action.payload;
  },
  setIsLoading: (state: ReduxStateI, action: PayloadAction<boolean>) => {
    state.isLoading = action.payload;
  },
  setAddPageNumber: (state: ReduxStateI, action: PayloadAction<number | undefined | null>) => {
    if(action.payload) state.pageNumber = action.payload;
    else state.pageNumber = state.pageNumber + 1;
  },
  setIsTestMode: (state: ReduxStateI, action: PayloadAction<boolean>) => {
    const pageNumber = state.isTestMode === action.payload ? state.pageNumber : 0;
    state.pageNumber = pageNumber;
    state.isTestMode = action.payload;
  },
  setIsDataInitiallyCalled: (state: ReduxStateI, action: PayloadAction<boolean>) => {
    state.isDataInitiallyCalled = action.payload;
  },
  setSelectedSubcategoryIds: (state: ReduxStateI, action: PayloadAction<(keyof AllSubcategoriesI)[]>) => {
    state.selectedSubcategoriesId = action.payload;

    if (action.payload?.length > 0) {
      const newSelectedCategories = { ...state.allSubcategoriesObj };
      Object.keys(newSelectedCategories).forEach((key) => {
        if (action.payload.includes(key as keyof AllSubcategoriesI)) {
          newSelectedCategories[key as keyof AllSubcategoriesI] = true;
        } else {
          newSelectedCategories[key as keyof AllSubcategoriesI] = false;
        }
      });
      state.allSubcategoriesObj = newSelectedCategories;
    } else {
      state.allSubcategoriesObj= initialSubcategories;
    }
    goToFirstPage(state);
  },
  setSelectedCategoryId: (state: ReduxStateI, action: PayloadAction<string[]>) => {
    state.categoryIds = action.payload;
    goToFirstPage(state);
  },
  setClearSearch: (state: ReduxStateI) => {
    state.searchText = "";
  },
  setClearFilters: (state: ReduxStateI) => {
    state.filteredBetStatuses = generalInitialBetListState.filteredBetStatuses;
    state.shownFilteredBetStatuses = generalInitialBetListState.shownFilteredBetStatuses;
    state.hasMore = generalInitialBetListState.hasMore;
    state.selectedSubcategoriesId = generalInitialBetListState.selectedSubcategoriesId;
    state.allSubcategoriesObj = generalInitialBetListState.allSubcategoriesObj;
    goToFirstPage(state);
  },
};
