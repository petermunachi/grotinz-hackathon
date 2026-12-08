import { useEffect, useMemo, useState } from "react";
import { shallowEqual } from "react-redux";
import { useQuery } from "@apollo/client";
import { BigNumber as BigDecimal } from "bignumber.js";
import mainClient from "config/apolloConfig";
import networkConfig from "config/networkConfig";
import { useEthersProvider } from "connectors/ethers";
import { Signer } from "ethers";
import {
  NAVI_CONSOLATION_GRANTS_BY_IDS,
  NAVI_MARKET_WEEK_ALLOCATIONS_BY_VM,
} from "graphql/queries";
import { useNaviConsolationVault } from "hooks/useNaviConsolationVault";
import { useAppSelector } from "redux/store";
import { buildGrantId, extractLosingTokenIds, isConsolationEligibleVm } from "utils/naviConsolation";
import { parseUnits } from "viem";
import { useAccount } from "wagmi";
import {
  previewClaimConsolation,
  previewClaimConsolationForHolder,
  previewOpenConsolation,
} from "web3Api/naviContract";

import { VirtualMarketI } from "components/shared/Types.type";

import { useNaviEnabled } from "./useNaviEnabled";

export interface NaviConsolationGrantRecord {
  id: string;
  vmId: string;
  tokenId: string;
  holder: string;
  total: string;
  claimed: string;
  start: string;
  cliffEnd: string;
  end: string;
  claims: Array<{ amount: string; timestamp: string }>;
}

export interface NaviMarketWeekAllocationRecord {
  week: string;
  usdcLost: string;
  marketPool: string;
}

interface NaviMarketWeekAllocationsByVmData {
  naviMarketWeekAllocations: NaviMarketWeekAllocationRecord[];
}

interface NaviConsolationGrantsByIdsData {
  naviConsolationGrants: NaviConsolationGrantRecord[];
}

export interface ConsolationGrantStatus {
  enabled: boolean;
  loading: boolean;
  eligible: boolean;
  claimsEnabled: boolean;
  vmId: string | undefined;
  tokenIds: string[];
  allocation: NaviMarketWeekAllocationRecord | null;
  pendingWeekSettlement: boolean;
  grants: NaviConsolationGrantRecord[];
  allGrantsOpened: boolean;
  fullyClaimed: boolean;
  vestingProgress: number;
  /** Total NAVIT grant amount (wei) across losing positions. */
  totalGrantAmount: bigint | null;
  /** NAVIT currently claimable after vesting (wei). */
  claimableNowAmount: bigint | null;
  amountsLoading: boolean;
  refetch: () => Promise<void>;
  previewClaimableAmount: (signer: Signer) => Promise<bigint>;
}

function naviDecimalToWei(value: string): bigint {
  try {
    return parseUnits(value as `${number}`, 18);
  } catch {
    return 0n;
  }
}

function isPositiveAmount(value: string): boolean {
  return new BigDecimal(value).gt(0);
}

function isFullyClaimedGrant(grant: NaviConsolationGrantRecord): boolean {
  return new BigDecimal(grant.claimed).gte(grant.total);
}

export function useConsolationGrant(): ConsolationGrantStatus {
  const enabled = useNaviEnabled();
  const { address } = useAccount();
  const provider = useEthersProvider({ chainId: networkConfig.networkId });
  const { vault, loading: vaultLoading, refetch: refetchVault } = useNaviConsolationVault();
  const [totalGrantAmount, setTotalGrantAmount] = useState<bigint | null>(null);
  const [claimableNowAmount, setClaimableNowAmount] = useState<bigint | null>(null);
  const [amountsLoading, setAmountsLoading] = useState(false);

  const { vmId, userSpecificVirtualMarket } = useAppSelector((state) => ({
    // Use decimal intId — subgraph NAVI entities and on-chain calls expect uint256 vmId, not the hex entity id.
    vmId: state.betPageReducer.virtualMarket?.intId,
    userSpecificVirtualMarket: state.betPageReducer.userSpecificVirtualMarket as VirtualMarketI | null,
  }), shallowEqual);

  const tokenIds = useMemo(
    () => (userSpecificVirtualMarket ? extractLosingTokenIds(userSpecificVirtualMarket) : []),
    [userSpecificVirtualMarket]
  );

  const eligible = enabled && isConsolationEligibleVm(userSpecificVirtualMarket);
  const grantIds = useMemo(
    () => (vmId ? tokenIds.map((tokenId) => buildGrantId(vmId, tokenId)) : []),
    [tokenIds, vmId]
  );

  const queryEnabled = enabled && !!vmId && tokenIds.length > 0;

  const {
    data: allocationData,
    loading: allocationLoading,
    refetch: refetchAllocation,
  } = useQuery<NaviMarketWeekAllocationsByVmData>(NAVI_MARKET_WEEK_ALLOCATIONS_BY_VM, {
    client: mainClient,
    variables: { vmId },
    fetchPolicy: "cache-and-network",
    skip: !queryEnabled,
  });

  const {
    data: grantsData,
    loading: grantsLoading,
    refetch: refetchGrants,
  } = useQuery<NaviConsolationGrantsByIdsData>(NAVI_CONSOLATION_GRANTS_BY_IDS, {
    client: mainClient,
    variables: { ids: grantIds },
    fetchPolicy: "cache-and-network",
    skip: !queryEnabled || grantIds.length === 0,
  });

  const allocation = allocationData?.naviMarketWeekAllocations[0] ?? null;
  const grants = grantsData?.naviConsolationGrants ?? [];
  const claimsEnabled = vault?.claimsEnabled ?? false;

  const pendingWeekSettlement =
    eligible && (!allocation || !isPositiveAmount(allocation.marketPool));

  const allGrantsOpened =
    tokenIds.length > 0 &&
    tokenIds.every((tokenId) => grants.some((grant) => grant.tokenId === tokenId));

  const fullyClaimed =
    grants.length > 0 &&
    tokenIds.every((tokenId) => {
      const grant = grants.find((entry) => entry.tokenId === tokenId);
      return grant ? isFullyClaimedGrant(grant) : false;
    });

  const vestingProgress = useMemo(() => {
    if (grants.length === 0) return 0;

    let claimedSum = new BigDecimal(0);
    let totalSum = new BigDecimal(0);

    for (const grant of grants) {
      claimedSum = claimedSum.plus(grant.claimed);
      totalSum = totalSum.plus(grant.total);
    }

    if (totalSum.lte(0)) return 0;
    return claimedSum.div(totalSum).times(100).toNumber();
  }, [grants]);

  const loading = vaultLoading || allocationLoading || grantsLoading;

  useEffect(() => {
    if (!queryEnabled || !vmId || !address || pendingWeekSettlement) {
      setTotalGrantAmount(null);
      setClaimableNowAmount(null);
      setAmountsLoading(false);
      return;
    }

    let cancelled = false;
    setAmountsLoading(true);

    void (async () => {
      try {
        const caller = provider;
        let total = 0n;
        let claimable = 0n;

        for (const tokenId of tokenIds) {
          const grant = grants.find((entry) => entry.tokenId === tokenId);
          if (grant) {
            const grantTotal = naviDecimalToWei(grant.total);
            total += grantTotal;
            const preview = await previewClaimConsolationForHolder(vmId, tokenId, address, caller);
            claimable += BigInt(preview.toString());
            continue;
          }

          const preview = await previewOpenConsolation(vmId, tokenId, address, caller);
          total += BigInt(preview.toString());
        }

        if (!cancelled) {
          setTotalGrantAmount(total);
          setClaimableNowAmount(claimable);
        }
      } catch {
        if (!cancelled) {
          setTotalGrantAmount(null);
          setClaimableNowAmount(null);
        }
      } finally {
        if (!cancelled) {
          setAmountsLoading(false);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [address, grants, pendingWeekSettlement, provider, queryEnabled, tokenIds, vmId]);

  const refetch = async () => {
    await Promise.all([
      refetchVault(),
      queryEnabled ? refetchAllocation() : Promise.resolve(),
      queryEnabled && grantIds.length > 0 ? refetchGrants() : Promise.resolve(),
    ]);
  };

  const previewClaimableAmount = async (signer: Signer): Promise<bigint> => {
    if (!vmId) return 0n;

    let total = 0n;
    for (const tokenId of tokenIds) {
      const grant = grants.find((entry) => entry.tokenId === tokenId);
      if (!grant || isFullyClaimedGrant(grant)) continue;

      const preview = await previewClaimConsolation(vmId, tokenId, signer);
      total += BigInt(preview.toString());
    }

    return total;
  };

  return {
    enabled,
    loading,
    eligible,
    claimsEnabled,
    vmId,
    tokenIds,
    allocation,
    pendingWeekSettlement,
    grants,
    allGrantsOpened,
    fullyClaimed,
    vestingProgress,
    totalGrantAmount,
    claimableNowAmount,
    amountsLoading,
    refetch,
    previewClaimableAmount,
  };
}
