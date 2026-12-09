export type CheckerConfig = {
  port: number;
  checkerPrivateKey: string | undefined;
  arcRpcUrl: string;
  platformContractAddress: string | undefined;
  chainId: number;
  graphqlQueriesUrl: string | undefined;
  resolverAgentUrl: string | undefined;
  agentBadge: string;
  /** Checker address. Env name is RESOLVER_ETH_ADDRESS so badge checks match the registry field. */
  resolverEthAddress: string;
  agentRegistryBaseUrl: string;
  concordiumNetwork: "testnet" | "mainnet";
  geminiApiKey: string;
  geminiModel: string;
  corsOrigin: string;
};

function readInt(env: NodeJS.ProcessEnv, name: string, fallback: number): number {
  const raw = env[name];
  if (raw === undefined || raw === "") return fallback;
  const n = Number.parseInt(raw, 10);
  if (Number.isNaN(n)) throw new Error(`${name} must be an integer`);
  return n;
}

export function loadConfig(env: NodeJS.ProcessEnv = process.env): CheckerConfig {
  const network = (env.CONCORDIUM_NETWORK ?? "testnet") as "testnet" | "mainnet";
  return {
    port: readInt(env, "PORT", 8791),
    checkerPrivateKey: env.CHECKER_PRIVATE_KEY,
    arcRpcUrl: env.ARC_RPC_URL ?? "https://rpc.testnet.arc.io",
    platformContractAddress: env.PLATFORM_CONTRACT_ADDRESS,
    chainId: readInt(env, "CHAIN_ID", 5042002),
    graphqlQueriesUrl: env.GRAPHQL_QUERIES_URL,
    resolverAgentUrl: env.RESOLVER_AGENT_URL,
    agentBadge: env.AGENT_BADGE ?? "",
    resolverEthAddress: env.RESOLVER_ETH_ADDRESS ?? "",
    agentRegistryBaseUrl:
      env.AGENT_REGISTRY_BASE_URL ?? "https://agent-registry-mcp.concordium.com",
    concordiumNetwork: network,
    geminiApiKey: env.GEMINI_API_KEY ?? "",
    geminiModel: env.GEMINI_MODEL || "gemini-3.1-flash-lite",
    corsOrigin: env.CORS_ORIGIN ?? "http://localhost:3000",
  };
}
