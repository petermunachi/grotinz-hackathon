import React, { useEffect } from "react";
import { useRouter } from "next/router";
import { useAppDispatch } from "redux/store";
import { useAccount } from "wagmi";

import BetListPageLayout from "components/layouts/BetListLayout";

import getOwnedBetsData from "./ducks/thunk";
import { actions } from "./ducks";

const OwnedBetsPage = () => {
  const { address } = useAccount();
  const { isReady } = useRouter();
  const dispatch = useAppDispatch();

  const getMoreData = () => {
    dispatch(getOwnedBetsData({ address }));
  };

  useEffect(() => {
    if (address && isReady) {
      dispatch(actions.setIsLoading(true));
      getMoreData();
      dispatch(actions.setAddPageNumber(0));
    }
  }, [address, isReady,]);

  return (
    <BetListPageLayout hasConnectWallet />
  );
};

export default OwnedBetsPage;
