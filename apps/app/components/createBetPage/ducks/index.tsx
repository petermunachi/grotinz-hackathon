import { RoomEventInfo } from "@grotinz/contracts/contracts";
import { createSlice, PayloadAction, Slice } from "@reduxjs/toolkit";
import { TimeZone } from "@vvo/tzdb";
import type { RootStateT } from "redux/store";
import { CategoryIdEnum } from "utils/categories";
import { BetDatesTypeEnum, LooseObjectI, NumbersOfOpponentsEnum } from "utils/types.type";

import { PaymentTokenI } from "components/shared/Types.type";

type StepsT = 0 | 1 | 2 | 3 | 4 | 5 | 6;

export interface OptionI {
  title: string;
  id: string;
}

export interface SourcesI {
  title: string;
  url: string;
  id: string;
}

export interface LocalOpponentI {
  image: string;
  id: string;
}

export interface BetDatesI {
  [BetDatesTypeEnum.T_OPEN]: number;
  [BetDatesTypeEnum.T_CLOSE]: number;
  [BetDatesTypeEnum.T_RESOLVE]: number;
}

export enum BetLimitTypeEnum {
  MAX = "max",
  MIN = "min",
}

export interface BetLimitI {
  [BetLimitTypeEnum.MAX]?: number;
  [BetLimitTypeEnum.MIN]?: number;
}

// Define a type for the slice state
export interface CreateBetReducerI {
  createBetForm: {
    paymentToken: PaymentTokenI;
    categoryId: RoomEventInfo["category"];
    subcategorySubId: RoomEventInfo["subcategory"];
    title: string;
    description: string;
    opponents: LocalOpponentI[];
    videoSrc: string;
    resultSources: SourcesI[];
    isListed: true;
    outcomes: OptionI[];
    multiplier: number;
    rake: number;
    betLimit: BetLimitI;
    betDates: BetDatesI | null;
    startingPot: number;
  };
  step: StepsT;
  selectedTimeZone: TimeZone | null;
  betType: NumbersOfOpponentsEnum | null;
}

// Define the initial state using that type
const initialState: CreateBetReducerI = {
  createBetForm: {
    paymentToken: {
      name: "",
      address: "",
      decimals: 0,
      symbol: "",
      id: "",
      isTest: false,
      isWhitelisted: false,
    },
    categoryId: "",
    subcategorySubId: "",
    title: "",
    description: "",
    opponents: [],
    videoSrc: "",
    resultSources: [{ title: "", url: "", id: `source#${ Math.random() }` }],
    isListed: true,
    outcomes: [
      { title: "", id: `option#${ Math.random() }` },
      { title: "", id: `option#${ Math.random() }` },
    ],
    multiplier: 0,
    rake: 0,
    betLimit: {
      min: undefined,
      max: undefined,
    },
    betDates: null,
    startingPot: 0,
  },
  selectedTimeZone: null,
  step: 0,
  betType: null,
};

export const createBetReducer: Slice<CreateBetReducerI> = createSlice({
  name: "createBetReducer",
  // `createSlice` will infer the state type from the `initialState` argument
  initialState,
  reducers: {
    setFormData: (state, action: PayloadAction<LooseObjectI>) => {
      state.createBetForm = { ...state.createBetForm, ...action.payload };
    },
    setCategoryId: (state, action: PayloadAction<CategoryIdEnum>) => {
      return {
        ...initialState,
        step: 2,
        createBetForm: { ...initialState.createBetForm, categoryId: action.payload },
      };
    },
    removeFormData: (state) => {
      return { ...initialState, step: state.step };
    },
    setCreateBetTimeZone: (state, action: PayloadAction<TimeZone>) => {
      state.selectedTimeZone = action.payload;
    },
    setGlobalBetType: (state, action: PayloadAction<NumbersOfOpponentsEnum>) => {
      state.betType = action.payload;
    },
    removeStepsData: (state) => {
      state.step = 0;
    },
    previousStep: (state) => {
      if (state.step > 1) state.step = (state.step - 1) as StepsT;
    },
    nextStep: (state) => {
      state.step = (state.step + 1) as StepsT;
    },
    setStep: (state, action: PayloadAction<StepsT>) => {
      state.step = action.payload;
    },
  },
});

export const {
  setFormData,
  removeFormData,
  removeStepsData,
  setGlobalBetType,
  setStep,
  setCreateBetTimeZone,
  previousStep,
  setCategoryId,
  nextStep,
} = createBetReducer.actions;

// Other code such as selectors can use the imported `RootStateT` type
export const selectCreateBetForm = (state: RootStateT): CreateBetReducerI => state.createBetReducer;

export default createBetReducer.reducer;
