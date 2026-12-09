/** Isolates Concordium ID WalletConnect from wagmi/ethereum WC keychain. */
export const CONCORDIUM_WC_STORAGE_PREFIX = "grotinz-ccd";

/**
 * Drop Concordium-scoped WalletConnect keychain keys so a new pairing does not
 * collide with a zombie SignClient / stale proposal from a previous attempt.
 */
export async function clearConcordiumWalletConnectStorage(): Promise<void> {
  if (typeof window === "undefined") {
    return;
  }

  const prefix = CONCORDIUM_WC_STORAGE_PREFIX;
  try {
    const keys: string[] = [];
    for (let i = 0; i < window.localStorage.length; i += 1) {
      const key = window.localStorage.key(i);
      if (key) keys.push(key);
    }
    for (const key of keys) {
      if (
        key.includes(prefix) ||
        key.startsWith("sdkWalletConnect") ||
        key.includes("concordium") ||
        key.includes("SDK_PROJECT_ID") ||
        key.includes("SDK_NETWORK") ||
        key.includes("CONNECTION_MODE") ||
        key.includes("WALLET_CONNECT_URI") ||
        key.includes("CONNECTED_WALLET")
      ) {
        window.localStorage.removeItem(key);
      }
    }
  } catch {
    // ignore
  }

  // KeyValue storage for WalletConnect lives in IndexedDB with prefixed keys.
  // Prefer localStorage cleanup above; avoid deleting the shared WC database
  // (it may still hold ethereum WalletConnect sessions from wagmi).
}
