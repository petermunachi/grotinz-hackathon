import React from "react";
import { Trans } from "@lingui/react/macro";
import useResponsive from "hooks/useResponsive";
import { useAccount } from "wagmi";

import PollsTableMobile from "./Mobile/PollsTableMobile";
import PlacedBetPollsTable from "./PlacedBetPollsTable";

const PlacedBetsPage = () => {
  const { address } = useAccount();
  const isMobile = useResponsive();
  return (
    <>
      {address ? (
        isMobile.isMobile ? (
          <PollsTableMobile isPlacedBet />
        ) : (
          <PlacedBetPollsTable />
        )
      ) : (
        <p className="text-center">
          <Trans>
            Please connect your wallet to view your placed bets.
          </Trans>
        </p>
      )}
    </>
  );
};

export default PlacedBetsPage;

