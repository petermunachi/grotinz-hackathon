import React, { useMemo } from 'react';
import { useAppSelector } from 'redux/store';
import { VirtualMarketPlusOptionalBetCommitmentInfoI } from 'utils/types.type';
import { useAccount } from 'wagmi';

import StatsDisplay from './StatsDisplay';

export enum ProfileTabsEnum {
  MyMarkets = 'myMarkets',
  BetPlaced = 'betPlaced',
  Earnings = 'earnings',
  Referrals = 'referrals',
}

interface ProfileTabsProps {
  activeTab: ProfileTabsEnum;
  setActiveTab: (tab: ProfileTabsEnum) => void;
  ownedCurrentBets?: VirtualMarketPlusOptionalBetCommitmentInfoI[];
  betsPlaced?: VirtualMarketPlusOptionalBetCommitmentInfoI[];
  address?: string;
  isMobile?: boolean;
}

const ProfileTabs: React.FC<ProfileTabsProps> = ({ activeTab, setActiveTab, betsPlaced = [], address, isMobile = false }) => {
  // Get earnings data from Redux
  const normalizedAddress = address?.toLowerCase();
  const allEarnings = useAppSelector((state: any) => state.profileManagement.userEarnings);
  const earnings = normalizedAddress ? allEarnings[normalizedAddress] : null;
  
  // Check if viewing own profile
  const { address: connectedAddress } = useAccount();
  const isOwnProfile = connectedAddress && address && connectedAddress.toLowerCase() === address.toLowerCase();

  const { totalMarkets, totalVolume, averagePool } = useMemo(() => {
    // Use data from earnings query (owned bets have pagination, so we can't use ownedCurrentBets)
    const totalMarketsCreated = earnings ? parseInt(earnings.totalMarketsCreated || '0') : 0;
    const totalOwnedVMVolume = earnings ? parseFloat(earnings.totalOwnedVMVolume || '0') : 0;
    const avg = totalMarketsCreated > 0 ? totalOwnedVMVolume / totalMarketsCreated : 0;
    const format = (n: number) => n.toLocaleString(undefined, { maximumFractionDigits: 2 });
    return {
      totalMarkets: totalMarketsCreated,
      totalVolume: `$${format(totalOwnedVMVolume)}`,
      averagePool: `$${format(avg)}`,
    };
  }, [earnings]);

  const totalBetsPlaced = betsPlaced.length;

  const statsData = {
    [ProfileTabsEnum.MyMarkets]: [
      { title: 'Total Markets', value: totalMarkets },
      { title: 'Total volume handled', value: totalVolume },
      { title: 'Average pool size', value: averagePool },
    ],
  };
  
  const getTabClassName = (tabName: ProfileTabsEnum) => {
    return `relative py-3 px-2 text-sm font-medium transition-colors ${
      activeTab === tabName
        ? 'text-textDefault'
        : 'text-stateSoft/30 hover:text-stateSoft/70'
    }`;
  };

  return (
    <div className="w-full overflow-hidden">
      <div className={`${isMobile ? 'flex flex-col space-y-0 border-0' : 'flex items-center border-b border-gray-200'} ${isMobile ? 'mb-6' : 'mb-8'}`}>
        <button
          onClick={() => setActiveTab(ProfileTabsEnum.MyMarkets)}
          className={`${getTabClassName(ProfileTabsEnum.MyMarkets)} ${isMobile ? 'text-sm px-4 py-3 border-b border-gray-200 w-full text-left' : ''} ${isMobile && activeTab === ProfileTabsEnum.MyMarkets ? 'bg-gray-50' : ''}`}
        >
          {isOwnProfile ? 'My Markets' : 'User Markets'}
          <span className={`ml-2 bg-stateSoft/5 text-textSubtle ${isMobile ? 'text-[10px]' : 'text-xs'} font-medium px-1.5 py-0.5 rounded-full`}>
            {totalMarkets.toString().padStart(2, '0')}
          </span>
          {!isMobile && activeTab === ProfileTabsEnum.MyMarkets && (
            <div className="absolute bottom-0 left-0 w-full h-0.5 bg-gray-900"></div>
          )}
        </button>

        <button
          onClick={() => setActiveTab(ProfileTabsEnum.BetPlaced)}
          className={`${getTabClassName(ProfileTabsEnum.BetPlaced)} ${isMobile ? 'text-sm px-4 py-3 border-b border-gray-200 w-full text-left' : ''} ${isMobile && activeTab === ProfileTabsEnum.BetPlaced ? 'bg-gray-50' : ''}`}
        >
          Bet Placed
          <span className={`ml-2 bg-stateSoft/5 text-textSubtle ${isMobile ? 'text-[10px]' : 'text-xs'} font-medium px-1.5 py-0.5 rounded-full`}>
            {totalBetsPlaced.toString().padStart(2, '0')}
          </span>
          {!isMobile && activeTab === ProfileTabsEnum.BetPlaced && (
            <div className="absolute bottom-0 left-0 w-full h-0.5 bg-gray-900"></div>
          )}
        </button>

        <button
          onClick={() => setActiveTab(ProfileTabsEnum.Earnings)}
          className={`${getTabClassName(ProfileTabsEnum.Earnings)} ${isMobile ? 'text-sm px-4 py-3 border-b border-gray-200 w-full text-left' : ''} ${isMobile && activeTab === ProfileTabsEnum.Earnings ? 'bg-gray-50' : ''}`}
        >
          Earnings
          {!isMobile && activeTab === ProfileTabsEnum.Earnings && (
            <div className="absolute bottom-0 left-0 w-full h-0.5 bg-gray-900"></div>
          )}
        </button>

        <button
          onClick={() => setActiveTab(ProfileTabsEnum.Referrals)}
          className={`${getTabClassName(ProfileTabsEnum.Referrals)} ${isMobile ? 'text-sm px-4 py-3 border-b border-gray-200 w-full text-left' : ''} ${isMobile && activeTab === ProfileTabsEnum.Referrals ? 'bg-gray-50' : ''}`}
        >
          Referrals
          {!isMobile && activeTab === ProfileTabsEnum.Referrals && (
            <div className="absolute bottom-0 left-0 w-full h-0.5 bg-gray-900"></div>
          )}
        </button>
      </div>

      <div className={isMobile ? '-mx-4 px-4' : ''}>
        {activeTab === ProfileTabsEnum.MyMarkets && <StatsDisplay stats={statsData.myMarkets} isMobile={isMobile} />}
      </div>
    </div>
  );
};

export default ProfileTabs;
