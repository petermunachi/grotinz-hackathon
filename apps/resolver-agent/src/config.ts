export type ResolverConfig = {
  port: number;
  resolverPrivateKey: string | undefined;
  arcRpcUrl: string;
  platformContractAddress: string | undefined;
  chainId: number;
  graphqlQueriesUrl: string | undefined;
  concordiumNetwork: "testnet" | "mainnet";
  concordiumGrpcEndpoint: string;
  concordiumWalletExportPath: string | undefined;
  ccdExplorerTxBase: string;
  agentBadge: string;
  agentCardUri: string;
  resolverEthAddress: string;
  agentRegistryBaseUrl: string;
  geminiApiKey: string;
  geminiModel: string;
  corsOrigin: string;
};

function readInt(name: string, fallback: number): number {
  const raw = process.env[name];
  if (raw === undefined || raw === "") return fallback;
  const n = Number.parseInt(raw, 10);
  if (Number.isNaN(n)) throw new Error(`${name} must be an integer`);
  return n;
}

export function loadConfig(env: NodeJS.ProcessEnv = process.env): ResolverConfig {
  const network = (env.CONCORDIUM_NETWORK ?? "testnet") as "testnet" | "mainnet";
  return {
    port: readInt("PORT", 8790),
    resolverPrivateKey: env.RESOLVER_PRIVATE_KEY,
    arcRpcUrl: env.ARC_RPC_URL ?? "https://rpc.testnet.arc.io",
    platformContractAddress: env.PLATFORM_CONTRACT_ADDRESS,
    chainId: readInt("CHAIN_ID", 5042002),
    graphqlQueriesUrl: env.GRAPHQL_QUERIES_URL,
    concordiumNetwork: network,
    concordiumGrpcEndpoint:
      env.CONCORDIUM_GRPC_ENDPOINT ?? "grpc.testnet.concordium.com:20000",
    concordiumWalletExportPath: env.CONCORDIUM_WALLET_EXPORT_PATH,
    ccdExplorerTxBase:
      env.CCDEXPLORER_TX_BASE ??
      (network === "mainnet"
        ? "https://ccdexplorer.io/mainnet/transaction"
        : "https://ccdexplorer.io/testnet/transaction"),
    agentBadge: env.AGENT_BADGE ?? "",
    agentCardUri: env.AGENT_CARD_URI ?? "",
    resolverEthAddress: env.RESOLVER_ETH_ADDRESS ?? "",
    agentRegistryBaseUrl:
      env.AGENT_REGISTRY_BASE_URL ?? "https://agent-registry-mcp.concordium.com",
    geminiApiKey: env.GEMINI_API_KEY ?? "",
    geminiModel: env.GEMINI_MODEL || "gemini-3.1-flash-lite",
    corsOrigin: env.CORS_ORIGIN ?? "http://localhost:3000",
  };
}
