import { useMemo } from 'react';
import { shallowEqual } from 'react-redux';
import { useQuery } from "@apollo/client";
import { USER_SPECIFIC_VIRTUAL_FLOOR } from 'graphql/queries';
import { useAppDispatch, useAppSelector } from 'redux/store';
import { BetStateEnum } from 'utils/betState';
import { OPERATOR_ROLE } from 'utils/helpers';
import notify from 'utils/notify';
import { LogType } from 'utils/types.type';
import { useAccount } from 'wagmi';

import { UserI, VirtualMarketI } from 'components/shared/Types.type';

import BetChart from '../DesktopBetPage/BetChart';
import { setUserRole, setUserSpecificVirtualMarket } from '../ducks';
import betSection from '../shared/BettingBox/betSections';

import UserProfileCard from './UserProfileCard';

const BettingInterface = () => {

  const { address } = useAccount();
  // const { isMobile } = useResponsive();
  const { intId, uiState, creatorAddress } = useAppSelector((state) => {
    const { virtualMarket, betState, creatorAddress } = state.betPageReducer;
    return {
      intId: virtualMarket?.intId,
      uiState: betState?.uiState,
      creatorAddress: creatorAddress,
    };
  }, shallowEqual);

  const dispatch = useAppDispatch();

  const { loading } = useQuery<{ virtualMarkets: VirtualMarketI[]; user: UserI | null; }>(USER_SPECIFIC_VIRTUAL_FLOOR, {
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

  const { body } = useMemo(() => {
    if (loading || !uiState) {
      return {
        body:
          <div className="py-6 px-7 rounded-2xl bg-white max-w-lg">
            <div className="flex items-center justify-center min-h-[200px]">
              <div className="animate-spin rounded-full h-8 w-8 border-2 border-gray-300 border-t-coolBlue"></div>
            </div>
          </div>
      };
    }

    let body: React.ReactNode = <></>;
    const theBody = betSection[uiState]?.body;
    const theHeader = betSection[uiState]?.header;

    if (uiState === BetStateEnum.Active_Open) {
      body = (
        <>
          {theHeader}
          {theBody}
        </>
      );
    } else {
      body = (
        <>
          {theHeader}
          <BetChart />
          {theBody}
        </>
      );
    }

    return { body };
  }, [uiState, loading]);

  return (
    <>
      <div className="py-6 px-7 rounded-2xl bg-white max-w-lg">
        {body}
      </div>
      {creatorAddress && (
        <UserProfileCard address={creatorAddress} />
      )}
    </>
  );
};

export default BettingInterface;
