import React, { useCallback, useState } from 'react';
import { toast } from 'react-toastify';
import { useQuery } from '@apollo/client';
import mainClient from 'config/apolloConfig';
import { useEthersSigner } from 'connectors/ethers';
import { BigNumber } from 'ethers';
import { EXPIRED_REFERRAL_REWARDS_QUERY } from 'graphql/queries';
import usePersistTxToast from 'hooks/usePersistTxToast';
import { useWagmiParams } from 'hooks/useWagmiParams';
import { showError } from 'utils/helpers';
import notify from 'utils/notify';
import { LogType } from 'utils/types.type';
import { useAccount } from 'wagmi';
import { sweepExpiredMarketRewards } from 'web3Api/platformContract';

// Types for the query response
interface ExpiredReferralVirtualMarket {
  intId: string;
  title: string;
  category: {
    slug: string;
  };
  referralRewardsExpiryTimestamp: string;
  totalUnclaimedReferralRewards: string;
  paymentToken: {
    symbol: string;
  };
}

interface ExpiredReferralRewardsQueryData {
  virtualMarkets: ExpiredReferralVirtualMarket[];
}

interface AdminActionsReferralProps {
  className?: string;
}

const formatDate = (timestamp: string) => {
  const ts = parseInt(timestamp, 10) * 1000;
  return new Date(ts).toLocaleString(undefined, {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    timeZoneName: 'short',
    hour12: false,
  });
};

const formatCurrency = (value: string, symbol: string): string => {
  const num = parseFloat(value);
  if (isNaN(num)) return `0 ${symbol}`;
  return `${num.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 4 })} ${symbol}`;
};

const AdminActionsReferral: React.FC<AdminActionsReferralProps> = ({ className = '' }) => {
  const signer = useEthersSigner();
  const wagmiParams = useWagmiParams();
  const { address: connectedAddress } = useAccount();
  const { persistTxToast } = usePersistTxToast();

  const [claimingMarketId, setClaimingMarketId] = useState<string | null>(null);

  // Get current timestamp for the query
  const currentTimestamp = Math.floor(Date.now() / 1000).toString();

  const { data, loading, error, refetch } = useQuery<ExpiredReferralRewardsQueryData>(
    EXPIRED_REFERRAL_REWARDS_QUERY,
    {
      client: mainClient,
      variables: { currentTimestamp },
      fetchPolicy: 'cache-and-network',
    }
  );

  const handleSweepRewards = useCallback(async (vmIntId: string) => {
    if (!signer || !connectedAddress) {
      toast.error('Please connect your wallet to sweep rewards');
      return;
    }

    setClaimingMarketId(vmIntId);
    try {
      const vmIdBigNumber = BigNumber.from(vmIntId);
      const hash = await sweepExpiredMarketRewards(signer, vmIdBigNumber, wagmiParams);

      if (hash) {
        persistTxToast('Sweeping expired referral rewards transaction waiting to be mined at', hash);
        toast.success('Sweep transaction submitted successfully');
        refetch();
      } else {
        toast.error('Failed to submit sweep transaction');
      }
    } catch (err: any) {
      // eslint-disable-next-line no-console
      console.error('Error sweeping rewards:', err);
      const { shortMessage, longMessage } = showError(err);
      toast.error(shortMessage);
      notify(`Sweeping expired referral rewards failed with: ${longMessage.toString()}`, LogType.ERROR);
    } finally {
      setClaimingMarketId(null);
    }
  }, [signer, connectedAddress, wagmiParams, persistTxToast, refetch]);

  const expiredMarkets = data?.virtualMarkets || [];

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header */}
      <div className="bg-white p-6 rounded-lg shadow">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Expired Referral Rewards Management</h1>
        <p className="text-gray-600">
          Sweep expired referral rewards from resolved markets. Only markets in Claimable_Payouts state 
          with expired reward windows and unclaimed rewards are shown.
        </p>
      </div>

      {/* Expired Markets List */}
      <div className="bg-white rounded-lg shadow">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-semibold text-gray-900">Expired Rewards Markets</h2>
              <p className="text-sm text-gray-600 mt-1">
                {expiredMarkets.length} market{expiredMarkets.length !== 1 ? 's' : ''} with sweepable rewards
              </p>
            </div>
            <button
              onClick={() => refetch()}
              disabled={loading}
              className="px-4 py-2 bg-coolBlue text-white rounded-md hover:bg-coolBlue/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {loading ? 'Refreshing...' : 'Refresh'}
            </button>
          </div>
        </div>

        {loading && expiredMarkets.length === 0 ? (
          <div className="p-6 text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-coolBlue mx-auto" />
            <p className="mt-2 text-gray-600">Loading expired referral rewards...</p>
          </div>
        ) : error ? (
          <div className="p-6 text-center">
            <p className="text-red">Error loading data: {error.message}</p>
            <button
              onClick={() => refetch()}
              className="mt-4 px-4 py-2 bg-red text-white rounded hover:bg-red/90"
            >
              Retry
            </button>
          </div>
        ) : expiredMarkets.length === 0 ? (
          <div className="p-6 text-center text-gray-500">
            <p>No expired referral rewards to sweep</p>
            <p className="text-sm mt-2">
              Markets will appear here when they are in Claimable_Payouts state with expired referral reward windows
            </p>
          </div>
        ) : (
          <>
            {/* Table Header */}
            <div className="hidden md:flex items-center bg-gray-50 px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider border-b border-gray-200">
              <div className="flex-[2]">Market</div>
              <div className="flex-[1]">Category</div>
              <div className="flex-[1.5]">Expired At</div>
              <div className="flex-[1] text-right">Unclaimed Rewards</div>
              <div className="w-32 text-right">Action</div>
            </div>

            {/* Table Body */}
            <div className="divide-y divide-gray-200">
              {expiredMarkets.map((market) => (
                <div key={market.intId} className="p-6">
                  {/* Desktop View */}
                  <div className="hidden md:flex items-center">
                    <div className="flex-[2]">
                      <p className="font-medium text-gray-900 truncate" title={market.title}>
                        {market.title}
                      </p>
                      <p className="text-xs text-gray-500 mt-1 font-mono">
                        ID: {market.intId.slice(0, 12)}...
                      </p>
                      <a
                        href={`/m/${market.intId}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs text-coolBlue hover:underline mt-1 inline-flex items-center gap-1"
                      >
                        Open market ↗
                      </a>
                    </div>
                    <div className="flex-[1]">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800 capitalize">
                        {market.category.slug}
                      </span>
                    </div>
                    <div className="flex-[1.5] text-sm text-gray-600">
                      {formatDate(market.referralRewardsExpiryTimestamp)}
                    </div>
                    <div className="flex-[1] text-right">
                      <span className="font-medium text-green">
                        {formatCurrency(market.totalUnclaimedReferralRewards, market.paymentToken.symbol)}
                      </span>
                    </div>
                    <div className="w-32 text-right">
                      <button
                        onClick={() => handleSweepRewards(market.intId)}
                        disabled={claimingMarketId === market.intId}
                        className="px-4 py-2 bg-coolBlue text-white text-sm rounded-md hover:bg-coolBlue/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                      >
                        {claimingMarketId === market.intId ? 'Claiming...' : 'Claim'}
                      </button>
                    </div>
                  </div>

                  {/* Mobile View */}
                  <div className="md:hidden space-y-3">
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="font-medium text-gray-900">{market.title}</p>
                        <p className="text-xs text-gray-500 mt-1 font-mono">
                          ID: {market.intId.slice(0, 12)}...
                        </p>
                        <a
                          href={`/m/${market.intId}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs text-coolBlue hover:underline mt-1 inline-flex items-center gap-1"
                        >
                          Open market ↗
                        </a>
                      </div>
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800 capitalize">
                        {market.category.slug}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-500">Expired:</span>
                      <span className="text-gray-600">
                        {formatDate(market.referralRewardsExpiryTimestamp)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-500 text-sm">Unclaimed:</span>
                      <span className="font-medium text-green">
                        {formatCurrency(market.totalUnclaimedReferralRewards, market.paymentToken.symbol)}
                      </span>
                    </div>
                    <button
                      onClick={() => handleSweepRewards(market.intId)}
                      disabled={claimingMarketId === market.intId}
                      className="w-full px-4 py-2 bg-coolBlue text-white text-sm rounded-md hover:bg-coolBlue/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                      {claimingMarketId === market.intId ? 'Claiming...' : 'Claim'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default AdminActionsReferral;

