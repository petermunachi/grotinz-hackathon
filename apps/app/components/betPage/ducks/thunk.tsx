import { createAsyncThunk } from "@reduxjs/toolkit";
import client from "config/apolloConfig";
import { VIRTUAL_FLOOR } from "graphql/queries";
import { handleSetBetState } from "utils/betState";
import { enrichVirtualMarketTimingFromChain } from "web3Api/marketTiming";

import { VirtualMarketI } from "components/shared/Types.type";

const getBetPageData = createAsyncThunk("getBetPageData", async (maybeVfIntId: string | null) => {

  const { data } = await client.query<{ virtualMarkets: VirtualMarketI[] }>({
    query: VIRTUAL_FLOOR,
    variables: {
      vfIntId: maybeVfIntId,
    },
    fetchPolicy: "network-only",
  });

  const rawVF = data.virtualMarkets[0] as VirtualMarketI | null;
  const newVF = rawVF ? await enrichVirtualMarketTimingFromChain(rawVF) : null;
  const betState = newVF ? handleSetBetState(newVF) : null;

  return {
    virtualMarket: newVF,
    betState
  };
});

export default getBetPageData;
