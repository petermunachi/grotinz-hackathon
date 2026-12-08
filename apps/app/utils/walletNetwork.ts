import { isNativePaymentToken } from "./nativeAsset";

export function matchesPendingTxForAccount(
  tx: { chainId: number; account: string },
  chainId: number | undefined,
  address: string | undefined
): boolean {
  return chainId === tx.chainId && address === tx.account;
}

export function shouldShowReconnectToast(args: {
  address: string | undefined;
  isRightNetwork: boolean;
  isError: boolean;
}): boolean {
  return Boolean(args.address) && !args.isRightNetwork && args.isError;
}

export function nativeGasLabel(): string {
  return "USDC";
}

export function paymentTokenLabel(symbol?: string, tokenAddress?: string): string {
  if (isNativePaymentToken(tokenAddress)) {
    return "USDC";
  }
  if (!symbol || symbol.toUpperCase() === "USDC") {
    return "USDC (Dummy)";
  }
  return symbol;
}

/** Unit text on bet/create screens. Native payment is USDC; ERC-20 keeps its symbol. */
export function paymentSymbolText(symbol?: string, tokenAddress?: string): string {
  if (isNativePaymentToken(tokenAddress)) return "USDC";
  return symbol ?? "";
}