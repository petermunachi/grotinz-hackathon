import { useMemo } from "react";
import { useQuery } from "@apollo/client";
import mainClient from "config/apolloConfig";
import {
  NAVI_CREATOR_LOCK_BY_VM,
  NAVI_FEE_SETTLEMENTS_BY_VM,
} from "graphql/queries";

import { useNaviEnabled } from "./useNaviEnabled";

export interface NaviCreatorLockRecord {
  vmId: string;
  creator: string;
  amount: string;
  released: boolean;
  createdAt: string;
  releasedAt?: string | null;
}

export interface NaviFeeSettlementRecord {
  grossAmount: string;
  referralAmount: string;
  opsAmount: string;
  buybackAmount: string;
  paymentToken: string;
  timestamp: string;
}

interface CreatorLockByVmData {
  naviCreatorLock: NaviCreatorLockRecord | null;
}

interface FeeSettlementsByVmData {
  naviFeeSettlements: NaviFeeSettlementRecord[];
}

export function useNaviMarketStats(vmId: string | undefined) {
  const enabled = useNaviEnabled();
  const skip = !enabled || !vmId;

  const queryOptions = {
    client: mainClient,
    skip,
    fetchPolicy: "cache-and-network" as const,
  };

  const {
    data: lockData,
    loading: lockLoading,
    refetch: refetchLock,
  } = useQuery<CreatorLockByVmData>(NAVI_CREATOR_LOCK_BY_VM, {
    ...queryOptions,
    variables: { vmId: vmId ?? "" },
  });

  const {
    data: feeData,
    loading: feeLoading,
    refetch: refetchFees,
  } = useQuery<FeeSettlementsByVmData>(NAVI_FEE_SETTLEMENTS_BY_VM, {
    ...queryOptions,
    variables: { vmId: vmId ?? "0" },
  });

  const creatorLock = lockData?.naviCreatorLock ?? null;
  const feeSettlements = feeData?.naviFeeSettlements ?? [];

  const hasData = useMemo(() => {
    return !!creatorLock || feeSettlements.length > 0;
  }, [creatorLock, feeSettlements.length]);

  const refetch = async () => {
    await Promise.all([refetchLock(), refetchFees()]);
  };

  return {
    enabled,
    loading: !skip && (lockLoading || feeLoading),
    creatorLock,
    feeSettlements,
    hasData,
    refetch,
  };
}
