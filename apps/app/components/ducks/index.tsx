import { Web3Provider } from "@ethersproject/providers";
import { createSlice, PayloadAction, Slice } from "@reduxjs/toolkit";
import { TimeZone } from "@vvo/tzdb";
import type { RootStateT } from "redux/store";
import { SupportedStateWalletEnum } from "utils/chains";
import { defaultTimeZone, getUniqueNotification, localTimeZone, NUMBER_OF_NOTIFICATIONS_PER_LOAD } from "utils/helpers";
import { ActivityType, AppNotificationI, NotificationResponseTypeI, WalletModalStagesEnum } from "utils/types.type";
import { Connector } from "wagmi";

export interface SanctionedI {
  isUserSanctioned: boolean;
  isSanctionedModalOpen: boolean;
}

export interface WalletConnectionI {
  connected: boolean;
  connector: SupportedStateWalletEnum | null;
}

export interface PendingTransactionI {
  chainId: number;
  hash: string;
  message: string;
  account: string;
}

export interface WalletI {
  account?: string;
  chainId?: number;
  connector?: Connector;
  isActive: boolean;
  provider?: Web3Provider;
}

export const initialSanctionedI: SanctionedI = {
  isUserSanctioned: false,
  isSanctionedModalOpen: false,
};

export const initialWalletConnection: WalletConnectionI = {
  connected: false,
  connector: null,
};

export const initialWalletInfo = {
  account: undefined,
  chainId: undefined,
  provider: undefined,
  connector: undefined,
  isActive: false,
};

export const initialAppNotification = {
  notifications: [],
  pageNumber: 1,
  limit: 20,
  hasMore: false,
  isModalClose: true,
};

// Define a type for the slice state
export interface WebAppReducerI {
  selectedGlobalTimeZone: TimeZone;
  isShowPwaModal: boolean;
  showIosChromePwaModal: boolean;
  isShowConnectWalletModal: boolean;
  isShowConnectWallet: boolean;
  isShowTransferModal: boolean;
  isShowTransactionHistoryModal: boolean;
  USDTAddress: string;
  sentTransactionHash: string | undefined;
  pendingTransactions: PendingTransactionI[];
  appNotification: AppNotificationI;
  account: string;
  isShowHelpLink: boolean;
  sanctioned: SanctionedI;
  isConfirmButtonLoading: boolean;
  walletModalStage: WalletModalStagesEnum;
  isCountryBlocked: boolean;
}

// Define the initial state using that type
const initialState: WebAppReducerI = {
  selectedGlobalTimeZone: localTimeZone || defaultTimeZone,
  isShowPwaModal: true,
  showIosChromePwaModal: true,
  isShowConnectWalletModal: false,
  isShowConnectWallet: false,
  sentTransactionHash: undefined,
  isShowTransferModal: false,
  isShowTransactionHistoryModal: false,
  USDTAddress: "",
  pendingTransactions: [],
  appNotification: initialAppNotification,
  account: "",
  isShowHelpLink: true,
  sanctioned: initialSanctionedI,
  isConfirmButtonLoading: false,
  walletModalStage: WalletModalStagesEnum.CONNECT,
  isCountryBlocked: false,
};

export const webAppReducer: Slice<WebAppReducerI> = createSlice({
  name: "webAppReducer",
  // `createSlice` will infer the state type from the `initialState` argument
  initialState,
  reducers: {
    setGlobalTimeZone: (state, action: PayloadAction<TimeZone>) => {
      state.selectedGlobalTimeZone = action.payload;
    },
    setShowPwaModal: (state, action: PayloadAction<boolean>) => {
      state.isShowPwaModal = action.payload;
    },
    setShowIosChromePwaModal: (state, action: PayloadAction<boolean>) => {
      state.showIosChromePwaModal = action.payload;
    },
    setShowConnectWalletModal: (state, action: PayloadAction<boolean>) => {
      state.isShowConnectWalletModal = action.payload;
      state.isShowTransferModal = false;
      state.isShowTransactionHistoryModal = false;
      state.isShowConnectWallet = false;
    },
    setWalletModalStage: (state, action: PayloadAction<WalletModalStagesEnum>) => {
      state.walletModalStage = action.payload;
    },
    setSentTransactionHash: (state, action: PayloadAction<string | undefined>) => {
      state.sentTransactionHash = action.payload;
    },
    setUSDTAddress: (state, action: PayloadAction<string>) => {
      state.USDTAddress = action.payload;
    },
    setPendingTransaction: (state, action: PayloadAction<PendingTransactionI[]>) => {
      state.pendingTransactions = action.payload;
    },
    setIsUserSanctioned: (state, action: PayloadAction<boolean>) => {
      state.sanctioned.isUserSanctioned = action.payload;
    },
    setIsConfirmButtonLoading: (state, action: PayloadAction<boolean>) => {
      state.isConfirmButtonLoading = action.payload;
    },
    setIsSanctionedModalOpen: (state, action: PayloadAction<boolean>) => {
      state.sanctioned.isSanctionedModalOpen = action.payload;
    },
    setToggleNotificationModal: (state, action: PayloadAction<boolean>) => {
      return { ...state, appNotification: { ...state.appNotification, isModalClose: action.payload } };
    },
    setInitNotificationResponse: (state, action: PayloadAction<NotificationResponseTypeI[]>) => {
      const newNotifications = action.payload;
      const oldPlusNewNotifications = getUniqueNotification([
        ...state.appNotification.notifications,
        ...newNotifications,
      ]);

      const hasMore = newNotifications.length >= NUMBER_OF_NOTIFICATIONS_PER_LOAD ? true : false;

      if (newNotifications.length > 0)
        return {
          ...state,
          appNotification: {
            ...state.appNotification,
            notifications: oldPlusNewNotifications,
            hasMore,
          },
        };
      else return { ...state, appNotification: { ...state.appNotification, hasMore } };
    },
    setNotificationResponse: (state, action: PayloadAction<NotificationResponseTypeI[]>) => {
      const newNotifications = action.payload;
      const oldPlusNewNotifications = getUniqueNotification([
        ...state.appNotification.notifications,
        ...newNotifications,
      ]);
      const hasMore = newNotifications.length >= NUMBER_OF_NOTIFICATIONS_PER_LOAD ? true : false;

      if (newNotifications.length > 0)
        return {
          ...state,
          appNotification: {
            ...state.appNotification,
            pageNumber: state.appNotification.pageNumber + 1,
            notifications: oldPlusNewNotifications,
            hasMore,
          },
        };
      else return { ...state, appNotification: { ...state.appNotification, hasMore } };
    },
    setIncreaseNotificationPageNumber: (state) => {
      return {
        ...state,
        appNotification: {
          ...state.appNotification,
          pageNumber: state.appNotification.pageNumber + 1,
        },
      };
    },
    setInitalAppNotification: (state) => {
      return {
        ...state,
        appNotification: initialAppNotification,
      };
    },
    resetNotificationResponse: (state, action: PayloadAction<string>) => {
      const readNotification = state.appNotification.notifications.map((notification) => {
        const isGeneralNotification =
          notification.activityType === ActivityType.IS_NEW_VIRTUALFLOOR ||
          notification.activityType === ActivityType.IS_POOL_SIZE;

        if (isGeneralNotification) {
          const accounts = notification.readUsers.split(",");
          accounts.push(action.payload);
          return { ...notification, readUsers: accounts.join() };
        }
        return { ...notification, isRead: true };
      });
      return {
        ...state,
        appNotification: {
          ...state.appNotification,
          notifications: readNotification,
        },
      };
    },
    setAccount: (state, action: PayloadAction<string>) => {
      state.account = action.payload;
    },
    setIsShowHelpLink: (state, action: PayloadAction<boolean>) => {
      state.isShowHelpLink = action.payload;
    },
    setIsCountryBlocked: (state, action: PayloadAction<boolean>) => {
      state.isCountryBlocked = action.payload;
    },
  },
});

export const webAppReducerActions = webAppReducer.actions;

// Other code such as selectors can use the imported `RootStateT` type
export const selectWebApp = (state: RootStateT): WebAppReducerI => state.webAppReducer;

export default webAppReducer.reducer;
