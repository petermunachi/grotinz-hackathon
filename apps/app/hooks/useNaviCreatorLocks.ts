import { useMemo } from "react";
import { useQuery } from "@apollo/client";
import mainClient from "config/apolloConfig";
import { NAVI_CREATOR_LOCKS_BY_CREATOR } from "graphql/queries";

import { useNaviEnabled } from "./useNaviEnabled";

export interface NaviCreatorLockListItem {
  vmId: string;
  amount: string;
  released: boolean;
  marketsCreatedCount: string;
  createdAt: string;
  releasedAt?: string | null;
}

interface CreatorLocksByCreatorData {
  naviCreatorLocks: NaviCreatorLockListItem[];
}

export function useNaviCreatorLocks(creatorAddress: string | undefined) {
  const enabled = useNaviEnabled();
  const skip = !enabled || !creatorAddress;

  const { data, loading, refetch } = useQuery<CreatorLocksByCreatorData>(
    NAVI_CREATOR_LOCKS_BY_CREATOR,
    {
      client: mainClient,
      skip,
      variables: { creator: creatorAddress?.toLowerCase() ?? "" },
      fetchPolicy: "cache-and-network",
    }
  );

  const locks = data?.naviCreatorLocks ?? [];

  const summary = useMemo(() => {
    let activeLocks = 0;
    let releasedLocks = 0;
    let totalLockedNavi = 0;

    for (const lock of locks) {
      if (lock.released) {
        releasedLocks += 1;
      } else {
        activeLocks += 1;
      }
      const parsed = parseFloat(lock.amount);
      if (Number.isFinite(parsed)) {
        totalLockedNavi += parsed;
      }
    }

    return {
      totalLocks: locks.length,
      activeLocks,
      releasedLocks,
      totalLockedNavi,
    };
  }, [locks]);

  return {
    enabled,
    loading: !skip && loading,
    locks,
    summary,
    refetch,
  };
}
