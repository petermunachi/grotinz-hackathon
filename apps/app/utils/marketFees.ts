/** Mirrors MarketOutcomeOracle.SET_WINDOW_DURATION (5 hours). */
export const SET_WINDOW_DURATION_SECONDS = 5 * 60 * 60;

/** Fallback when on-chain max is not yet loaded (legacy UI cap). */
export const FALLBACK_MAX_HOST_FEE_PERCENT = 3;

export function getResultSetDeadline(tResolve: number): number {
  return tResolve + SET_WINDOW_DURATION_SECONDS;
}

export function e18ToPercent(value: bigint): number {
  return Number(value) / 1e16;
}

export function validateHostFeePercent(
  rake: number,
  maxPercent: number,
): { valid: boolean; error?: string } {
  if (!Number.isFinite(rake) || rake < 0) {
    return { valid: false, error: "Host percentage cannot be negative." };
  }
  if (rake > maxPercent) {
    return {
      valid: false,
      error: `Host percentage must be between 0 and ${maxPercent}.`,
    };
  }
  return { valid: true };
}

/**
 * Net creator share of total market fees after protocol cut.
 * Example: 2% host fee, 70% protocol fee → creator keeps 0.6% of pool (2% × 30%).
 */
export function computeCreatorNetFeePercent(
  hostFeePercent: number,
  protocolFeePercent: number,
): number {
  if (!Number.isFinite(hostFeePercent) || !Number.isFinite(protocolFeePercent)) {
    return 0;
  }
  const creatorShareOfFees = 1 - protocolFeePercent / 100;
  return hostFeePercent * creatorShareOfFees;
}

export function formatFeePercent(value: number, decimals = 2): string {
  return `${value.toFixed(decimals)}%`;
}
