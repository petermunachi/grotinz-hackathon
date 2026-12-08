/** Concordium WalletConnect chain IDs (genesis hash prefix), matching CVS / explorer. */
export const CONCORDIUM_WC_CHAIN_IDS = {
  mainnet: "ccd:9dd9ca4d19e9393877d2c44b70f89acb",
  testnet: "ccd:4221332d34e1694168c2a0c0b3fd0f27",
} as const;

/** Concordium ID often returns this placeholder when no on-chain account exists. */
const DUMMY_WC_ACCOUNT = "dummy-wallet-address";

/** Base58 Concordium account addresses are 50 characters. */
export function isConcordiumAccountAddress(value: string): boolean {
  return (
    value.length === 50 &&
    value !== DUMMY_WC_ACCOUNT &&
    !value.startsWith("dummy")
  );
}

/** Extract Concordium account address from WalletConnect account id (`ccd:…:address`). */
export function parseConcordiumAccountAddress(
  accounts: string[],
): string | undefined {
  const ccdAccount = accounts.find((a) => a.startsWith("ccd:"));
  if (!ccdAccount) {
    return undefined;
  }
  const parts = ccdAccount.split(":");
  const address = parts[parts.length - 1];
  if (!address || !isConcordiumAccountAddress(address)) {
    return undefined;
  }
  return address;
}

/**
 * Resolve the WC chainId for a request.
 * Prefer the chain from the live session account (CAIP-10), else network defaults.
 */
export function concordiumChainId(
  network: "testnet" | "mainnet",
  accounts?: string[],
): string {
  const fromSession = accounts
    ?.map(chainIdFromCaip10Account)
    .find((id): id is string => Boolean(id));
  if (fromSession) {
    return fromSession;
  }
  return CONCORDIUM_WC_CHAIN_IDS[network];
}

/** `ccd:<chainRef>:<address>` → `ccd:<chainRef>` */
export function chainIdFromCaip10Account(
  accountId: string,
): string | undefined {
  const parts = accountId.split(":");
  if (parts.length < 3 || parts[0] !== "ccd" || !parts[1]) {
    return undefined;
  }
  return `ccd:${parts[1]}`;
}
