import { useMemo } from "react";
import { useQuery } from "@apollo/client";
import mainClient from "config/apolloConfig";
import { NAVI_BUYBACK_HISTORY, NAVI_EMISSION_WEEKS } from "graphql/queries";
import { NaviEmissionWeekRow } from "hooks/useNaviOpsDashboard";

import { useNaviEnabled } from "./useNaviEnabled";

const POLL_INTERVAL_MS = 30_000;
const HISTORY_FIRST = 100;

interface EmissionWeeksData {
  naviEmissionWeeks: NaviEmissionWeekRow[];
}

interface BuybackExecutionRow {
  id: string;
  usdcIn: string;
  naviOut: string;
  naviBurned: string;
  timestamp: string;
}

interface BuybackSkipRow {
  id: string;
  reasonCode: number;
  timestamp: string;
}

interface BuybackHistoryData {
  naviBuybackExecutions: BuybackExecutionRow[];
  naviBuybackSkips: BuybackSkipRow[];
}

function sumBigDecimal(values: string[]): number {
  return values.reduce((sum, value) => {
    const parsed = parseFloat(value);
    return sum + (Number.isFinite(parsed) ? parsed : 0);
  }, 0);
}

export function useNaviGlobalStats() {
  const enabled = useNaviEnabled();

  const queryOptions = {
    client: mainClient,
    skip: !enabled,
    fetchPolicy: "cache-and-network" as const,
    pollInterval: POLL_INTERVAL_MS,
  };

  const {
    data: emissionData,
    loading: emissionLoading,
    refetch: refetchEmission,
  } = useQuery<EmissionWeeksData>(NAVI_EMISSION_WEEKS, {
    ...queryOptions,
    variables: { first: HISTORY_FIRST },
  });

  const {
    data: buybackData,
    loading: buybackLoading,
    refetch: refetchBuyback,
  } = useQuery<BuybackHistoryData>(NAVI_BUYBACK_HISTORY, {
    ...queryOptions,
    variables: { first: HISTORY_FIRST },
  });

  const emissionWeeks = emissionData?.naviEmissionWeeks ?? [];
  const buybackExecutions = buybackData?.naviBuybackExecutions ?? [];
  const buybackSkips = buybackData?.naviBuybackSkips ?? [];

  const aggregates = useMemo(() => {
    const totalNaviBurned = sumBigDecimal(buybackExecutions.map((execution) => execution.naviBurned));
    const totalUsdcSpent = sumBigDecimal(buybackExecutions.map((execution) => execution.usdcIn));

    return {
      totalNaviBurned,
      totalUsdcSpent,
      emissionWeekCount: emissionWeeks.length,
      buybackExecutionCount: buybackExecutions.length,
      buybackSkipCount: buybackSkips.length,
    };
  }, [buybackExecutions, buybackSkips.length, emissionWeeks.length]);

  const refetch = async () => {
    await Promise.all([refetchEmission(), refetchBuyback()]);
  };

  return {
    enabled,
    loading: enabled && (emissionLoading || buybackLoading),
    emissionWeeks,
    buybackExecutions,
    buybackSkips,
    aggregates,
    refetch,
  };
}
