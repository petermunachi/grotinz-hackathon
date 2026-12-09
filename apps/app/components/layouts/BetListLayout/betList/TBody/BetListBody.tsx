import { IoCaretBack } from "react-icons/io5";
import InfiniteScroll from "react-infinite-scroll-component";
import { Trans } from "@lingui/react/macro";
import useGetBetListReducer from "hooks/useGetBetListReducer";
import useResponsive from "hooks/useResponsive";
import Link from "next/link";
import { useAppDispatch, useAppSelector } from "redux/store";
import { coolBlue } from "styles/colors";
import { useAccount } from "wagmi";

import DesktopBetRow from "components/layouts/BetListLayout/betList/BetRow/DesktopBetRow";
import MobileBetRow from "components/layouts/BetListLayout/betList/BetRow/MobileBetRow";
import Loader from "components/shared/Loader";


const BetListBody = () => {
  const { title, actions, getData } = useGetBetListReducer();
  const { currentBets, hasMore, isLoading, isDataInitiallyCalled } = useAppSelector((state) => state[title]);
  const { isMobile } = useResponsive();

  const { address } = useAccount();

  const dispatch = useAppDispatch();

  const getMoreData = (action: any) => {
    // @ts-ignore
    dispatch(getData({ action, address }));
  };

  const handleGetMoreBets = () => {
    getMoreData(actions.setAddPageNumber(null));
  };

  const handleRefreshBetList = () => {
    getMoreData(actions.setAddPageNumber(0));
  };

  if (!isDataInitiallyCalled || isLoading) {
    return (
      <div className="flex h-full w-full items-center justify-center">
        <Loader size={40} className="!mt-8" />
      </div>
    );
  } else {
    return (
      <>
        {
          currentBets.length > 0 ? (
            <InfiniteScroll
              dataLength={currentBets.length}
              next={handleGetMoreBets}
              hasMore={hasMore}
              loader={<Loader size={40} className="!mt-8" />}
              className="space-y-4 pb-12 md:space-y-2"
              refreshFunction={handleRefreshBetList}
              pullDownToRefresh
            >
              {currentBets
                .filter((currentBet) => currentBet)
                .map((currentBet, index) =>
                  isMobile ? (
                    <MobileBetRow
                      key={index}
                      betsList={currentBet}
                    />
                  ) : (
                    <DesktopBetRow
                      key={index}
                      betsList={currentBet}
                    />
                  )
                )
              }
            </InfiniteScroll>
          ) : (
            <div className="fixed left-1/2 top-1/2 flex h-full -translate-x-1/2 -translate-y-1/2 items-center justify-center">
              <div className="w-56 rounded-lg bg-quaternary bg-opacity-50 pt-4 pb-2 border border-coolBlue/50 mx-auto"
              >
                <h6 className="text-white text-center text-xl uppercase whitespace-nowrap">
                  <Trans>No bets</Trans>
                </h6>
                <Link
                  href="/"
                  className="flex items-center justify-center gap-2 w-fit p-4 hover:brightness-105
                           mx-auto text-coolBlue [&>svg]:hover:-translate-x-1"
                >
                  <IoCaretBack
                    size={16}
                    color={coolBlue}
                    className="transition-all"
                  />
                  <Trans>Back to Lobby</Trans>
                </Link>
              </div>
            </div>
          )}
      </>
    );
  }
};

export default BetListBody;
