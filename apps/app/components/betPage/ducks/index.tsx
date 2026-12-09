import { createSlice, PayloadAction, Slice } from "@reduxjs/toolkit";
import type { RootStateT } from "redux/store";
import { BetInfoI, BetStateEnum, handleSetBetState, isRunning } from "utils/betState";
import { colors } from "utils/colors";
import { extractIpfsHash } from "utils/helpers";
import { OutcomeWithColorI } from "utils/types.type";

import { VirtualMarketI } from "components/shared/Types.type";

import getBetPageData from "./thunk";

// Define a type for the slice state
export interface BetPageReducerI {
  virtualMarket: VirtualMarketI | null;
  betState: BetInfoI | null;
  betData: OutcomeWithColorI[];
  winningBet: OutcomeWithColorI | null;
  chosenBet: OutcomeWithColorI | null;
  uiState: BetStateEnum | null;
  isBetOpen: boolean;
  userSpecificVirtualMarket: VirtualMarketI | null;
  isUserAdmin: boolean;
  isBetPageLoading: boolean;
  isShowPaymentTokenInsufficient: boolean;
  creatorAddress: string | undefined; // Stored separately to prevent Apollo cache normalization from overwriting it
}

// Define the initial state using that type
const initialState: BetPageReducerI = {
  virtualMarket: null,
  betState: null,
  betData: [],
  winningBet: null,
  chosenBet: null,
  uiState: null,
  isBetOpen: false,
  userSpecificVirtualMarket: null,
  isUserAdmin: false,
  isBetPageLoading: false,
  isShowPaymentTokenInsufficient: false,
  creatorAddress: undefined,
};

export const betPageReducer: Slice<BetPageReducerI> = createSlice({
  name: "betPageReducer",
  // `createSlice` will infer the state type from the `initialState` argument
  initialState,
  reducers: {
    setVirtualMarket: (state, action: PayloadAction<VirtualMarketI | null>) => {
      const vf = action.payload;
      const newData =
        vf?.outcomes
          .slice()
          .sort((a, b) => a.index - b.index)
          .map((d, i) => {
            const colorIndex = i % 16;
            return { ...d, color: colors[colorIndex], index: d.index + 1 };
          }) || [];

      let isBetOpen = false;

      if (vf) {
        if (vf.winningOutcome && newData) state.winningBet = newData[vf.winningOutcome.index];

        state.betState = handleSetBetState(vf);
        state.uiState = handleSetBetState(vf)?.uiState;
        isBetOpen = isRunning(vf);
      }

      const opponents = action.payload?.opponents.map(opponent => ({
        ...opponent,
        image: extractIpfsHash(opponent.image).base32Url
      })) as unknown as any;

      let payload = action.payload;

      if (action.payload) {
        payload = { ...action.payload, opponents: opponents };
      }

      state.virtualMarket = payload;
      state.betData = newData;
      state.isBetOpen = isBetOpen;
    },
    setChosenBet: (state, action: PayloadAction<OutcomeWithColorI | null>) => {
      state.chosenBet = action.payload;
    },
    setBetState: (state, action: PayloadAction<BetInfoI | null>) => {
      state.betState = action.payload;
    },
    setUserRole: (state, action: PayloadAction<boolean>) => {
      state.isUserAdmin = action.payload;
    },
    setIsBetPageLoading: (state, action: PayloadAction<boolean>) => {
      state.isBetPageLoading = action.payload;
    },
    setUserSpecificVirtualMarket: (state, action: PayloadAction<VirtualMarketI | null>) => {
      state.userSpecificVirtualMarket = action.payload;
    },
    setIsShowPaymentTokenInsufficient: (state, action: PayloadAction<boolean>) => {
      state.isShowPaymentTokenInsufficient = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder.addCase(getBetPageData.fulfilled, (state, action) => {
      const { virtualMarket, betState } = action.payload;

      if (betState) {
        state.betState = betState;
      }

      const vf = virtualMarket;
      const newData =
        vf?.outcomes
          .slice()
          .sort((a, b) => a.index - b.index)
          .map((d, i) => {
            const colorIndex = i % 16;
            return { ...d, color: colors[colorIndex], index: d.index + 1 };
          }) || [];

      let isBetOpen = false;

      if (vf) {
        if (vf.winningOutcome && newData) state.winningBet = newData[vf.winningOutcome.index];

        state.betState = handleSetBetState(vf);
        state.uiState = handleSetBetState(vf)?.uiState;
        isBetOpen = isRunning(vf);
      }
      const opponents = vf?.opponents.map(opponent => ({
        ...opponent,
        image: extractIpfsHash(opponent.image).base32Url
      })) as unknown as any;

      let payload = vf;

      if (vf) {
        payload = { ...vf, opponents: opponents };
      }

      state.virtualMarket = payload;
      state.betData = newData;
      state.isBetPageLoading = false;
      state.isBetOpen = isBetOpen;
      
      // Extract and store creator address immediately from the fresh query result
      // This happens before Apollo cache normalization can affect it
      if (vf?.creator?.id) {
        state.creatorAddress = vf.creator.id;
      }

    });
  },
});

export const {
  setChosenBet,
  setBetState,
  setUserRole,
  setUserSpecificVirtualMarket,
  setIsShowPaymentTokenInsufficient,
  setIsBetPageLoading,
} = betPageReducer.actions;

// Other code such as selectors can use the imported `RootStateT` type
export const selectBetPageReducer = (state: RootStateT): BetPageReducerI => state.betPageReducer;

export default betPageReducer.reducer;
