import React, { useEffect } from "react";
import { Trans } from "@lingui/react/macro";
import useGetBetListReducer from "hooks/useGetBetListReducer";
import { useRouter } from "next/router";
import { toggleSortDirection } from "redux/shared/reducer/utils";
import { useAppDispatch, useAppSelector } from "redux/store";
import { DirectionsEnum } from "utils/types.type";
import { useAccount } from "wagmi";

import THead from "components/layouts/BetListLayout/betList/THead";
import Filter from "components/layouts/BetListLayout/betList/THead/Filter";
import Loader from "components/shared/Loader";

import PollRow from "./PollRow";

const PollsTable = () => {

  const { title, getData, actions } = useGetBetListReducer();

    const { push, query, isReady } = useRouter();
    // @ts-ignore
    const { resultTimeDirection, poolAmountDirection, betAtOrderDirection, currentBets, isLoading, isDataInitiallyCalled, hasMore } = useAppSelector(
      (state) => state[title]
    );
    const dispatch = useAppDispatch();
    const { address } = useAccount();
  
    const handleSortByBetAt = (direction?: DirectionsEnum) => {
      if (actions?.setSortByBetAt) {
        // @ts-ignore
        dispatch(getData({ action: actions?.setSortByBetAt(direction), address }));
  
        if (!direction) {
          const newDirection = toggleSortDirection(betAtOrderDirection);
          const newQuery = { ...query };
          if (newQuery.pool_amount) delete newQuery.pool_amount;
          if (newQuery.result_time) delete newQuery.result_time;
  
          push({ query: { ...newQuery, bet_at_order: newDirection } }, undefined, { shallow: true });
        }
      }
    };
  
    const handleSortByPoolAmount = (direction?: DirectionsEnum) => {
      if (actions?.setSortByPoolAmount) {
        // @ts-ignore
        dispatch(getData({ action: actions?.setSortByPoolAmount(direction), address }));
  
        if (!direction) {
          const newDirection = toggleSortDirection(poolAmountDirection);
          const newQuery = { ...query };
          if (newQuery.result_time) delete newQuery.result_time;
          if (newQuery.bet_at_order) delete newQuery.bet_at_order;
  
          push({ query: { ...newQuery, pool_amount: newDirection } }, undefined, { shallow: true });
        }
      }
    };
  
    const handleSortByResultTime = (direction?: DirectionsEnum) => {
      if (actions?.setSortByResultTime) {
        // @ts-ignore
        dispatch(getData({ action: actions?.setSortByResultTime(direction), address }));
  
        if (!direction) {
          const newDirection = toggleSortDirection(resultTimeDirection);
          const newQuery = { ...query };
          if (newQuery.pool_amount) delete newQuery.pool_amount;
          if (newQuery.bet_at_order) delete newQuery.bet_at_order;
  
          push({ query: { ...newQuery, result_time: newDirection } }, undefined, { shallow: true });
        }
      }
    };

    const handleLoadMore = () => {
      if (!isLoading && hasMore && actions.setAddPageNumber) {
        // @ts-ignore
        dispatch(getData({ action: actions.setAddPageNumber(null), address }));
      }
    };
  
    // INFO: This is triggered initially to set the filters of the list according to the url query
    useEffect(() => {
      if (isReady) {
        const newQuery = { ...query };
        // INFO: This is triggered initially to sort the list to the url query order
        if (newQuery.bet_at_order) {
          handleSortByBetAt(newQuery.bet_at_order as DirectionsEnum);
        } else if (newQuery.pool_amount) {
          handleSortByPoolAmount(newQuery.pool_amount as DirectionsEnum);
        } else if (newQuery.result_time === DirectionsEnum.ASCEND) {
          handleSortByResultTime(newQuery.result_time as DirectionsEnum);
        }
      }
    }, [isReady]);

  return (
    <div>
      <table className="min-w-full table-fixed border-separate border-spacing-y-2">
        <thead className="bg-transparent">
          <tr>
            <th scope="col" className="w-1/3 py-3 font-semibold text-left text-xl text-black">
              <div className="flex items-center gap-2 min-w-[150px]">
                <Trans>Polls</Trans>
                <Filter />
              </div>
            </th>
            <th scope="col" className="w-1/4 px-6 py-3 font-semibold text-left text-xl text-black">
              <div className="flex items-center gap-2">
                <Trans>Result Date</Trans>
                <THead.HR
                  className="flex justify-between"
                  onClick={() => handleSortByResultTime()}
                  orderDirection={resultTimeDirection}
                />
              </div>
            </th>
            <th scope="col" className="w-1/4 px-6 py-3 font-semibold text-left text-xl text-black">
              <div className="flex items-center gap-2">
                <Trans>Pool</Trans>
                <THead.HR
                  className="justify-between"
                  onClick={() => handleSortByPoolAmount()}
                  orderDirection={poolAmountDirection}
                />
              </div>
            </th>
            <th scope="col" className="w-1/6 px-6 py-3 font-semibold text-right text-xl text-black">
              <Trans>Status</Trans>
            </th>
          </tr>
        </thead>
        <tbody className="bg-transparent text-black">
          {(!isDataInitiallyCalled || isLoading) ? (
            <tr className="h-20">
              <td colSpan={4} className="text-center py-8">
                <div className="flex items-center justify-center">
                  <Loader size={40} className="!mt-8" />
                </div>
              </td>
            </tr>
          ) : currentBets && currentBets.length > 0 ? (
            currentBets
              .filter((currentBet) => currentBet)
              .map((currentBet, index) => (
                <PollRow key={index} poll={currentBet} index={index} />
              ))
          ) : (
            <tr className="h-20">
              <td colSpan={4} className="text-center py-8 text-gray-500">
                <Trans>
                  No polls available
                </Trans>
              </td>
            </tr>
          )}
        </tbody>
      </table>
      <div className="flex justify-center mt-6">
        {hasMore && (
          <button
            onClick={handleLoadMore}
            disabled={isLoading}
            className="px-6 py-2 bg-coolBlue text-white rounded-lg shadow-md hover:bg-coolBlue/90 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
          >
            {isLoading ? "Loading..." : "Load More"}
          </button>
        )}
      </div>
    </div>
  );
};

export default PollsTable;
