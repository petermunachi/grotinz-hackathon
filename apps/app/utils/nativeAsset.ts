export const NATIVE_TOKEN = "0xEeeeeEeeeEeEeeEeEeEeeEEEeeeeEeeeeeeeEEeE" as const;

export function isNativePaymentToken(address?: string): boolean {
  return !!address && address.toLowerCase() === NATIVE_TOKEN.toLowerCase();
}

/** Exact `msg.value` for a native pull. Omit on ERC-20 and on a zero native amount. */
export function nativeMsgValue(
  token: string | undefined,
  amount?: { toString(): string } | bigint
): bigint | undefined {
  if (!isNativePaymentToken(token) || amount === undefined) return undefined;
  const value = typeof amount === "bigint" ? amount : BigInt(amount.toString());
  if (value <= 0n) return undefined;
  return value;
}
