import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { FiCheckCircle, FiCopy } from 'react-icons/fi';
import { toast } from 'react-toastify';
import { useQuery } from '@apollo/client';
import { Trans, useLingui } from '@lingui/react/macro';
import mainClient from 'config/apolloConfig';
import { useEthersSigner } from 'connectors/ethers';
import { BigNumber } from 'ethers';
import { REFERRAL_PROGRAM_CONFIG_QUERY, USER_REFERRAL_QUERY } from 'graphql/queries';
import usePersistTxToast from 'hooks/usePersistTxToast';
import { useWagmiParams } from 'hooks/useWagmiParams';
import { showError } from 'utils/helpers';
import notify from 'utils/notify';
import { LogType } from 'utils/types.type';
import { useAccount } from 'wagmi';
import { claimReferralRewards } from 'web3Api/platformContract';

import { EarningsTable, type ReferralEarningEvent } from './EarningsTable';
import StatsDisplay from './StatsDisplay';

// Enums for referral types
export enum ReferralType {
  Creator = 'Creator Referral',
  Bettor = 'Bettor Referral',
}

// Types for the query response
interface UserReferralData {
  id: string;
  totalMarketCreatorReferrals: string;
  totalBettorReferrals: string;
  totalReferralEarnings: string;
  claimableReferralEarnings: string;
  referredBy?: {
    id: string;
  } | null;
  marketCreatorReferrals: Array<{
    id: string;
    timestamp: string;
    txHash: string;
    claimableReward?: string | null;
    hasClaimed: boolean;
    isClaimable?: boolean;
    referee: {
      id: string;
    };
    virtualMarket: {
      intId: string;
      referralRewardsExpiryTimestamp?: string | null;
    };
  }>;
  bettorReferrals: Array<{
    id: string;
    isClaimable: boolean;
    potentialReward: string;
    hasClaimed: boolean;
    referee: {
      id: string;
    };
    txHash: string;
    timestamp?: string;
    expiryStart?: string | null;
    virtualMarket: {
      intId: string;
      referralRewardsExpiryTimestamp?: string | null;
    };
  }>;
  referralRewards: Array<{
    id: string;
    amount: string;
    timestamp: string;
    txHash: string;
  }>;
}

interface UserReferralsQueryData {
  users: UserReferralData[];
}

interface ReferralProgramConfigData {
  referralProgramConfigs: Array<{
    id: string;
    referralExpiryWindow: string;
  }>;
}

const ONE_DAY_IN_SECONDS = 86400;

interface ReferralsProps {
  address?: string;
  isMobile?: boolean;
}

type ProcessedReferralEvent = ReferralEarningEvent & {
  hasClaimed?: boolean;
  isExpiringSoon?: boolean;
  canClaim?: boolean;
};

const Referrals: React.FC<ReferralsProps> = ({ address, isMobile = false }) => {
  const { address: connectedAddress } = useAccount();
  const signer = useEthersSigner();
  const wagmiParams = useWagmiParams();
  const { persistTxToast } = usePersistTxToast();
  const [linkCopied, setLinkCopied] = useState<boolean>(false);
  const [isClaiming, setIsClaiming] = useState<boolean>(false);
  const [currentTimestamp, setCurrentTimestamp] = useState<number>(() => Math.floor(Date.now() / 1000));
  const {t} = useLingui();
  
  useEffect(() => {
    const intervalId = setInterval(() => {
      setCurrentTimestamp(Math.floor(Date.now() / 1000));
    }, 1000);
    return () => clearInterval(intervalId);
  }, []);
  
  // Use connected address if viewing own profile, otherwise use passed address
  const referrerAddress = address || connectedAddress;
  const normalizedAddress = referrerAddress?.toLowerCase();
  
  // Fetch referral data
  const { data, loading, error } = useQuery<UserReferralsQueryData>(USER_REFERRAL_QUERY, {
    client: mainClient,
    variables: { address: normalizedAddress || '' },
    skip: !normalizedAddress,
    fetchPolicy: 'cache-first',
  });
  const { data: referralConfigData, loading: referralConfigLoading } = useQuery<ReferralProgramConfigData>(
    REFERRAL_PROGRAM_CONFIG_QUERY,
    {
    client: mainClient,
    fetchPolicy: 'cache-first',
    },
  );

  const userData = data?.users?.[0];
  const isOwnProfile = normalizedAddress && connectedAddress?.toLowerCase() === normalizedAddress;
  const referralExpiryWindow = referralConfigData?.referralProgramConfigs?.[0]?.referralExpiryWindow;

  const referralExpiryWindowSeconds = useMemo(() => {
    if (!referralExpiryWindow) return 0;
    const parsed = parseInt(referralExpiryWindow, 10);
    return Number.isNaN(parsed) ? 0 : parsed;
  }, [referralExpiryWindow]);

  // Generate referral link
  const referralLink = useMemo(() => {
    if (!referrerAddress) return '';
    const shareUrl = process.env.NEXT_PUBLIC_SHARE_URL || (typeof window !== 'undefined' ? window.location.origin : '');
    if (!shareUrl) return '';
    return `${shareUrl}?refer=${referrerAddress}`;
  }, [referrerAddress]);

  const handleCopyLink = async () => {
    if (!referralLink) return;
    try {
      await navigator.clipboard.writeText(referralLink);
      setLinkCopied(true);
      setTimeout(() => {
        setLinkCopied(false);
      }, 2000);
    } catch (err) {
      // Silently fail - user can try again
      setLinkCopied(false);
    }
  };

  // Format currency helper
  const formatCurrency = (value: string | number | null | undefined): string => {
    if (!value) return '$0.00';
    const num = typeof value === 'string' ? parseFloat(value) : value;
    if (isNaN(num)) return '$0.00';
    
    const absNum = Math.abs(num);
    
    // If the value is greater than 0 but less than 0.001, show as <$0.001
    if (absNum > 0 && absNum < 0.001) {
      return '<$0.001';
    }
    
    return `$${absNum.toLocaleString(undefined, { minimumFractionDigits: 3, maximumFractionDigits: 3 })}`;
  };

  const formatTimeRemaining = (seconds: number): string => {
    if (seconds <= 0) {
      return '0s';
    }
    const days = Math.floor(seconds / 86400);
    const hours = Math.floor((seconds % 86400) / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const parts: string[] = [];
    if (days > 0) parts.push(`${days}d`);
    if (hours > 0) parts.push(`${hours}h`);
    if (minutes > 0) parts.push(`${minutes}m`);
    if (!parts.length) {
      parts.push(`${Math.max(seconds, 0)}s`);
    }
    return parts.slice(0, 2).join(' ');
  };

  const formatExpiryTimestamp = (deadline: number): string => {
    const date = new Date(deadline * 1000);
    return date.toLocaleString(undefined, {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      timeZoneName: 'short',
    });
  };

  const { events: referralEarningsEvents, claimableEarnings, claimableMarketIntIds, hasExpiredRewards } = useMemo(() => {
    if (!userData) {
      return {
        events: [] as ProcessedReferralEvent[],
        claimableEarnings: 0,
        claimableMarketIntIds: [] as string[],
        hasExpiredRewards: false,
      };
    }

    const claimableIds = new Set<string>();
    let claimableSum = 0;
    let expiredRewards = false;
    const events: ProcessedReferralEvent[] = [];

    const parseVirtualMarketExpiry = (referral?: { virtualMarket?: { referralRewardsExpiryTimestamp?: string | null } }) => {
      const raw = referral?.virtualMarket?.referralRewardsExpiryTimestamp;
      if (!raw) {
        return null;
      }
      const parsed = parseInt(raw, 10);
      if (Number.isNaN(parsed) || parsed <= 0) {
        return null;
      }
      return parsed;
    };

    const computeDeadlineFromStart = (startValue?: string | null) => {
      if (!startValue || !referralExpiryWindowSeconds) {
        return null;
      }
      const parsedStart = parseInt(startValue, 10);
      if (Number.isNaN(parsedStart) || parsedStart <= 0) {
        return null;
      }
      return parsedStart + referralExpiryWindowSeconds;
    };

    const resolveExpiryDeadline = (
      referral: { virtualMarket?: { referralRewardsExpiryTimestamp?: string | null } },
      fallbackStart?: string | null,
    ) => {
      return parseVirtualMarketExpiry(referral) ?? computeDeadlineFromStart(fallbackStart);
    };

    userData.marketCreatorReferrals?.forEach((referral) => {
      if (!referral || referral.claimableReward === undefined || referral.claimableReward === null) {
        return;
      }
      const reward = parseFloat(referral.claimableReward || '0');
      if (!Number.isFinite(reward)) {
        return;
      }

      const expiryDeadline = resolveExpiryDeadline(referral, referral.timestamp);
      const shouldCheckExpiry = !referral.hasClaimed;
      const isExpired = shouldCheckExpiry && Boolean(expiryDeadline && expiryDeadline <= currentTimestamp);
      const isClaimable = typeof referral.isClaimable === 'boolean' ? referral.isClaimable : true;
      const canClaim = !referral.hasClaimed && isClaimable && reward > 0 && !isExpired;

      if (canClaim && referral.virtualMarket?.intId) {
        claimableIds.add(referral.virtualMarket.intId);
        claimableSum += reward;
      }

      if (isExpired && reward > 0) {
        expiredRewards = true;
      }

      const isExpiringSoon =
        shouldCheckExpiry &&
        !isExpired &&
        expiryDeadline !== null &&
        expiryDeadline > currentTimestamp &&
        expiryDeadline - currentTimestamp <= ONE_DAY_IN_SECONDS;

      events.push({
        amount: referral.claimableReward || '0',
        timestamp: referral.timestamp || '0',
        txHash: referral.txHash,
        category: ReferralType.Creator,
        virtualMarket: referral.virtualMarket,
        referee: referral.referee,
        isExpired,
        expiryDeadline,
        hasClaimed: referral.hasClaimed,
        isExpiringSoon,
        canClaim,
      });
    });

    userData.bettorReferrals?.forEach((referral) => {
      if (!referral || referral.potentialReward === undefined || referral.potentialReward === null) {
        return;
      }
      const reward = parseFloat(referral.potentialReward || '0');
      if (!Number.isFinite(reward)) {
        return;
      }

      const expiryReference = referral.expiryStart || referral.timestamp;
      const expiryDeadline = resolveExpiryDeadline(referral, expiryReference);
      const shouldCheckExpiry = !referral.hasClaimed;
      const isExpired = shouldCheckExpiry && Boolean(expiryDeadline && expiryDeadline <= currentTimestamp);
      const canClaim = !referral.hasClaimed && referral.isClaimable && reward > 0 && !isExpired;

      if (canClaim && referral.virtualMarket?.intId) {
        claimableIds.add(referral.virtualMarket.intId);
        claimableSum += reward;
      }

      if (isExpired && reward > 0) {
        expiredRewards = true;
      }

      const isExpiringSoon =
        shouldCheckExpiry &&
        !isExpired &&
        expiryDeadline !== null &&
        expiryDeadline > currentTimestamp &&
        expiryDeadline - currentTimestamp <= ONE_DAY_IN_SECONDS;

      events.push({
        amount: referral.potentialReward,
        timestamp: referral.timestamp || referral.expiryStart || '0',
        txHash: referral.txHash,
        category: ReferralType.Bettor,
        virtualMarket: referral.virtualMarket,
        referee: referral.referee,
        isExpired,
        expiryDeadline,
        hasClaimed: referral.hasClaimed,
        isExpiringSoon,
        canClaim,
      });
    });

    events.sort((a, b) => {
      const timestampA = parseInt(a.timestamp || '0', 10);
      const timestampB = parseInt(b.timestamp || '0', 10);
      return timestampB - timestampA;
    });

    return {
      events,
      claimableEarnings: claimableSum,
      claimableMarketIntIds: Array.from(claimableIds),
      hasExpiredRewards: expiredRewards,
    };
  }, [userData, referralExpiryWindowSeconds, currentTimestamp]);

  const claimableMarketIds = useMemo(() => {
    return claimableMarketIntIds.map((intId) => BigNumber.from(intId));
  }, [claimableMarketIntIds]);

  const handleClaim = useCallback(async () => {
    if (referralConfigLoading || !referralExpiryWindowSeconds) {
      toast.error(t`Referral rewards are still syncing. Please try again shortly.`);
      return;
    }

    if (!signer || !connectedAddress) {
      toast.error(t`Please connect your wallet to claim rewards`);
      return;
    }

    if (claimableMarketIds.length === 0) {
      toast.error(t`No claimable rewards available`);
      return;
    }

    setIsClaiming(true);
    try {
      const hash = await claimReferralRewards(signer, claimableMarketIds, wagmiParams);
      
      if (hash) {
        persistTxToast(t`Claiming referral rewards transaction waiting to be mined at`, hash);
        toast.success(t`Claim transaction submitted successfully`);
      } else {
        toast.error(t`No eligible referral rewards were found to claim.`);
      }
    } catch (error: any) {
      const { shortMessage, longMessage } = showError(error);
      toast.error(shortMessage);
      notify(t`Claiming referral rewards failed with: ${longMessage.toString()}`, LogType.ERROR);
    } finally {
      setIsClaiming(false);
    }
  }, [
    signer,
    connectedAddress,
    claimableMarketIds,
    wagmiParams,
    persistTxToast,
    referralConfigLoading,
    referralExpiryWindowSeconds,
  ]);

  const showClaimableStat = Boolean(isOwnProfile && claimableEarnings > 0);

  // Prepare stats for StatsDisplay
  const stats = useMemo(() => {
    const baseStats: Array<{
      title: string;
      value: string | number;
      button?: {
        label: string;
        onClick: () => void;
        disabled?: boolean;
      };
    }> = [
      { 
        title: t`Creator Referrals`, 
        value: userData?.totalMarketCreatorReferrals || '0' 
      },
      { 
        title: t`Bettor Referrals`, 
        value: userData?.totalBettorReferrals || '0' 
      },
      { 
        title: t`Total Earnings`, 
        value: formatCurrency(userData?.totalReferralEarnings || '0') 
      },
    ];

    // Add claimable earnings if available and viewing own profile
    if (showClaimableStat) {
      const isClaimDisabled =
        isClaiming || referralConfigLoading || !referralExpiryWindowSeconds || claimableMarketIds.length === 0;
      baseStats.push({
        title: t`Claimable Earnings`,
        value: formatCurrency(claimableEarnings),
        button: {
          label: referralConfigLoading ? t`Syncing…` : isClaiming ? t`Claiming...` : t`Claim`,
          onClick: handleClaim,
          disabled: isClaimDisabled,
        },
      });
    }

    return baseStats;
  }, [
    userData,
    showClaimableStat,
    claimableEarnings,
    isClaiming,
    handleClaim,
    referralConfigLoading,
    referralExpiryWindowSeconds,
    claimableMarketIds,
  ]);
  
  const upcomingExpiryDeadline = useMemo(() => {
    const futureDeadlines = referralEarningsEvents
      .filter(
        (event) => event.canClaim && event.expiryDeadline && event.expiryDeadline > currentTimestamp,
      )
      .map((event) => event.expiryDeadline as number);
    if (!futureDeadlines.length) {
      return null;
    }
    return Math.min(...futureDeadlines);
  }, [referralEarningsEvents, currentTimestamp]);
  const claimExpiryInfo = useMemo(() => {
    if (!showClaimableStat || !referralExpiryWindowSeconds) {
      return null;
    }
    if (upcomingExpiryDeadline && upcomingExpiryDeadline > currentTimestamp) {
      return {
        type: 'active' as const,
        deadline: upcomingExpiryDeadline,
        remainingSeconds: upcomingExpiryDeadline - currentTimestamp,
      };
    }
    if (hasExpiredRewards) {
      return { type: 'expired' as const };
    }
    return null;
  }, [showClaimableStat, referralExpiryWindowSeconds, upcomingExpiryDeadline, currentTimestamp, hasExpiredRewards]);

  return (
    <div className="space-y-6">
      {isOwnProfile && (
        <div className="space-y-4">
          <div className="space-y-2">
            <p className={`${isMobile ? 'text-xs' : 'text-sm'} text-textSubtle`}>
              <Trans>Share your referral link</Trans>
            </p>
          </div>

          <div className="rounded-lg border border-gray-200 bg-white p-4">
            <label className="block text-sm font-medium text-textDefault mb-2">
              <Trans>Your referral link</Trans>
            </label>
            <div className="flex items-center gap-2">
              <input
                readOnly
                value={referralLink || 'Connect your wallet to generate referral link'}
                className="flex-1 h-12 rounded-md border border-gray-200 bg-gray-50 px-4 text-sm text-textDefault focus:outline-none focus:ring-2 focus:ring-coolBlue focus:border-transparent"
              />
              <button
                onClick={handleCopyLink}
                disabled={!referralLink}
                className={`flex items-center justify-center h-12 w-12 rounded-md transition-colors ${
                  linkCopied
                    ? 'bg-green text-white'
                    : referralLink
                    ? 'bg-badgeBlueAccent text-white hover:bg-badgeBlueAccent/90'
                    : 'bg-gray text-gray-400 cursor-not-allowed'
                }`}
                title={linkCopied ? t`Copied!` : t`Copy link`}
              >
                {linkCopied ? (
                  <FiCheckCircle size={20} />
                ) : (
                  <FiCopy size={20} />
                )}
              </button>
            </div>
            {referralLink && (
              <p className="mt-2 text-xs text-textMuted">
                <Trans>
                  Invite people to Grotinz and earn rewards. When they join & make an on-chain tx using your link, you&apos;ll earn rewards!
                </Trans>
              </p>
            )}
          </div>
        </div>
      )}

      {/* Stats Section */}
      <div className="space-y-4">
        <h3 className={`${isMobile ? 'text-sm' : 'text-base'} font-medium text-textDefault`}>
          <Trans>Referral Statistics</Trans>
        </h3>
        
        {loading ? (
          <div className="text-textMuted text-sm">
            <Trans>Loading...</Trans>
          </div>
        ) : error ? (
          <div className="text-red text-sm">
              <Trans>Error loading referral data</Trans>
          </div>
        ) : (
          <>
            <StatsDisplay stats={stats} isMuted={false} isMobile={isMobile} />
            {claimExpiryInfo && (
              <>
              {referralExpiryWindowSeconds > 0 && (
                <p className={`mt-1 ${isMobile ? 'text-[10px]' : 'text-xs'} text-textMuted`}>
                  <Trans>
                    Please claim your referral rewards within <span className="font-medium text-textDefault">{formatTimeRemaining(referralExpiryWindowSeconds)}</span> of rewards crediting.
                  </Trans>
                </p>
              )}
              <p
                className={`mt-2 ${isMobile ? 'text-[10px]' : 'text-xs'} ${
                  claimExpiryInfo.type === 'expired' ? 'text-red' : 'text-textMuted'
                }`}
              >
                {claimExpiryInfo.type === 'active' ? (
                  <Trans>
                    <span className="block font-medium text-red">Some rewards are expiring.</span>
                    Claim before{' '}
                    <span className="font-medium text-textDefault">{formatExpiryTimestamp(claimExpiryInfo.deadline)}</span>{' '}
                    ({formatTimeRemaining(claimExpiryInfo.remainingSeconds)} left)
                  </Trans>
                ) : (
                  <Trans>Expired referral rewards have been removed from your claimable total.</Trans>
                )}
              </p>
              </>
            )}
          </>
        )}
      </div>

      {/* Referral Earnings Section */}
      <div className="space-y-4">
        <h3 className={`${isMobile ? 'text-sm' : 'text-base'} font-medium text-textDefault`}>
          <Trans>Referral Earnings</Trans>
        </h3>
        
        {loading ? (
          <div className="text-textMuted text-sm"><Trans>Loading...</Trans></div>
        ) : error ? (
            <div className="text-red text-sm"><Trans>Error loading referral earnings</Trans></div>
        ) : (
          <EarningsTable events={referralEarningsEvents} isMobile={isMobile} />
        )}
      </div>
    </div>
  );
};

export default Referrals;

