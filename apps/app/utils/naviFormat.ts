import { formatUnits } from "viem";

const NAVI_DECIMALS = 18;

export const BUYBACK_SKIP_LABELS: Record<number, string> = {
  1: "Not enough USDC",
  2: "Buyback paused",
  3: "Swap not set up",
  4: "Low pool liquidity",
  5: "Price moved too much",
  6: "Slippage too high",
};

/** Plain-English reason shown in the buyback history table. */
export const BUYBACK_SKIP_DESCRIPTIONS: Record<number, string> = {
  1: "The buyback contract does not have enough USDC yet.",
  2: "Buybacks are turned off right now.",
  3: "No swap route is configured on the buyback contract.",
  4: "The Uniswap pool does not have enough liquidity.",
  5: "The live price is too far from the recent average price.",
  6: "The swap would have returned too little NAVIT, so nothing was burned.",
};

export function getBuybackSkipLabel(reasonCode: number): string {
  return BUYBACK_SKIP_LABELS[reasonCode] ?? `Unknown issue (code ${reasonCode})`;
}

export function getBuybackSkipDescription(reasonCode: number): string {
  return (
    BUYBACK_SKIP_DESCRIPTIONS[reasonCode] ??
    `The buyback was skipped for an unknown reason (code ${reasonCode}).`
  );
}

export function formatBuybackSkipReason(reasonCode: number): string {
  return getBuybackSkipDescription(reasonCode);
}

export function formatBuybackExecutionReason(usdcIn: string, naviBurned: string): string {
  const usdcLabel = formatNaviDecimalAmount(usdcIn);
  const navitLabel = formatNaviDecimalAmount(naviBurned);
  return `Used ${usdcLabel} USDC to buy and burn ${navitLabel} NAVIT.`;
}

export function formatBuybackFailedReason(): string {
  return "The transaction failed. No USDC was spent and no NAVIT was burned.";
}

export function formatBuybackUnknownReason(): string {
  return "The transaction went through, but we could not read the buyback result.";
}

function trimFractionZeros(formatted: string): string {
  if (!formatted.includes(".")) return formatted;
  return formatted.replace(/\.?0+$/, "");
}

export function formatNaviAmount(amount: bigint): string {
  return trimFractionZeros(formatUnits(amount, NAVI_DECIMALS));
}

/** Human-readable NAVIT for dashboards (grouped thousands, limited decimals). */
export function formatNaviDisplayAmount(value: bigint | string): string {
  const human =
    typeof value === "bigint" ? formatNaviAmount(value) : formatNaviDecimalAmount(String(value));
  const num = Number.parseFloat(human);
  if (!Number.isFinite(num)) {
    return human;
  }
  return new Intl.NumberFormat(undefined, {
    maximumFractionDigits: num >= 1_000 ? 2 : 4,
  }).format(num);
}

export function formatEmissionSplitPercent(
  consolationAmount: bigint,
  reserveAmount: bigint,
): { consolationPct: string; reservePct: string } {
  const total = consolationAmount + reserveAmount;
  if (total === 0n) {
    return { consolationPct: "—", reservePct: "—" };
  }
  const consolationPct = Number((consolationAmount * 10_000n) / total) / 100;
  const reservePct = Number((reserveAmount * 10_000n) / total) / 100;
  return {
    consolationPct: `${consolationPct.toFixed(1)}%`,
    reservePct: `${reservePct.toFixed(1)}%`,
  };
}

/** Split percentages from subgraph human-decimal NAVIT fields. */
export function formatEmissionSplitPercentFromDecimal(
  consolationAmount: string,
  reserveAmount: string,
): { consolationPct: string; reservePct: string } {
  const consolation = Number.parseFloat(formatNaviDecimalAmount(consolationAmount));
  const reserve = Number.parseFloat(formatNaviDecimalAmount(reserveAmount));
  const total = consolation + reserve;
  if (!Number.isFinite(total) || total <= 0) {
    return { consolationPct: "—", reservePct: "—" };
  }
  return {
    consolationPct: `${((consolation / total) * 100).toFixed(1)}%`,
    reservePct: `${((reserve / total) * 100).toFixed(1)}%`,
  };
}

export function sumNaviDecimalAmounts(a: string, b: string): string {
  const total =
    Number.parseFloat(formatNaviDecimalAmount(a)) + Number.parseFloat(formatNaviDecimalAmount(b));
  return Number.isFinite(total) ? String(total) : "0";
}

export function subtractNaviDecimalAmounts(a: string, b: string): string {
  const result =
    Number.parseFloat(formatNaviDecimalAmount(a)) - Number.parseFloat(formatNaviDecimalAmount(b));
  return Number.isFinite(result) ? String(result) : "0";
}

/** Subgraph BigDecimal NAVIT fields are already in token units (not wei). */
export function formatNaviDecimalAmount(value: string): string {
  const trimmed = value.trim();
  if (!trimmed || trimmed === "0") return "0";
  return trimFractionZeros(trimmed);
}

export function formatTokenAmount(value: string, decimals: number): string {
  const raw = BigInt(value.split(".")[0] || "0");
  return trimFractionZeros(formatUnits(raw, decimals));
}

export function formatUsdcAmount(value: string, decimals = 6): string {
  return formatTokenAmount(value, decimals);
}

export function formatNaviTimestamp(timestamp: string): string {
  const ts = parseInt(timestamp, 10) * 1000;
  return new Date(ts).toLocaleString(undefined, {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    timeZoneName: "short",
    hour12: false,
  });
}

function e18RateToPercent(value: bigint | string): number {
  const raw = typeof value === "bigint" ? value : BigInt(value.split(".")[0] || "0");
  return Number(raw) / 1e16;
}

/** Fixed-point rate scaled by 1e18 (e.g. 0.70 → 70%). */
export function formatE18Rate(value: bigint | string): string {
  return `${e18RateToPercent(value).toFixed(2)}%`;
}

export type ReferralFeeBreakdown = {
  bettorOfProtocolFee: string;
  creatorOfProtocolFee: string;
  totalOfProtocolFee: string;
  bettorShareOfReferralPool: string;
  creatorShareOfReferralPool: string;
};

/** Referral rates are stored on-chain as direct shares of protocol fee. */
export function formatReferralFeeBreakdown(
  bettorReferralFeePercentE18: bigint | string,
  creatorReferralFeePercentE18: bigint | string,
): ReferralFeeBreakdown {
  const bettor = e18RateToPercent(bettorReferralFeePercentE18);
  const creator = e18RateToPercent(creatorReferralFeePercentE18);
  const total = bettor + creator;
  const bettorShare = total > 0 ? (bettor / total) * 100 : 0;
  const creatorShare = total > 0 ? (creator / total) * 100 : 0;

  return {
    bettorOfProtocolFee: `${bettor.toFixed(2)}%`,
    creatorOfProtocolFee: `${creator.toFixed(2)}%`,
    totalOfProtocolFee: `${total.toFixed(2)}%`,
    bettorShareOfReferralPool: `${bettorShare.toFixed(1)}%`,
    creatorShareOfReferralPool: `${creatorShare.toFixed(1)}%`,
  };
}

export function formatBps(bps: number): string {
  return `${(bps / 100).toFixed(2)}%`;
}

export function formatDurationSeconds(seconds: number): string {
  if (seconds <= 0) return "0s";
  if (seconds < 60) return `${seconds}s`;
  if (seconds < 3600) {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return s > 0 ? `${m}m ${s}s` : `${m}m`;
  }
  if (seconds < 86_400) {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    return m > 0 ? `${h}h ${m}m` : `${h}h`;
  }
  const d = Math.floor(seconds / 86_400);
  const h = Math.floor((seconds % 86_400) / 3600);
  return h > 0 ? `${d}d ${h}h` : `${d}d`;
}
