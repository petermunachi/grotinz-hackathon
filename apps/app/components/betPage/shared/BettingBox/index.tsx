import { useMemo } from "react";
import { shallowEqual } from "react-redux";
import { useQuery } from "@apollo/client";
import { Trans } from "@lingui/react/macro";
import { USER_SPECIFIC_VIRTUAL_FLOOR } from "graphql/queries";
import useResponsive from "hooks/useResponsive";
import moment from "moment";
import { useAppDispatch, useAppSelector } from "redux/store";
import { BetStateEnum } from "utils/betState";
import { OPERATOR_ROLE } from "utils/helpers";
import notify from "utils/notify";
import { LogType } from "utils/types.type";
import { useAccount } from "wagmi";

import { setUserRole, setUserSpecificVirtualMarket } from "components/betPage/ducks";
import { UserI, VirtualMarketI } from "components/shared/Types.type";

import BetChart from "../../DesktopBetPage/BetChart";
import BetOptionsPercentages from "../BetOptionsPercentages";
import BetReminder from "../BetReminder";
import BetShare from "../BetShare";

import betSection from "./betSections";
// import InsufficientPaymentTokenModal from "./InsufficientPaymentTokenModal";

const BettingBox = () => {
  const { address } = useAccount();
  const { isMobile } = useResponsive();
  const { intId, uiState, tResultSetMin } = useAppSelector((state) => {
    const { virtualMarket, betState } = state.betPageReducer;
    return {
      intId: virtualMarket?.intId,
      uiState: betState?.uiState,
      tResultSetMin: virtualMarket?.tResultSetMin,
    };
  }, shallowEqual);

  const dispatch = useAppDispatch();

  const { } = useQuery<{ virtualMarkets: VirtualMarketI[]; user: UserI | null; }>(USER_SPECIFIC_VIRTUAL_FLOOR, {
    variables: {
      vfIntId: intId,
      userId: address?.toLowerCase(),
    },
    onCompleted(data) {
      dispatch(setUserSpecificVirtualMarket(data.virtualMarkets[0]));

      // Note: The OPERATOR is called "Admin" in the UI
      const isUserAdmin = data.user?.roleUsers.some(({ role: { id } }) => id === OPERATOR_ROLE);
      dispatch(setUserRole(isUserAdmin));
    },
    onError(error) {
      notify(`Error user specific VF on bet page ${error.message}`, LogType.ERROR);
    },
  });

  const { header, body } = useMemo(() => {
    let header: React.ReactNode = <></>;
    let body: React.ReactNode = <></>;
    if (uiState) {
      header = betSection[uiState]?.header;
      const theBody = betSection[uiState]?.body;
      const theChart = !isMobile ? <BetChart /> : "";

      if (uiState === BetStateEnum.Active_Open) {
        body = (
          <>
            {theChart}
            {theBody}
          </>
        );
      } else {
        body = (
          <>
            {theBody}
            <hr className="mx-auto mb-6 mt-16 hidden w-3/4 opacity-40 md:block" />
            <h6
              className="mx-auto mt-12 w-fit border-b-2 border-coolBlue px-3 pb-1
                         text-center text-lg capitalize text-deepGray md:mt-6">
              <Trans>Bets distribution</Trans>
            </h6>
            {theChart}
            {isMobile && <BetOptionsPercentages />}
          </>
        );
      }
    }
    return { header, body };
  }, [uiState]);

  return (
    <>
      {header}
      {body}
      <footer
        className="mt-8 flex max-w-full flex-col items-center gap-5 border-t border-solid
                  border-brightGray pb-3 pt-5 lg:flex-row lg:items-center lg:justify-between">
        {!isMobile ? <BetShare /> : ""}
        <div className="flex items-center gap-5">
          {tResultSetMin && moment.unix(+tResultSetMin).isAfter() && <BetReminder />}
        </div>
      </footer>
      {/* <InsufficientPaymentTokenModal /> */}
    </>
  );
};

export default BettingBox;
