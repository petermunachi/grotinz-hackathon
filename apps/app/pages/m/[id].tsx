import { useEffect, useLayoutEffect, useMemo, useState } from "react";
import useRefreshBetDataOnTxSuccess from "hooks/useRefreshBetDataOnTxSuccess";
import useResponsive from "hooks/useResponsive";
import type { NextPage } from "next";
import Head from "next/head";
import { useRouter } from "next/router";
import Script from "next/script";
import { useAppDispatch, useAppSelector } from "redux/store";
import { BET_PAGE_QUERY_STRING } from "utils/helpers";

import DesktopContent from "components/betPage/DesktopBetPage";
import { setIsBetPageLoading } from "components/betPage/ducks";
import getBetPageData from "components/betPage/ducks/thunk";
import MobileBetPage from "components/betPage/MobileBetPage";
import Error404 from "components/shared/Error404";
import PendingLoader from "components/shared/PendingLoader";


const Bet: NextPage = () => {
  const [isCompleted, setIsCompleted] = useState<boolean>(false);
  const [isFromSuccessPage, setIsFromSuccessPage] = useState<boolean>(false);
  const router = useRouter();
  const { asPath, query } = router;
  const { id } = query;
  const [routerAsPath, setRouterAsPath] = useState<string | null>(asPath);
  const { isMobile } = useResponsive();

  const vFId = useAppSelector((state) => state.betPageReducer?.virtualMarket?.id);
  const isBetPageLoading = useAppSelector((state) => state.betPageReducer?.isBetPageLoading);

  const dispatch = useAppDispatch();

  // Extract vm_intId from route parameter (clean path: /m/{id})
  const maybeVfIntId = typeof id === 'string' ? id : Array.isArray(id) ? id[0] : null;

  const getMoreData = () => {
    dispatch(getBetPageData(maybeVfIntId));
  };

  useRefreshBetDataOnTxSuccess({ vfIntId: maybeVfIntId });

  useEffect(() => {
    if (maybeVfIntId) {
      dispatch(setIsBetPageLoading(true));
      getMoreData();
      setIsCompleted(true);
    }
  }, [maybeVfIntId]);

  const renderContent = useMemo(() => {
    if (!vFId && isFromSuccessPage) return <PendingLoader text="New market will appear shortly" />;
    if (isBetPageLoading || !isCompleted) return <PendingLoader text="Loading" />;
    if (vFId) {
      if (isMobile) return <MobileBetPage />;
      return <DesktopContent />;
    }

    return <Error404 text="Virtual Floor ID Not Found" />;
  }, [vFId, isFromSuccessPage, isCompleted, isMobile, isBetPageLoading]);

  useLayoutEffect(() => {
    if (routerAsPath?.indexOf(BET_PAGE_QUERY_STRING) !== -1) {
      const betQuery = routerAsPath?.split(BET_PAGE_QUERY_STRING)[0];
      if (betQuery) setRouterAsPath(betQuery);
      setIsFromSuccessPage(true);
    }
  }, [asPath]);

  return (
    <>
      <Head>
        <title>Grotinz - Bet</title>
      </Head>
      <Script
        strategy="afterInteractive"
        type="text/javascript"
        src="https://cdn.addevent.com/libs/atc/1.6.1/atc.min.js"
        async
        defer
      />
      {renderContent}
    </>
  );
};

export default Bet;
