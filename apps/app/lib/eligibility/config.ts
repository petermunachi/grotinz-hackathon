export function getVerifyBackendUrl(): string {
  return (
    process.env.NEXT_PUBLIC_VERIFY_BACKEND_URL ?? "http://localhost:8787"
  ).replace(/\/$/, "");
}

export function getConcordiumNetwork(): "testnet" | "mainnet" {
  return process.env.NEXT_PUBLIC_CONCORDIUM_NETWORK === "mainnet"
    ? "mainnet"
    : "testnet";
}

export function getWalletConnectProjectId(): string | undefined {
  const id = process.env.NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID;
  return id && id.length > 0 ? id : undefined;
}

export function getAppUrl(): string {
  return (
    process.env.NEXT_PUBLIC_APP_URL ??
    process.env.NEXT_PUBLIC_SITE_URL ??
    "http://localhost:3000"
  ).replace(/\/$/, "");
}

export function getSiweDomain(): string {
  try {
    return new URL(getAppUrl()).hostname;
  } catch {
    return "localhost";
  }
}