import { useCallback, useEffect, useMemo, useState } from "react";
import { useQuery } from "@apollo/client";
import mainClient from "config/apolloConfig";
import networkConfig from "config/networkConfig";
import { useEthersProvider } from "connectors/ethers";
import {
  NAVI_BUYBACK_HISTORY,
  NAVI_EMISSION_WEEKS,
  TEST_SUBGRAPH_QUERY,
} from "graphql/queries";
import {
  formatBuybackExecutionReason,
  formatBuybackSkipReason,
} from "utils/naviFormat";
import { useBlockNumber } from "wagmi";
import {
  AdvanceWeekEligibility,
  BuybackPreflight,
  getAdvanceWeekEligibility,
  getBuybackPreflight,
  getNaviProtocolConfig,
  NaviProtocolConfig,
} from "web3Api/naviContract";

import { useNaviEnabled } from "./useNaviEnabled";

export const SUBGRAPH_LAG_BLOCK_THRESHOLD = 50;

const POLL_INTERVAL_MS = 30_000;
/** Buffer after nextEligibleAt so the chain block timestamp can catch up. */
const ELIGIBILITY_REFRESH_BUFFER_MS = 1_000;

/** Poll on-chain eligibility more often on short test-week cadences. */
export function getEligibilityPollIntervalMs(weekDuration: number): number {
  if (weekDuration > 0 && weekDuration <= 600) return 5_000;
  if (weekDuration > 0 && weekDuration <= 3_600) return 15_000;
  return POLL_INTERVAL_MS;
}

export interface NaviEmissionWeekRow {
  week: string;
  consolationAmount: string;
  reserveAmount: string;
  timestamp: string;
  burnedAmount?: string;
}

export interface NaviBuybackExecutionRow {
  id: string;
  usdcIn: string;
  naviOut: string;
  naviBurned: string;
  timestamp: string;
}

export interface NaviBuybackSkipRow {
  id: string;
  reasonCode: number;
  timestamp: string;
}

export type BuybackHistoryEntry =
  | {
      kind: "execution";
      id: string;
      txHash: string;
      usdcIn: string;
      naviBurned: string;
      timestamp: string;
      reason: string;
    }
  | {
      kind: "skip";
      id: string;
      txHash: string;
      reasonCode: number;
      timestamp: string;
      reason: string;
    }
  | {
      kind: "failed";
      id: string;
      txHash: string;
      timestamp: string;
      reason: string;
    };

interface NaviEmissionWeekSettlementRow {
  week: string;
  burnedAmount: string;
  timestamp: string;
}

interface EmissionWeeksData {
  naviEmissionWeeks: Omit<NaviEmissionWeekRow, "burnedAmount">[];
  naviEmissionWeekSettlements: NaviEmissionWeekSettlementRow[];
}

interface BuybackHistoryData {
  naviBuybackExecutions: NaviBuybackExecutionRow[];
  naviBuybackSkips: NaviBuybackSkipRow[];
}

interface SubgraphMetaData {
  _meta: {
    hasIndexingErrors: boolean;
    block: {
      number: number;
      hash: string;
    };
  };
}

export function useNaviOpsDashboard() {
  const enabled = useNaviEnabled();
  const provider = useEthersProvider({ chainId: networkConfig.networkId });
  const { data: chainBlock } = useBlockNumber({ watch: true });

  const [advanceEligibility, setAdvanceEligibility] = useState<AdvanceWeekEligibility | null>(null);
  const [buybackPreflight, setBuybackPreflight] = useState<BuybackPreflight | null>(null);
  const [protocolConfig, setProtocolConfig] = useState<NaviProtocolConfig | null>(null);
  const [protocolConfigError, setProtocolConfigError] = useState<string | null>(null);
  const [eligibilityLoading, setEligibilityLoading] = useState(false);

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
  } = useQuery<EmissionWeeksData>(NAVI_EMISSION_WEEKS, queryOptions);

  const {
    data: buybackData,
    loading: buybackLoading,
    refetch: refetchBuyback,
  } = useQuery<BuybackHistoryData>(NAVI_BUYBACK_HISTORY, queryOptions);

  const {
    data: metaData,
    loading: metaLoading,
    refetch: refetchMeta,
  } = useQuery<SubgraphMetaData>(TEST_SUBGRAPH_QUERY, queryOptions);

  const refreshEligibility = useCallback(async () => {
    if (!enabled || !provider) {
      setAdvanceEligibility(null);
      setBuybackPreflight(null);
      setProtocolConfig(null);
      setProtocolConfigError(null);
      return;
    }

    setEligibilityLoading(true);
    setProtocolConfigError(null);
    try {
      const [advance, buyback, config] = await Promise.all([
        getAdvanceWeekEligibility(provider),
        getBuybackPreflight(provider),
        getNaviProtocolConfig(),
      ]);
      setAdvanceEligibility(advance);
      setBuybackPreflight(buyback);
      setProtocolConfig(config);
    } catch (err: unknown) {
      setAdvanceEligibility(null);
      setBuybackPreflight(null);
      setProtocolConfig(null);
      const message = err instanceof Error ? err.message : "Failed to load on-chain parameters";
      setProtocolConfigError(message);
    } finally {
      setEligibilityLoading(false);
    }
  }, [enabled, provider]);

  useEffect(() => {
    void refreshEligibility();
  }, [refreshEligibility]);

  const eligibilityPollMs = getEligibilityPollIntervalMs(advanceEligibility?.weekDuration ?? 0);

  // Re-read on-chain eligibility while the advance gate is still closed.
  useEffect(() => {
    if (!enabled || !provider) return;
    if (advanceEligibility?.canAdvance) return;

    const interval = setInterval(() => {
      void refreshEligibility();
    }, eligibilityPollMs);

    return () => clearInterval(interval);
  }, [enabled, provider, advanceEligibility?.canAdvance, eligibilityPollMs, refreshEligibility]);

  // Refresh exactly when the countdown reaches zero (fixes stale canAdvance).
  useEffect(() => {
    if (!enabled || !advanceEligibility) return;
    const { canAdvance, nextEligibleAt } = advanceEligibility;
    if (canAdvance || nextEligibleAt <= 0) return;

    const nowSec = Math.floor(Date.now() / 1000);
    const delayMs = Math.max(0, (nextEligibleAt - nowSec) * 1000) + ELIGIBILITY_REFRESH_BUFFER_MS;

    const timer = setTimeout(() => {
      void refreshEligibility();
    }, delayMs);

    return () => clearTimeout(timer);
  }, [enabled, advanceEligibility, refreshEligibility]);

  const refetch = useCallback(async () => {
    await Promise.all([
      refetchEmission(),
      refetchBuyback(),
      refetchMeta(),
      refreshEligibility(),
    ]);
  }, [refetchEmission, refetchBuyback, refetchMeta, refreshEligibility]);

  const subgraphBlock = metaData?._meta.block.number;
  const subgraphLag =
    chainBlock !== undefined && subgraphBlock !== undefined
      ? Number(chainBlock) - subgraphBlock
      : null;
  const isSubgraphLagging =
    subgraphLag !== null && subgraphLag > SUBGRAPH_LAG_BLOCK_THRESHOLD;

  const emissionWeeks = useMemo<NaviEmissionWeekRow[]>(() => {
    const weeks = emissionData?.naviEmissionWeeks ?? [];
    const settlementsByWeek = new Map(
      (emissionData?.naviEmissionWeekSettlements ?? []).map((settlement) => [
        settlement.week,
        settlement,
      ]),
    );

    return weeks.map((week) => ({
      ...week,
      burnedAmount: settlementsByWeek.get(week.week)?.burnedAmount ?? "0",
    }));
  }, [emissionData]);
  const latestWeek = emissionWeeks[0] ?? null;

  const buybackHistory = useMemo<BuybackHistoryEntry[]>(() => {
    const executions: BuybackHistoryEntry[] = (buybackData?.naviBuybackExecutions ?? []).map((row) => ({
      kind: "execution" as const,
      id: row.id,
      txHash: extractTxHashFromEntityId(row.id),
      usdcIn: row.usdcIn,
      naviBurned: row.naviBurned,
      timestamp: row.timestamp,
      reason: formatBuybackExecutionReason(row.usdcIn, row.naviBurned),
    }));
    const skips: BuybackHistoryEntry[] = (buybackData?.naviBuybackSkips ?? []).map((row) => ({
      kind: "skip" as const,
      id: row.id,
      txHash: extractTxHashFromEntityId(row.id),
      reasonCode: row.reasonCode,
      timestamp: row.timestamp,
      reason: formatBuybackSkipReason(row.reasonCode),
    }));
    return [...executions, ...skips].sort(
      (a, b) => Number(b.timestamp) - Number(a.timestamp)
    );
  }, [buybackData]);

  return {
    enabled,
    loading: emissionLoading || buybackLoading || metaLoading || eligibilityLoading,
    emissionWeeks,
    latestWeek,
    buybackHistory,
    advanceEligibility,
    buybackPreflight,
    protocolConfig,
    protocolConfigError,
    subgraphBlock,
    chainBlock: chainBlock !== undefined ? Number(chainBlock) : null,
    subgraphLag,
    isSubgraphLagging,
    refetch,
    refreshEligibility,
  };
}

export function extractTxHashFromEntityId(id: string): string {
  const match = id.match(/^0x[a-fA-F0-9]{64}/);
  return match?.[0] ?? id;
}
