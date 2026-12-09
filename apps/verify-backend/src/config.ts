function readInt(name: string, defaultValue: number): number {
  const raw = process.env[name];
  if (raw === undefined || raw === "") {
    return defaultValue;
  }
  const parsed = Number.parseInt(raw, 10);
  if (Number.isNaN(parsed)) {
    throw new Error(`Invalid integer for ${name}: ${raw}`);
  }
  return parsed;
}

function readCsv(name: string, defaultValue: string[]): string[] {
  const raw = process.env[name];
  if (raw === undefined || raw === "") {
    return defaultValue;
  }
  return raw
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

export type AppConfig = {
  port: number;
  verifierServiceUrl: string;
  /** Monitoring `/health` (CVS default :8001). */
  verifierHealthUrl: string | undefined;
  eligibilitySignerPrivateKey: string | undefined;
  eligibilityChainId: number;
  eligibilityVerifyingContract: string | undefined;
  eligibilityPolicyId: string;
  eligibilityPassTtlSeconds: number;
  requiredAge: number;
  blockedCountries: string[];
  concordiumNetwork: "testnet" | "mainnet";
  concordiumGrpcEndpoint: string;
  corsOrigin: string;
  siweDomain: string | undefined;
  siweUri: string | undefined;
};

export function loadConfig(env: NodeJS.ProcessEnv = process.env): AppConfig {
  const concordiumNetwork = env.CONCORDIUM_NETWORK === "mainnet" ? "mainnet" : "testnet";

  return {
    port: readInt("PORT", 8787),
    verifierServiceUrl: env.VERIFIER_SERVICE_URL ?? "http://127.0.0.1:8000",
    verifierHealthUrl: env.VERIFIER_HEALTH_URL,
    eligibilitySignerPrivateKey: env.ELIGIBILITY_SIGNER_PRIVATE_KEY,
    eligibilityChainId: readInt("ELIGIBILITY_CHAIN_ID", 5042002),
    eligibilityVerifyingContract: env.ELIGIBILITY_VERIFYING_CONTRACT,
    eligibilityPolicyId:
      env.ELIGIBILITY_POLICY_ID ?? "grotinz-age18-denylist-v1",
    eligibilityPassTtlSeconds: readInt("ELIGIBILITY_PASS_TTL_SECONDS", 900),
    requiredAge: readInt("REQUIRED_AGE", 18),
    blockedCountries: readCsv("BLOCKED_COUNTRIES", []),
    concordiumNetwork,
    concordiumGrpcEndpoint:
      env.CONCORDIUM_GRPC_ENDPOINT ?? "grpc.testnet.concordium.com:20000",
    corsOrigin: env.CORS_ORIGIN ?? "http://localhost:3000",
    siweDomain: env.SIWE_DOMAIN,
    siweUri: env.SIWE_URI,
  };
}