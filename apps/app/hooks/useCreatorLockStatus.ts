import { useMemo } from "react";
import { useQuery } from "@apollo/client";
import { NaviCreatorLockVault__factory } from "@grotinz/contracts/contracts";
import mainClient from "config/apolloConfig";
import networkConfig from "config/networkConfig";
import { NAVI_CREATOR_LOCKS_BY_CREATOR } from "graphql/queries";
import { usePaymentTokenPosition } from "hooks/usePaymentTokenPosition";
import { type Address } from "viem";
import { useAccount, useReadContract } from "wagmi";

import { useNaviEnabled } from "./useNaviEnabled";

export interface NaviCreatorLockRecord {
  vmId: string;
  amount: string;
  released: boolean;
  marketsCreatedCount: string;
  createdAt: string;
  releasedAt?: string | null;
}

interface NaviCreatorLocksByCreatorData {
  naviCreatorLocks: NaviCreatorLockRecord[];
}

export interface CreatorLockStatus {
  enabled: boolean;
  loading: boolean;
  requiresLock: boolean;
  lockAmount: bigint;
  freeMarketAllowance: bigint;
  marketsCreatedCount: bigint;
  freeMarketsRemaining: bigint;
  naviBalance: bigint;
  naviAllowance: bigint;
  pastLocks: NaviCreatorLockRecord[];
  canProceed: boolean;
  needsNaviApproval: boolean;
  refetch: () => Promise<void>;
}

const ZERO = 0n;

export function useCreatorLockStatus(): CreatorLockStatus {
  const enabled = useNaviEnabled();
  const { address } = useAccount();

  const vaultAddress = networkConfig.naviCreatorLockVaultAddress as Address | undefined;
  const naviTokenAddress = networkConfig.naviTokenAddress as Address | undefined;
  const queryEnabled = enabled && !!address && !!vaultAddress && !!naviTokenAddress;

  const { data: subgraphData, loading: subgraphLoading, refetch: refetchSubgraph } = useQuery<NaviCreatorLocksByCreatorData>(
    NAVI_CREATOR_LOCKS_BY_CREATOR,
    {
      client: mainClient,
      variables: { creator: address?.toLowerCase() },
      fetchPolicy: "cache-and-network",
      skip: !queryEnabled,
    }
  );

  const lockAmountQuery = useReadContract({
    address: vaultAddress,
    abi: NaviCreatorLockVault__factory.abi,
    functionName: "lockAmount",
    chainId: networkConfig.networkId,
    query: { enabled: queryEnabled },
  });

  const freeMarketAllowanceQuery = useReadContract({
    address: vaultAddress,
    abi: NaviCreatorLockVault__factory.abi,
    functionName: "freeMarketAllowance",
    chainId: networkConfig.networkId,
    query: { enabled: queryEnabled },
  });

  const marketsCreatedCountQuery = useReadContract({
    address: vaultAddress,
    abi: NaviCreatorLockVault__factory.abi,
    functionName: "marketsCreatedCount",
    args: address ? [address] : undefined,
    chainId: networkConfig.networkId,
    query: { enabled: queryEnabled && !!address },
  });

  const naviPosition = usePaymentTokenPosition({
    owner: address,
    token: naviTokenAddress,
    spender: vaultAddress as Address,
    chainId: networkConfig.networkId,
    enabled: queryEnabled,
  });

  const lockAmount = (lockAmountQuery.data as bigint | undefined) ?? ZERO;
  const freeMarketAllowance = (freeMarketAllowanceQuery.data as bigint | undefined) ?? ZERO;
  const marketsCreatedCount = (marketsCreatedCountQuery.data as bigint | undefined) ?? ZERO;
  const requiresLock = lockAmount > ZERO && marketsCreatedCount >= freeMarketAllowance;
  const naviBalance = naviPosition.balance.data?.value ?? ZERO;
  const naviAllowance = (naviPosition.allowance.data as bigint | undefined) ?? ZERO;

  const freeMarketsRemaining = useMemo(() => {
    if (requiresLock) return ZERO;
    if (freeMarketAllowance <= marketsCreatedCount) return ZERO;
    return freeMarketAllowance - marketsCreatedCount;
  }, [freeMarketAllowance, marketsCreatedCount, requiresLock]);

  const canProceed = !requiresLock || naviBalance >= lockAmount;
  const needsNaviApproval = requiresLock && naviAllowance < lockAmount;

  const loading =
    subgraphLoading ||
    lockAmountQuery.isLoading ||
    freeMarketAllowanceQuery.isLoading ||
    marketsCreatedCountQuery.isLoading ||
    naviPosition.isLoading;

  const pastLocks = subgraphData?.naviCreatorLocks ?? [];

  const refetch = async () => {
    await Promise.all([
      refetchSubgraph(),
      lockAmountQuery.refetch(),
      freeMarketAllowanceQuery.refetch(),
      marketsCreatedCountQuery.refetch(),
      naviPosition.refetch(),
    ]);
  };

  return {
    enabled,
    loading,
    requiresLock,
    lockAmount,
    freeMarketAllowance,
    marketsCreatedCount,
    freeMarketsRemaining,
    naviBalance,
    naviAllowance,
    pastLocks,
    canProceed,
    needsNaviApproval,
    refetch,
  };
}
