const networkConfig = {
  networkId: Number(process.env.NETWORK_ID!),
  subgraphEndpoint: process.env.GRAPHQL_QUERIES_URL!,
  platformContractAddress: process.env.PLATFORM_CONTRACT_ADDRESS!,
  platformReferralContractAddress: process.env.PLATFORM_REFERRAL_CONTRACT_ADDRESS!,
  magicApiKey: process.env.MAGIC_LINK_PUBLISHABLE_API_KEY!,
  polygonRpcUrl:
    process.env.NEXT_PUBLIC_POLYGON_RPC_URL || "https://polygon-bor-rpc.publicnode.com",
  arcRpcUrl: process.env.NEXT_PUBLIC_ARC_RPC_URL || "",
  naviEnabled: process.env.NEXT_PUBLIC_NAVI_ENABLED === "true",
  naviTokenAddress: process.env.NAVI_TOKEN_PROXY_ADDRESS,
  naviCreatorLockVaultAddress: process.env.NAVI_CREATOR_LOCK_VAULT_PROXY_ADDRESS,
  naviConsolationVaultAddress: process.env.NAVI_CONSOLATION_VAULT_PROXY_ADDRESS,
  naviEmissionControllerAddress: process.env.NAVI_EMISSION_CONTROLLER_PROXY_ADDRESS,
  naviBuybackAddress: process.env.NAVI_BUYBACK_PROXY_ADDRESS,
  naviFeeRouterAddress: process.env.NAVI_FEE_ROUTER_PROXY_ADDRESS,
};

export default networkConfig;
