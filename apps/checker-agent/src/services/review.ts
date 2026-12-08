import { assertBadgeActive, BadgeCheckError } from "./badgeCheck";
import { judgeChallengeWithGemini } from "./geminiJudge";
import { fetchChallengedMarket, MarketStateError, type ChallengedMarket } from "./markets";
import {
  fetchChallengeEvidence,
  fetchResolverReceipt,
  ChallengeEvidenceError,
  type ChallengeEvidenceSnapshot,
  type ResolverReceiptSnapshot,
} from "./resolverClient";
import { assertChallengeEvidenceHashMatches } from "./evidenceHash";
import { VoteWriteError, type SubmitChallengeVoteFn } from "./vote";

export type ReviewDeps = {
  graphqlUrl: string;
  agentBadge: string;
  resolverEthAddress: string;
  registryBaseUrl: string;
  concordiumNetwork: "testnet" | "mainnet";
  geminiApiKey: string;
  geminiModel: string;
  resolverAgentUrl: string;
  fetchMarketFn?: (vmId: string) => Promise<ChallengedMarket>;
  fetchReceiptFn?: (vmId: string) => Promise<ResolverReceiptSnapshot | null>;
  fetchChallengeEvidenceFn?: (vmId: string) => Promise<ChallengeEvidenceSnapshot>;
  judgeFn?: typeof judgeChallengeWithGemini;
  assertBadgeFn?: typeof assertBadgeActive;
  submitVote: SubmitChallengeVoteFn;
};

export type ReviewResult = {
  vmId: string;
  outcomeIndex: number;
  rationale: string;
  ethTxHash: string;
  badgeStatus: string;
  setOutcomeIndex: number | null;
  challengeOutcomeIndex: number;
  llmModel: string;
};

function challengerEvidenceText(evidence: ChallengeEvidenceSnapshot): string {
  const text = evidence.evidenceText.trim();
  if (text) return text;
  const preview = evidence.sourceBodyPreview.trim();
  if (preview) return preview;
  return evidence.evidenceUrl.trim();
}

export async function reviewChallenge(vmId: string, deps: ReviewDeps): Promise<ReviewResult> {
  if (!deps.resolverEthAddress.trim()) {
    throw new BadgeCheckError("RESOLVER_ETH_ADDRESS is not configured");
  }

  const assertBadgeFn = deps.assertBadgeFn ?? assertBadgeActive;
  const fetchMarketFn =
    deps.fetchMarketFn ?? ((id: string) => fetchChallengedMarket(deps.graphqlUrl, id));
  const fetchReceiptFn =
    deps.fetchReceiptFn ?? ((id: string) => fetchResolverReceipt(deps.resolverAgentUrl, id));
  const fetchEvidenceFn =
    deps.fetchChallengeEvidenceFn ??
    ((id: string) => fetchChallengeEvidence(deps.resolverAgentUrl, id));
  const judgeFn = deps.judgeFn ?? judgeChallengeWithGemini;

  const badge = await assertBadgeFn({
    badge: deps.agentBadge,
    resolverEthAddress: deps.resolverEthAddress,
    registryBaseUrl: deps.registryBaseUrl,
    network: deps.concordiumNetwork,
  });

  const market = await fetchMarketFn(vmId);
  if (market.state !== "Active_ResultChallenged") {
    throw new MarketStateError(
      `Market state is "${market.state}", expected Active_ResultChallenged`,
    );
  }

  const receipt = await fetchReceiptFn(vmId);
  const evidence = await fetchEvidenceFn(vmId);
  assertChallengeEvidenceHashMatches(market.challengeEvidenceHash, evidence.evidenceHash);
  const challengeOutcome = market.outcomes.find((o) => o.index === evidence.proposedOutcomeIndex);
  if (!challengeOutcome) {
    throw new ChallengeEvidenceError(
      `proposedOutcomeIndex ${evidence.proposedOutcomeIndex} is not a market outcome`,
    );
  }

  const setOutcome = receipt
    ? (market.outcomes.find((o) => o.index === receipt.outcomeIndex) ?? {
        index: receipt.outcomeIndex,
        title: `outcome ${receipt.outcomeIndex}`,
      })
    : null;

  const judgment = await judgeFn({
    apiKey: deps.geminiApiKey,
    model: deps.geminiModel,
    marketTitle: market.title,
    outcomes: market.outcomes,
    setOutcome,
    challengeOutcome,
    resolverRationale: receipt?.rationale ?? "",
    challengerEvidence: challengerEvidenceText(evidence),
  });

  const { ethTxHash } = await writeVote(() =>
    deps.submitVote({
      vmId: market.vmId,
      outcomeIndex: judgment.outcomeIndex,
    }),
  );

  return {
    vmId: market.vmId,
    outcomeIndex: judgment.outcomeIndex,
    rationale: judgment.rationale,
    ethTxHash,
    badgeStatus: badge.status,
    setOutcomeIndex: receipt ? receipt.outcomeIndex : null,
    challengeOutcomeIndex: evidence.proposedOutcomeIndex,
    llmModel: deps.geminiModel,
  };
}

async function writeVote<T>(fn: () => Promise<T>): Promise<T> {
  try {
    return await fn();
  } catch (err) {
    if (err instanceof VoteWriteError) throw err;
    const detail = err instanceof Error ? err.message : String(err);
    throw new VoteWriteError(`submitChallengeVote failed: ${detail}`, { cause: err });
  }
}
