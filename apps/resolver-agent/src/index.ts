import dotenv from "dotenv";
dotenv.config({ override: true });
import type { Hex, Address } from "viem";
import { createApp } from "./app";
import { loadConfig } from "./config";
import { createConcordiumAnchor } from "./services/concordiumAnchor";
import { createSetResultClient } from "./services/ethereumResolve";
import { createChallengeEvidenceStore } from "./services/challengeEvidenceStore";
import { createReceiptStore } from "./services/receiptStore";

const config = loadConfig();
const receiptStore = createReceiptStore();
const challengeEvidenceStore = createChallengeEvidenceStore();

const anchorEvidence = config.concordiumWalletExportPath
  ? createConcordiumAnchor({
      grpcEndpoint: config.concordiumGrpcEndpoint,
      walletExportPath: config.concordiumWalletExportPath,
      explorerTxBase: config.ccdExplorerTxBase,
    })
  : undefined;

if (!anchorEvidence) {
  console.warn(
    "[resolver-agent] Missing CONCORDIUM_WALLET_EXPORT_PATH — /v1/challenge-evidence disabled",
  );
}

if (
  !config.resolverPrivateKey ||
  !config.platformContractAddress ||
  !config.graphqlQueriesUrl ||
  !anchorEvidence
) {
  console.warn(
    "[resolver-agent] Missing RESOLVER_PRIVATE_KEY, PLATFORM_CONTRACT_ADDRESS, GRAPHQL_QUERIES_URL, or CONCORDIUM_WALLET_EXPORT_PATH — /v1/resolve disabled",
  );
}

const resolveReady =
  !!config.resolverPrivateKey &&
  !!config.platformContractAddress &&
  !!config.graphqlQueriesUrl &&
  !!anchorEvidence;

const app = createApp({
  corsOrigin: config.corsOrigin,
  receiptStore,
  challengeEvidenceDeps: anchorEvidence
    ? { anchorEvidence, challengeEvidenceStore }
    : undefined,
  resolveDeps: resolveReady
    ? {
        graphqlUrl: config.graphqlQueriesUrl!,
        agentBadge: config.agentBadge,
        resolverEthAddress: config.resolverEthAddress,
        registryBaseUrl: config.agentRegistryBaseUrl,
        concordiumNetwork: config.concordiumNetwork,
        geminiApiKey: config.geminiApiKey,
        geminiModel: config.geminiModel,
        anchorEvidence,
        setResult: createSetResultClient({
          privateKey: config.resolverPrivateKey as Hex,
          rpcUrl: config.arcRpcUrl,
          chainId: config.chainId,
          platformContract: config.platformContractAddress as Address,
        }),
        receiptStore,
      }
    : undefined,
});

app.listen(config.port, () => {
  console.log(`@grotinz/resolver-agent listening on port ${config.port}`);
});
