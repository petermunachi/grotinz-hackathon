import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BiFilterAlt, BiSearch } from 'react-icons/bi';
import { BsFillGridFill } from 'react-icons/bs';
import { FaThList } from 'react-icons/fa';
import { IoMdClose } from 'react-icons/io';
import { Trans, useLingui } from '@lingui/react/macro';
import { BigNumber as BigDecimal } from 'bignumber.js';
import { useEligibilityPass } from 'hooks/useEligibilityPass';
import useGetBetListReducer from 'hooks/useGetBetListReducer';
import { useHostEligibility } from 'hooks/useHostEligibility';
import { useAppDispatch, useAppSelector } from 'redux/store';
import { handleSetBetState } from 'utils/betState';
import { calculateBeta, toFixedIfNecessary } from 'utils/helpers';
import { BetStatusEnum, PlacedBetStatusEnum, VirtualMarketPlusOptionalBetCommitmentInfoI } from 'utils/types.type';
import { useAccount } from 'wagmi';

import { PaidOutStatusI, PlacedBetsReducerI } from 'components/betsPlacedPage/ducks';
import FilterBox from 'components/layouts/BetListLayout/betList/THead/Filter/FilterBox';
import NaviCreatorLocksProfile from 'components/navi/NaviCreatorLocksProfile';
import Checkbox from 'components/shared/CheckBox';
import Loader from 'components/shared/Loader';

import Earnings from './Earnings';
import MarketDisplay, { MarketProps } from './MarketDisplay';
import { PredictionListHeader } from './PredictionListItem';
import ProfileHeader from './ProfileHeader';
import ProfileTabs, { ProfileTabsEnum } from './ProfileTabs';
import Referrals from './Referrals';

const ALL_BET_STATUSES: BetStatusEnum[] = [
  BetStatusEnum.LIVE,
  BetStatusEnum.AWAITING_RESULT,
  BetStatusEnum.CHALLENGE_PERIOD,
  BetStatusEnum.RESOLVED,
  BetStatusEnum.UNRESOLVED,
  BetStatusEnum.CANCELLED,
];

interface ActiveReducerConfig {
  title: string;
  actions: any;
  getData: any;
}

const ProfileFilter: React.FC<{
  activeReducer: ActiveReducerConfig;
  activeTab: ProfileTabsEnum;
  address?: string;
  searchValue: string;
  onSearchChange: (value: string) => void;
}> = ({ activeReducer, activeTab, address, searchValue, onSearchChange }) => {
  const dispatch = useAppDispatch();
  const { t } = useLingui();

  const isBetsPlacedTab = activeTab === ProfileTabsEnum.BetPlaced;
  const { title, actions, getData } = activeReducer;

  // Slice-backed values
  // @ts-ignore
  const { filteredBetStatuses = [], paidOutStatus } = useAppSelector((state) => state[title] || {});

  // Local UI state mirrors slice state
  const [localSearch, setLocalSearch] = useState<string>(searchValue || '');
  const [betStatusMap, setBetStatusMap] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    ALL_BET_STATUSES.forEach((s) => {
      initial[s] = filteredBetStatuses.includes(s);
    });
    return initial;
  });
  const [localPaidStatus, setLocalPaidStatus] = useState<PaidOutStatusI>(
    paidOutStatus || { claimed: false, unclaimed: false }
  );
  const [isBetStatusOpen, setIsBetStatusOpen] = useState<boolean>(true);
  const [isPaidStatusOpen, setIsPaidStatusOpen] = useState<boolean>(true);
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const popoverRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setLocalSearch(searchValue || '');
  }, [searchValue]);

  useEffect(() => {
    setBetStatusMap((prev) => {
      const next: Record<string, boolean> = { ...prev };
      ALL_BET_STATUSES.forEach((s) => {
        next[s] = filteredBetStatuses.includes(s);
      });
      return next;
    });
  }, [filteredBetStatuses]);

  useEffect(() => {
    if (paidOutStatus) {
      setLocalPaidStatus(paidOutStatus);
    }
  }, [paidOutStatus]);

  // Close on outside click
  useEffect(() => {
    if (!isOpen) return;
    const handleClickOutside = (event: MouseEvent) => {
      if (!popoverRef.current) return;
      if (!popoverRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  const applySearch = () => {
    onSearchChange(localSearch || '');
  };

  const clearSearch = () => {
    onSearchChange('');
    setLocalSearch('');
  };

  const clearAllFilters = () => {
    if (actions?.setClearFilters) {
      // @ts-ignore
      dispatch(getData({ action: actions.setClearFilters(null), address }));
    }
    setBetStatusMap(() => {
      const reset: Record<string, boolean> = {};
      ALL_BET_STATUSES.forEach((s) => {
        reset[s] = false;
      });
      return reset;
    });
    if (isBetsPlacedTab) {
      setLocalPaidStatus({ claimed: false, unclaimed: false });
    }
  };

  const toggleBetStatus = (type: BetStatusEnum | 'completed') => {
    if (!actions?.setFilteredBetStatuses) return;

    setBetStatusMap((prev) => {
      const next: Record<string, boolean> = { ...prev };

      if (type === 'completed') {
        next[BetStatusEnum.RESOLVED] = !prev[BetStatusEnum.RESOLVED];
        next[BetStatusEnum.UNRESOLVED] = !prev[BetStatusEnum.UNRESOLVED];
        next[BetStatusEnum.CANCELLED] = !prev[BetStatusEnum.CANCELLED];
      } else {
        next[type] = !prev[type];
      }

      const selected = ALL_BET_STATUSES.filter((s) => next[s]) as BetStatusEnum[];

      // @ts-ignore
      dispatch(getData({ action: actions.setFilteredBetStatuses(selected), address }));

      return next;
    });
  };

  const togglePaidStatus = (field: keyof PaidOutStatusI) => {
    if (!isBetsPlacedTab || !actions?.setSelectPaidOutStatus) return;

    setLocalPaidStatus((prev) => {
      const updated: PaidOutStatusI = { ...prev, [field]: !prev[field] };
      // @ts-ignore
      dispatch(getData({ action: actions.setSelectPaidOutStatus(updated), address }));
      return updated;
    });
  };

  const anyFilterActive =
    Object.values(betStatusMap).some(Boolean) ||
    (isBetsPlacedTab && (localPaidStatus.claimed || localPaidStatus.unclaimed));

  const activeFilterCount =
    ALL_BET_STATUSES.filter((s) => betStatusMap[s]).length +
    (isBetsPlacedTab ? Number(localPaidStatus.claimed) + Number(localPaidStatus.unclaimed) : 0);

  const appliedSearch = (searchValue || '').trim();

  return (
    <div className="flex items-center gap-4">
      <div className="relative" ref={popoverRef}>
        <button
          type="button"
          className="flex cursor-pointer items-center gap-2 rounded-md border border-gray-200 px-3 py-2 text-sm hover:bg-gray-50"
          onClick={() => setIsOpen((prev) => !prev)}
        >
          <BiFilterAlt size={18} />
          <span>{t`Filter`}</span>
          {anyFilterActive && (
            <span className="rounded-full bg-coolBlue px-2 py-0.5 text-xs text-deepGray">
              {t`On`}
            </span>
          )}
        </button>

        {isOpen && (
          <div className="absolute z-30 mt-2 w-80 rounded-lg border border-gray-200 bg-white p-4 shadow-lg">
            <div className="mb-4 space-y-2">
              <label className="text-xs font-medium text-gray-600">{t`Search`}</label>
              <div className="flex items-center gap-2">
                <input
                  type="search"
                  value={localSearch}
                  onChange={(e) => setLocalSearch(e.target.value)}
                  className="h-9 w-full rounded-md border border-gray-200 px-3 text-sm outline-none focus:border-coolBlue"
                  placeholder={t`Search...`}
                />
                <button
                  type="button"
                  onClick={applySearch}
                  className="flex h-9 w-9 items-center justify-center rounded-md bg-coolBlue text-white hover:brightness-110"
                  title={t`Search`}
                >
                  <BiSearch size={18} />
                </button>
                {localSearch && (
                  <button
                    type="button"
                    onClick={clearSearch}
                    className="flex h-9 w-9 items-center justify-center rounded-md border border-gray-200 text-gray-600 hover:bg-gray-50"
                    title={t`Clear search`}
                  >
                    <IoMdClose size={18} />
                  </button>
                )}
              </div>
            </div>

            <ul className="space-y-2">
              <FilterBox
                title={t`Bet Status`}
                isOpen={isBetStatusOpen}
                onClick={() => setIsBetStatusOpen((prev) => !prev)}
              >
                <ul>
                  <li className="border-b border-solid border-doveGray">
                    <Checkbox
                      onChange={() => toggleBetStatus(BetStatusEnum.LIVE)}
                      value={!!betStatusMap[BetStatusEnum.LIVE]}
                      color="yellow"
                      text={t`Live`}
                      name="live"
                      className="!w-full p-4"
                    />
                  </li>
                  <li className="border-b border-solid border-doveGray">
                    <Checkbox
                      onChange={() => toggleBetStatus(BetStatusEnum.AWAITING_RESULT)}
                      value={!!betStatusMap[BetStatusEnum.AWAITING_RESULT]}
                      color="yellow"
                      text={t`Awaiting Result`}
                      name="awaitingResult"
                      className="!w-full p-4"
                    />
                  </li>
                  <li className="border-b border-solid border-doveGray">
                    <Checkbox
                      onChange={() => toggleBetStatus(BetStatusEnum.CHALLENGE_PERIOD)}
                      value={!!betStatusMap[BetStatusEnum.CHALLENGE_PERIOD]}
                      color="yellow"
                      text={t`Challenge Period`}
                      name="challengePeriod"
                      className="!w-full p-4"
                    />
                  </li>
                    <li className="border-b border-solid border-doveGray">
                      <Checkbox
                        onChange={() => toggleBetStatus('completed')}
                        value={
                          !!betStatusMap[BetStatusEnum.RESOLVED] &&
                          !!betStatusMap[BetStatusEnum.UNRESOLVED] &&
                          !!betStatusMap[BetStatusEnum.CANCELLED]
                        }
                        color="yellow"
                        text={t`Completed`}
                        name="completed"
                        className="!w-full p-4"
                      />
                    </li>
                </ul>
              </FilterBox>

              {isBetsPlacedTab && (
                <FilterBox
                  title={t`Paid Status`}
                  isOpen={isPaidStatusOpen}
                  onClick={() => setIsPaidStatusOpen((prev) => !prev)}
                >
                  <ul>
                    <li className="border-b border-solid border-doveGray">
                      <Checkbox
                        onChange={() => togglePaidStatus('claimed')}
                        value={!!localPaidStatus.claimed}
                        color="yellow"
                        text={t`Claimed`}
                        name="claimed"
                        className="!w-full p-4"
                      />
                    </li>
                    <li className="border-b border-solid border-doveGray">
                      <Checkbox
                        onChange={() => togglePaidStatus('unclaimed')}
                        value={!!localPaidStatus.unclaimed}
                        color="yellow"
                        text={t`Unclaimed`}
                        name="unclaimed"
                        className="!w-full p-4"
                      />
                    </li>
                  </ul>
                </FilterBox>
              )}
            </ul>
          </div>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {activeFilterCount > 0 && (
          <button
            type="button"
            onClick={clearAllFilters}
            className="flex items-center gap-2 rounded-md bg-coolBlue px-3 py-1 text-xs text-white"
          >
            <span>
              {activeFilterCount} {activeFilterCount > 1 ? t`Filters on` : t`Filter on`}
            </span>
            <IoMdClose size={14} />
          </button>
        )}
        {appliedSearch && (
          <button
            type="button"
            onClick={clearSearch}
            className="flex items-center gap-2 rounded-md bg-gray-100 px-3 py-1 text-xs text-gray-800"
          >
            <BiSearch size={14} />
            <span className="max-w-[12rem] truncate">{appliedSearch}</span>
            <IoMdClose size={14} />
          </button>
        )}
      </div>
    </div>
  );
};

const MarketListSection = ({ markets, isOwned }: { markets: Omit<MarketProps,'isList'>[]; isOwned: boolean }) => (
  <div className="space-y-2">
    <PredictionListHeader isOwnedMarkets={isOwned} />
    {markets.length === 0 ? (
      <div className="flex items-center justify-center py-20 bg-white rounded-xl border border-gray-200">
        <p className="text-textMuted text-lg"><Trans>No markets available</Trans></p>
      </div>
    ) : (
      markets.map((market, index) => (
        <MarketDisplay key={index} isList {...market} isOwnedMarkets={isOwned} />
      ))
    )}
  </div>
);

const MarketGridSection = ({ markets, isOwned, isMobile }: { markets: Omit<MarketProps,'isList'>[]; isOwned: boolean; isMobile?: boolean }) => (
  <div className={`grid ${isMobile ? 'grid-cols-1' : 'grid-cols-3'} gap-4`}>
    {markets.length === 0 ? (
      <div className={`${isMobile ? 'col-span-1' : 'col-span-3'} flex items-center justify-center py-20 bg-white rounded-xl border border-gray-200`}>
        <p className="text-textMuted text-lg"><Trans>No markets available</Trans></p>
      </div>
    ) : (
      markets.map((market, index) => (
        <MarketDisplay key={index} isList={false} {...market} isOwnedMarkets={isOwned} />
      ))
    )}
  </div>
);

//

 const transformBetDataToMarketProps = (bet: VirtualMarketPlusOptionalBetCommitmentInfoI): Omit<MarketProps, 'isList' | 'isOwnedMarkets'> => {
  const { virtualMarket, commitment } = bet;

  const ipfsToHttp = (url?: string) => url?.startsWith('ipfs://') ? `https://ipfs.io/ipfs/${ url.replace('ipfs://','') }` : url || '';

  const outcome = virtualMarket.outcomes.find(o => o.title === commitment?.optionSelected);

  const booster = calculateBeta(Number(virtualMarket.tOpen), Number(virtualMarket.tClose), virtualMarket.betaOpen);

  let potentialPayoutDollar = '$0.00';
  try {
    if (outcome && commitment?.amountCommitted) {
      const totalPoolAmount = new BigDecimal(virtualMarket.totalSupply || '0');
      const outcomeTotalWeightedSupply = new BigDecimal((outcome as any)?.totalWeightedSupply || '0');
      const commitmentAmount = new BigDecimal(commitment.amountCommitted || '0');
      if (!outcomeTotalWeightedSupply.isZero() && !commitmentAmount.isZero()) {
        const userTotalAmountTimesBeta = commitmentAmount.times(booster);
        const potentialWinning = totalPoolAmount.div(outcomeTotalWeightedSupply).times(userTotalAmountTimesBeta);
        // Convert to dollar amount instead of percentage
        // Use hasInfoModal=false to ensure we get a string, not a React component
        const dollarValue = toFixedIfNecessary(potentialWinning.toNumber(), false);
        // Ensure we always have a string value
        const dollarValueStr = typeof dollarValue === 'string' || typeof dollarValue === 'number' 
          ? String(dollarValue) 
          : '0.00';
        potentialPayoutDollar = `$${dollarValueStr}`;
      }
    }
  } catch (error) {
    // Error calculating potential payout - default to $0.00
    potentialPayoutDollar = '$0.00';
  }

  const { status: derivedStatus, uiState } = handleSetBetState(virtualMarket as any);

  // Get claimedBalance and amountCommitted for claimed/unclaimed logic
  const amountCommitted = commitment?.amountCommitted ? Number(commitment.amountCommitted) : 0;
  const claimedBalance = commitment?.claimedBalance ? Number(commitment.claimedBalance) : 0;

  return {
    title: virtualMarket.title,
    category: virtualMarket.subcategory.category.id,
    txHash: virtualMarket.creationTxHash,
    poolSize: `${virtualMarket.totalSupply}`,
    paymentToken: virtualMarket.paymentToken.symbol,
    participants: Number(virtualMarket.uniqueParticipants),
    dateCreated: new Date(Number(virtualMarket.creationTxTimestamp) * 1000).toLocaleDateString(),
    creationTimestamp: Number(virtualMarket.creationTxTimestamp) * 1000,
    opponents: (virtualMarket.opponents || []).slice(0,2).map(o => ipfsToHttp(o.image)),
    stake: commitment?.amountCommitted,
    option: commitment?.optionSelected,
    boost: booster.toFixed(2),
    potentialPayout: potentialPayoutDollar,
    betStatus: derivedStatus,
    placedOutcome: commitment?.commitmentOutcome as PlacedBetStatusEnum | undefined,
    intId: virtualMarket.intId,
    amountCommitted,
    claimedBalance,
    uiState,
  };
};

interface UserProfileProps {
  address?: string;
  initialTab?: string;
  isMobile?: boolean;
}

const UserProfile: React.FC<UserProfileProps> = ({ address, initialTab, isMobile = false }) => {
  const { address: connectedAddress } = useAccount();
  const {
    isVerifiedHost,
    loading: hostEligibilityLoading,
    refetch: refetchHostEligibility,
  } = useHostEligibility(address);
  const { ensurePass, verifyGate } = useEligibilityPass();
  const [getVerifiedBusy, setGetVerifiedBusy] = useState(false);

  const isOwnProfile = Boolean(
    address &&
      connectedAddress &&
      address.toLowerCase() === connectedAddress.toLowerCase(),
  );

  const handleGetVerified = useCallback(async () => {
    setGetVerifiedBusy(true);
    try {
      await ensurePass();
      await refetchHostEligibility();
      for (let i = 0; i < 3; i += 1) {
        await new Promise((r) => setTimeout(r, 2000));
        const result = await refetchHostEligibility();
        const status = result.data?.eligibilityStatus;
        if (status && status.revoked === false) break;
      }
    } catch {
      // User cancelled or verify failed — leave CTA visible
    } finally {
      setGetVerifiedBusy(false);
    }
  }, [ensurePass, refetchHostEligibility]);

  // On mobile, always use grid view (isListView = false)
  const [isListView, setIsListed] = useState(!isMobile);
  
  // Determine initial tab based on query param or default
  const getInitialTab = useCallback(() => {
    if (initialTab === 'betPlaced' || initialTab === 'betsPlaced') {
      return ProfileTabsEnum.BetPlaced;
    }
    if (initialTab === 'earnings') {
      return ProfileTabsEnum.Earnings;
    }
    if (initialTab === 'referrals') {
      return ProfileTabsEnum.Referrals;
    }
    return ProfileTabsEnum.MyMarkets;
  }, [initialTab]);
  
  const [activeTab, setActiveTab] = useState<ProfileTabsEnum>(getInitialTab());
  
  // Update tab when initialTab changes
  useEffect(() => {
    if (initialTab) {
      setActiveTab(getInitialTab());
    }
  }, [initialTab, getInitialTab]);

  // On mobile, always use grid view
  useEffect(() => {
    if (isMobile) {
      setIsListed(false);
    }
  }, [isMobile]);

  // reducers for both tabs
  const betPlacedReducer = useGetBetListReducer("/bets-placed/");
  const ownedReducer = useGetBetListReducer("/owned-bets/");
  const [profileSearch, setProfileSearch] = useState<string>('');
  const dispatch = useAppDispatch();
  
  const { currentBets, isLoading: isBetsPlacedLoading, hasMore: hasMorePlaced } = useAppSelector(
    // @ts-ignore
    (state) => state[betPlacedReducer.title]
  ) as PlacedBetsReducerI;

  // owned markets state
  const {
    currentBets: ownedCurrentBets,
    isLoading: isOwnedBetsLoading,
    hasMore: hasMoreOwned,
  } = useAppSelector(
    // @ts-ignore
    (state) => state[ownedReducer.title]
  ) as any;

  const activeReducer: ActiveReducerConfig =
    activeTab === ProfileTabsEnum.MyMarkets ? ownedReducer : betPlacedReducer;
  const activeHasMore = activeTab === ProfileTabsEnum.MyMarkets ? hasMoreOwned : hasMorePlaced;

  // Memoize transformed market lists to avoid repeated mapping work
  const ownedTransformed = useMemo(
    () => ownedCurrentBets.map((bet: VirtualMarketPlusOptionalBetCommitmentInfoI) => transformBetDataToMarketProps(bet)),
    [ownedCurrentBets, address]
  );
  const placedTransformed = useMemo(
    () => currentBets.map((bet: VirtualMarketPlusOptionalBetCommitmentInfoI) => transformBetDataToMarketProps(bet)),
    [currentBets, address]
  );

  // Apply search + filters to displayed markets
  const displayedMarkets = useMemo(() => {
    const base = activeTab === ProfileTabsEnum.MyMarkets ? ownedTransformed : placedTransformed;
    const term = profileSearch.trim().toLowerCase();
    if (!term) return base;

    return base.filter((market: any) => {
      const title = market.title?.toLowerCase() || '';
      const category = String(market.category || '').toLowerCase();
      const option = (market as any).option ? String((market as any).option).toLowerCase() : '';
      return title.includes(term) || category.includes(term) || option.includes(term);
    });
  }, [activeTab, ownedTransformed, placedTransformed, profileSearch]);

  // Check if data is loading based on active tab
  const isLoading = activeTab === ProfileTabsEnum.MyMarkets ? isOwnedBetsLoading : isBetsPlacedLoading;

  const handleLoadMore = () => {
    const reducerConfig = activeTab === ProfileTabsEnum.MyMarkets ? ownedReducer : betPlacedReducer;
    const { actions, getData } = reducerConfig;
    if (!actions?.setAddPageNumber) return;
    // @ts-ignore
    dispatch(getData({ action: actions.setAddPageNumber(null), address }));
  };

  return (
    <div className={isMobile ? "p-4" : "p-6"}>
      <ProfileHeader
        address={address}
        isMobile={isMobile}
        isVerifiedHost={isVerifiedHost}
        showGetVerifiedCta={
          isOwnProfile && !isVerifiedHost && !hostEligibilityLoading
        }
        onGetVerified={handleGetVerified}
        getVerifiedBusy={getVerifiedBusy}
      />
      {verifyGate}

      <ProfileTabs
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        ownedCurrentBets={ownedCurrentBets}
        betsPlaced={currentBets}
        address={address}
        isMobile={isMobile}
      />
      <NaviCreatorLocksProfile address={address} />
      {activeTab === ProfileTabsEnum.Earnings ? (
        <Earnings address={address} isMobile={isMobile} />
      ) : activeTab === ProfileTabsEnum.Referrals ? (
        <Referrals address={address} isMobile={isMobile} />
      ) : (
        <>
          {!isMobile && (
            <div className="flex items-center justify-between py-6">
              <ProfileFilter
                activeReducer={activeReducer}
                activeTab={activeTab}
                address={address}
                searchValue={profileSearch}
                onSearchChange={setProfileSearch}
              />
              <div className="flex items-center overflow-hidden rounded-lg border border-gray-200 shadow-sm">
                <button
                  onClick={() => setIsListed(true)}
                  className={`p-3 transition-colors ${isListView ? 'bg-gray-100' : 'bg-white text-gray-500 hover:bg-gray-100'}`}
                >
                  <FaThList size={14} color={isListView ? 'black' : 'gray'} />
                </button>
                <div className="h-full w-px bg-gray-200" />
                <button
                  onClick={() => setIsListed(false)}
                  className={`p-3 transition-colors ${!isListView ? 'bg-gray-100' : 'bg-white text-gray-500 hover:bg-gray-100'}`}
                >
                  <BsFillGridFill size={16} color={!isListView ? 'black' : 'gray'} />
                </button>
              </div>
            </div>
          )}

          <div className="relative">
            {isLoading ? (
              <div className="flex items-center justify-center py-20">
                <Loader size={60} />
              </div>
            ) : (
              <>
                {isMobile ? (
                  <MarketGridSection
                    markets={displayedMarkets}
                    isOwned={activeTab === ProfileTabsEnum.MyMarkets}
                    isMobile={isMobile}
                  />
                ) : isListView ? (
                  <MarketListSection
                    markets={displayedMarkets}
                    isOwned={activeTab === ProfileTabsEnum.MyMarkets}
                  />
                ) : (
                  <MarketGridSection
                    markets={displayedMarkets}
                    isOwned={activeTab === ProfileTabsEnum.MyMarkets}
                    isMobile={isMobile}
                  />
                )}
                {activeHasMore && (
                  <div className="mt-6 flex justify-center">
                    <button
                      type="button"
                      onClick={handleLoadMore}
                      className="rounded-md bg-coolBlue px-4 py-2 text-sm font-medium text-deepGray hover:brightness-110"
                    >
                            <Trans>Load more</Trans>
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </>
      )}
    </div>
  );
};

export default UserProfile;