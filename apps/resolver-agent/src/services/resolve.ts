import { assertBadgeActive, BadgeCheckError } from "./badgeCheck";
import type { AnchorEvidenceFn } from "./concordiumAnchor";
import { fingerprintEvidence, sha256Hex, truncateRationale } from "./evidence";
import type { SetResultFn } from "./ethereumResolve";
import { fetchSourceBody, SourceFetchError } from "./fetchSource";
import { judgeOutcomeWithGemini } from "./geminiJudge";
import { fetchMarket } from "./markets";
import type { ReceiptStore, ResolveReceipt } from "./receiptStore";

export class ResolveWriteError extends Error {
  constructor(message: string, options?: { cause?: unknown }) {
    super(message, options);
    this.name = "ResolveWriteError";
  }
}

export type ResolveDeps = {
  graphqlUrl: string;
  agentBadge: string;
  resolverEthAddress: string;
  registryBaseUrl: string;
  concordiumNetwork: "testnet" | "mainnet";
  geminiApiKey: string;
  geminiModel: string;
  fetchMarketFn?: typeof fetchMarket;
  fetchSourceFn?: typeof fetchSourceBody;
  judgeFn?: typeof judgeOutcomeWithGemini;
  assertBadgeFn?: typeof assertBadgeActive;
  anchorEvidence: AnchorEvidenceFn;
  setResult: SetResultFn;
  receiptStore: ReceiptStore;
};

export async function resolveMarket(
  vmId: string,
  deps: ResolveDeps,
): Promise<ResolveReceipt> {
  if (!deps.resolverEthAddress.trim()) {
    throw new BadgeCheckError("RESOLVER_ETH_ADDRESS is not configured");
  }

  const fetchMarketFn = deps.fetchMarketFn ?? fetchMarket;
  const fetchSourceFn = deps.fetchSourceFn ?? fetchSourceBody;
  const judgeFn = deps.judgeFn ?? judgeOutcomeWithGemini;
  const assertBadgeFn = deps.assertBadgeFn ?? assertBadgeActive;

  const badge = await assertBadgeFn({
    badge: deps.agentBadge,
    resolverEthAddress: deps.resolverEthAddress,
    registryBaseUrl: deps.registryBaseUrl,
    network: deps.concordiumNetwork,
  });

  const market = await fetchMarketFn(deps.graphqlUrl, vmId);
  if (!market.resultSources.length) {
    throw new SourceFetchError("Market has no resultSources");
  }

  const source = market.resultSources[0];
  const fetched = await fetchSourceFn(source.url);
  const judgment = await judgeFn({
    apiKey: deps.geminiApiKey,
    model: deps.geminiModel,
    marketTitle: market.title,
    outcomes: market.outcomes,
    sourceText: fetched.truncatedForLlm,
  });

  const rationale = truncateRationale(judgment.rationale);
  const fetchedAt = new Date().toISOString();
  const { evidenceHash } = fingerprintEvidence({
    evidenceVersion: 2,
    vmId: market.vmId,
    sourceUrl: source.url,
    sourceBodySha256: sha256Hex(fetched.rawBody),
    outcomeIndex: judgment.outcomeIndex,
    fetchedAt,
    agentBadge: deps.agentBadge,
    rationale,
    llmModel: deps.geminiModel,
  });

  const anchor = await writeOrThrow("Concordium anchor failed", () =>
    deps.anchorEvidence(evidenceHash),
  );
  const { ethTxHash } = await writeOrThrow("Ethereum setResult failed", () =>
    deps.setResult({
      vmId: market.vmId,
      outcomeIndex: judgment.outcomeIndex,
    }),
  );

  const receipt: ResolveReceipt = {
    vmId: market.vmId,
    outcomeIndex: judgment.outcomeIndex,
    evidenceHash,
    concordiumTxHash: anchor.transactionHash,
    concordiumExplorerUrl: anchor.explorerUrl,
    ethTxHash,
    agentBadge: deps.agentBadge,
    sourceUrl: source.url,
    resolvedAt: fetchedAt,
    rationale,
    llmModel: deps.geminiModel,
    badgeStatus: badge.status,
  };
  deps.receiptStore.put(receipt);
  return receipt;
}

async function writeOrThrow<T>(label: string, fn: () => Promise<T>): Promise<T> {
  try {
    return await fn();
  } catch (err) {
    if (err instanceof ResolveWriteError) throw err;
    const detail = err instanceof Error ? err.message : String(err);
    throw new ResolveWriteError(`${label}: ${detail}`, { cause: err });
  }
}
