import { TypedUseSelectorHook, useDispatch, useSelector } from "react-redux";
import createIdbStorage from "@piotr-cz/redux-persist-idb-storage";
import { configureStore } from "@reduxjs/toolkit";
import { combineReducers } from "redux";
import { persistReducer } from "redux-persist";
import defaultStorage from "redux-persist/lib/storage";
import storageSession from "redux-persist/lib/storage/session";
import { INDEXDB_NAME, INDEXDB_STORE_NAME } from "utils/helpers";

import betListReducer from "components/betList/ducks";
import betPageReducer from "components/betPage/ducks";
import betPlacedReducer from "components/betsPlacedPage/ducks";
import createBetReducer from "components/createBetPage/ducks";
import nftStorageApiKeyReducer from "components/createBetPage/ducks/nftStorageApiKey";
import webAppReducer from "components/ducks";
import ownedBetReducer from "components/ownedBetsPage/ducks";
import profileManagementReducer from "components/profileUi/ducks";

const indexedDb = globalThis.indexedDB
  ? createIdbStorage({ name: INDEXDB_NAME, storeName: INDEXDB_STORE_NAME })
  : defaultStorage;

const webAppPersistConfig = {
  key: "webAppReducer",
  storage: indexedDb,
  blacklist: ["appNotification"],
  whitelist: [
    "sentTransactionHash",
    "selectedGlobalTimeZone",
    "isShowPwaModal",
    "walletConnection",
    "connectionStage",
    
    "USDTAddress",
    "pendingTransactions",
    "isShowHelpLink",
  ],
};

// const betListPersistedData = [
//   "filteredBetStatuses",
//   "betStatus",
//   "order",
//   "searchText",
//   "selectedSubcategoriesId",
//   "allSubcategoriesObj",
//   "resultTimeDirection",
//   "poolAmountDirection",
//   "vfState"
// ];

// const betListBlackList = ["currentBets"];

// const betListPersistConfig = {
//   key: "betListReducer",
//   storage: indexedDb,
//   blacklist: betListBlackList,
//   whitelist: betListPersistedData,
// };

// const ownedBetPersistConfig = {
//   key: "ownedBetReducer",
//   storage: indexedDb,
//   blacklist: betListBlackList,
//   whitelist: betListPersistedData,
// };

// const betPlacedPersistConfig = {
//   key: "betPlacedReducer",
//   storage: indexedDb,
//   blacklist: betListBlackList,
//   whitelist: [
//     ...betListPersistedData,
//     "betAtOrderDirection",
//     "selectedPaidOutStatuses"
//   ],
// };

// const betPagePersistConfig = {
//   key: "betPageReducer",
//   storage: indexedDb,
// };

const nftStorageApiKeyPersistConfig = {
  key: "nftStorageApiKey",
  storage: defaultStorage,
};

const createBetPersistConfig = {
  key: "createBetReducer",
  storage: storageSession,
  blacklist: ["step"],
};

const rootReducer = combineReducers({
  webAppReducer: persistReducer(webAppPersistConfig, webAppReducer),
  createBetReducer: persistReducer(createBetPersistConfig, createBetReducer),
  nftStorageApiKey: persistReducer(nftStorageApiKeyPersistConfig, nftStorageApiKeyReducer),
  betPageReducer,
  betListReducer,
  ownedBetReducer,
  betPlacedReducer,
  profileManagement: profileManagementReducer,
});

const store = configureStore({
  reducer: rootReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false,
    }),
});

export type AppDispatch = typeof store.dispatch;
export type RootStateT = ReturnType<typeof store.getState>;

// Use throughout your app instead of plain `useDispatch` and `useSelector`
export const useAppDispatch = () => useDispatch<AppDispatch>();
export const useAppSelector: TypedUseSelectorHook<RootStateT> = useSelector;

export default store;
