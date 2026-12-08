import React, { useEffect } from 'react';
import useResponsive from 'hooks/useResponsive';
import { useRouter } from 'next/router';
import { useAppDispatch } from 'redux/store';

import { actions as betsPlacedActions, resetPlacedBetsState } from 'components/betsPlacedPage/ducks';
import getBetPlacedData from 'components/betsPlacedPage/ducks/thunk';
import { actions, resetOwnedBetsState } from 'components/ownedBetsPage/ducks';
import getOwnedBetsData from 'components/ownedBetsPage/ducks/thunk';
import { fetchUserEarnings, fetchUserProfileWithIpfs } from 'components/profileUi/ducks/thunk';

import ProfileCard from './ProfileCard';
import UserProfile from './UserProfile';

interface ProfilePageProps {
  address?: string;
}

const ProfilePage: React.FC<ProfilePageProps> = ({ address }) => {
  const { isReady, query } = useRouter();
  const dispatch = useAppDispatch();
  const { isMobile } = useResponsive();
  
  // Get route info from query params
  const isMarket = query.isMarket === 'true';
  const isCurrentUser = query.isCurrentUser === 'true';
  const initialTab = query.tab as string;

  // Convert string address to typed address format
  const typedAddress = address && address.startsWith('0x') 
    ? (address as `0x${string}`)
    : undefined;

  useEffect(() => {
    if (typedAddress && isReady) {
      dispatch(resetOwnedBetsState());
      dispatch(resetPlacedBetsState());
    }
  }, [typedAddress, isReady, dispatch]);

  const getMoreOwnedMarketsData = () => {
    dispatch(getOwnedBetsData({ address: typedAddress }));
  };

  useEffect(() => {
    if (typedAddress && isReady) {
      dispatch(actions.setIsLoading(true));
      getMoreOwnedMarketsData();
      dispatch(actions.setAddPageNumber(0));
    }
  }, [typedAddress, isReady,]);

  const getMoreParticipatedMarketData = () => {
      dispatch(getBetPlacedData({ address: typedAddress }));
    };
  
    useEffect(() => {
      if (typedAddress && isReady) {
        dispatch(betsPlacedActions.setIsLoading(true));
        getMoreParticipatedMarketData();
      }
    }, [typedAddress, isReady]);

  // Fetch user profile data
  useEffect(() => {
    if (typedAddress && isReady) {
      dispatch(fetchUserProfileWithIpfs(typedAddress));
    }
  }, [typedAddress, isReady, dispatch]);

  // Fetch user earnings data
  useEffect(() => {
    if (typedAddress && isReady) {
      const normalizedAddress = typedAddress.toLowerCase();
      dispatch(fetchUserEarnings(normalizedAddress));
    }
  }, [typedAddress, isReady, dispatch]);

  return (
    <div className="min-h-screen text-gray-800">
        <div className={`w-full flex items-start mb-6 ${isMobile ? 'ml-4 mt-4' : 'ml-8 mt-6'}`}>
          {isMarket ? (
            <>
              <span className="text-textDefault">Markets</span>
              <span className="mx-2 text-stateSoft/30">/</span>
              <span className="text-textMuted">Profile</span>
            </>
          ) : isCurrentUser ? (
            <>
              <span className="text-textDefault">Users</span>
              <span className="mx-2 text-stateSoft/30">/</span>
              <span className="text-textMuted">Profile</span>
            </>
          ) : (
            <>
              <span className="text-textDefault">Markets</span>
              <span className="mx-2 text-stateSoft/30">/</span>
              <span className="text-textMuted">Profile</span>
            </>
          )}
        </div>

      <div className={`flex flex-col ${isMobile ? '' : 'lg:flex-row'} ${isMobile ? 'mt-4' : 'mt-8'} max-w-[90rem] mx-auto ${isMobile ? 'px-4' : ''}`}>
        <aside className={`${isMobile ? 'w-full' : 'w-[25%]'} pr-0 ${isMobile ? 'mb-6' : 'mb-8'}`}>
          <ProfileCard address={address} isMobile={isMobile} />
        </aside>

        <main className={`${isMobile ? 'w-full' : 'w-[75%]'}`}>
          <UserProfile address={address} initialTab={initialTab} isMobile={isMobile} />
        </main>
      </div>
    </div>
  );
};

export default ProfilePage;
