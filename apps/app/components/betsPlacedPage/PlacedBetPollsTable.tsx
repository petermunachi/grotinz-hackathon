import React, { useEffect } from "react";
import { Trans } from "@lingui/react/macro";
import useGetBetListReducer from "hooks/useGetBetListReducer";
import Link from "next/link";
import { useRouter } from "next/router";
import { toggleSortDirection } from "redux/shared/reducer/utils";
import { useAppDispatch, useAppSelector } from "redux/store";
import { DirectionsEnum } from "utils/types.type";
import { useAccount } from "wagmi";

import THead from "components/layouts/BetListLayout/betList/THead";
import Filter from "components/layouts/BetListLayout/betList/THead/Filter";
import Loader from "components/shared/Loader";

import PlacedPollRow from "./PlacedPollRow";

const PlacedBetPollsTable = () => {

  const { title } = useGetBetListReducer("/bets-placed/");

   const { getData, actions } = useGetBetListReducer();

    const { push, query, isReady } = useRouter();
    // @ts-ignore
    const { betAtOrderDirection, currentBets, isLoading, isDataInitiallyCalled } = useAppSelector(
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
  
    // INFO: This is triggered initially to set the filters of the list according to the url query
    useEffect(() => {
      if (isReady) {
        const newQuery = { ...query };
        // INFO: This is triggered initially to sort the list to the url query order
        if (newQuery.bet_at_order) {
          handleSortByBetAt(newQuery.bet_at_order as DirectionsEnum);
        }
      }
    }, [isReady]);

  return (
    <div>
      <table className="min-w-full table-fixed border-separate border-spacing-y-2">
        <thead className="bg-transparent">
          <tr>
            <th scope="col" className="w-2/5 py-3 font-semibold text-left text-xl text-black">
              <div className="flex items-center gap-2">
                <Trans>Polls</Trans>
                <Filter />
              </div>
            </th>
            <th scope="col" className="w-1/4 px-6 py-3 font-semibold text-left text-xl text-black">
              <Trans>Option</Trans>
            </th>
            <th scope="col" className="w-1/4 px-6 py-3 font-semibold text-left text-xl text-black">
              <div className="flex items-center gap-2">
                <Trans>Bet At</Trans>
                <THead.HR
                  className="hidden justify-between md:flex"
                  onClick={() => handleSortByBetAt()}
                  orderDirection={betAtOrderDirection}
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
          ) : currentBets.length === 0 ? (
            <tr className="h-20">
              <td colSpan={4} className="text-center py-8">
                <p>
                  <Trans>
                    You have no bets. <Link href="/" className="text-coolBlue hover:underline">Click here</Link> to place a new bet.
                  </Trans>
                </p>
              </td>
            </tr>
          ) : (
            currentBets
              .filter((currentBet) => currentBet)
              .map((currentBet, index) => (
                <PlacedPollRow key={index} poll={currentBet} index={index} />
              ))
          )}
        </tbody>
      </table>
    </div>
  );
};

export default PlacedBetPollsTable;
