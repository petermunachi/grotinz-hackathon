import React, { useEffect } from "react";
import { useLingui } from "@lingui/react/macro";
import useGetBetListReducer from "hooks/useGetBetListReducer";
import useGetPage from "hooks/useGetPage";
import { useRouter } from "next/router";
import { toggleSortDirection } from "redux/shared/reducer/utils";
import { useAppDispatch, useAppSelector } from "redux/store";
import { DirectionsEnum } from "utils/types.type";
import { useAccount } from "wagmi";

import Filter from "./Filter";
import HeaderRow from "./HeaderRow";

const THead = () => {
  const { push, query, isReady } = useRouter();
  const { isBetsPlaced } = useGetPage();
  const { actions, title, getData } = useGetBetListReducer();
  // @ts-ignore
  const { resultTimeDirection, poolAmountDirection, betAtOrderDirection } = useAppSelector(
    (state) => state[title]
  );
  const dispatch = useAppDispatch();
  const { address } = useAccount();
  const {t} = useLingui();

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
    <thead
      className="sticky top-0 z-50 block w-full max-w-1440 backdrop-blur-md
                      backdrop-brightness-90 md:top-[5.5rem] md:px-8 bg-white md:mt-10"
    >
      <tr
        className={`relative block w-full items-center gap-2 lg:gap-10 md:grid md:pt-5
             ${ isBetsPlaced
            ? "md:grid-cols-[3fr_0_2fr_minmax(7rem,_1fr)_5rem] lg:grid-cols-[4fr_0_2fr_minmax(7rem,_1fr)_5rem]"
            : "md:grid-cols-[4fr_0__10rem_minmax(6rem,_1fr)_5rem]"
          }`}
      >
        <THead.HR title={t`Event`}>
          <THead.Filter />
        </THead.HR>
        <th></th>
        {isBetsPlaced ? (
          <>
            <THead.HR title={t`Option`} />
            <THead.HR
              className="hidden justify-between md:flex"
              onClick={() => handleSortByBetAt()}
              orderDirection={betAtOrderDirection}
              title={t`Bet at`}
            />
          </>
        ) : (
          <>
            <THead.HR
              className="hidden justify-between md:flex"
              onClick={() => handleSortByResultTime()}
              orderDirection={resultTimeDirection}
              title={t`Result Time`}
            />
            <THead.HR
              className="hidden justify-between md:flex"
              onClick={() => handleSortByPoolAmount()}
              orderDirection={poolAmountDirection}
              title={t`Pool`}
            />
          </>
        )}
        <THead.HR className="hidden !text-center md:flex md:justify-center" title={t`Status`} />
      </tr>
    </thead>
  );
};

THead.HR = HeaderRow;
THead.Filter = Filter;

export default THead;
