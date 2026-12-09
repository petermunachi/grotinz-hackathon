import { createSlice, PayloadAction, Slice } from "@reduxjs/toolkit";
import type { RootStateT } from "redux/store";

interface NftStorageApiKeyState {
  nftStorageApiKey: string;
}

const initialState: NftStorageApiKeyState = {
  nftStorageApiKey: "",
};

const nftStorageApiKeySlice: Slice<NftStorageApiKeyState> = createSlice({
  name: "nftStorageApiKey",
  initialState,
  reducers: {
    setNftStorageApiKey: (state, action: PayloadAction<string>) => {
      state.nftStorageApiKey = action.payload;
    },
    clearNftStorageApiKey: (state) => {
      state.nftStorageApiKey = "";
    },
  },
});

export const { setNftStorageApiKey, clearNftStorageApiKey } = nftStorageApiKeySlice.actions;

export const selectNftStorageApiKey = (state: RootStateT): string => state.nftStorageApiKey.nftStorageApiKey;

export default nftStorageApiKeySlice.reducer;
