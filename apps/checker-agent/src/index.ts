import dotenv from "dotenv";
dotenv.config({ override: true });
import type { Address, Hex } from "viem";
import { createApp } from "./app";
import { loadConfig } from "./config";
import { createSubmitChallengeVoteClient } from "./services/vote";

const config = loadConfig();

const reviewReady =
  !!config.checkerPrivateKey &&
  !!config.platformContractAddress &&
  !!config.graphqlQueriesUrl &&
  !!config.resolverAgentUrl;

if (!reviewReady) {
  console.warn(
    "[checker-agent] Missing CHECKER_PRIVATE_KEY, PLATFORM_CONTRACT_ADDRESS, GRAPHQL_QUERIES_URL, or RESOLVER_AGENT_URL — /v1/review disabled",
  );
}

const app = createApp({
  corsOrigin: config.corsOrigin,
  reviewDeps: reviewReady
    ? {
        graphqlUrl: config.graphqlQueriesUrl!,
        agentBadge: config.agentBadge,
        resolverEthAddress: config.resolverEthAddress,
        registryBaseUrl: config.agentRegistryBaseUrl,
        concordiumNetwork: config.concordiumNetwork,
        geminiApiKey: config.geminiApiKey,
        geminiModel: config.geminiModel,
        resolverAgentUrl: config.resolverAgentUrl!,
        submitVote: createSubmitChallengeVoteClient({
          privateKey: config.checkerPrivateKey as Hex,
          rpcUrl: config.arcRpcUrl,
          chainId: config.chainId,
          platformContract: config.platformContractAddress as Address,
        }),
      }
    : undefined,
});

app.listen(config.port, () => {
  console.log(`@grotinz/checker-agent listening on port ${config.port}`);
});
