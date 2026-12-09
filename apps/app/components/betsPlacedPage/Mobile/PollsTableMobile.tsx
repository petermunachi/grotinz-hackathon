import React from "react";
import { useDispatch } from "react-redux";
import { Trans } from "@lingui/react/macro";
import useGetBetListReducer from "hooks/useGetBetListReducer";
import Link from "next/link";
import { useAppSelector } from "redux/store";
import { useAccount } from "wagmi";

import Loader from "components/shared/Loader";

import PollCard from "./PollCard";

interface PollsTableMobileProps {
  isPlacedBet?: boolean;
}

const PollsTableMobile = ({ isPlacedBet = false }: PollsTableMobileProps) => {

  const { title, getData, actions } = useGetBetListReducer(
    isPlacedBet ? "/bets-placed/" : "/"
  );
  const { currentBets, isLoading, isDataInitiallyCalled, hasMore } = useAppSelector((state) => state[title]);

  const dispatch = useDispatch();
  const { address } = useAccount();

  if (!isDataInitiallyCalled || isLoading) {
    return (
      <div className="flex h-full w-full items-center justify-center">
        <Loader size={40} className="!mt-8" />
      </div>
    );
  }

  const handleLoadMore = () => {
      if (!isLoading && hasMore && actions.setAddPageNumber) {
        // @ts-ignore
        dispatch(getData({ action: actions.setAddPageNumber(null), address }));
      }
    };

  if (currentBets.length === 0) {
    return <p className="text-center w-screen">
      <Trans>
        You have no bets.<Link href="/" className="text-coolBlue hover:underline">Click here</Link> to place a new bet
    </Trans>
    </p>;
  }

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full border-separate border-spacing-y-2">
        <tbody className="bg-transparent text-black">
          {currentBets
            .filter((currentBet) => currentBet)
            .map((currentBet, index) => (
              <PollCard key={index} poll={currentBet} index={index} isPlacedBet={isPlacedBet} />
            ))}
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

export default PollsTableMobile;
