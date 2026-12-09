import type { AnchorEvidenceFn } from "./concordiumAnchor";
import {
  type ChallengeEvidenceStore,
  truncateSourceBodyPreview,
} from "./challengeEvidenceStore";
import { sha256Hex } from "./evidence";
import { fetchSourceBody } from "./fetchSource";

export class ChallengeAnchorError extends Error {
  constructor(message: string, options?: { cause?: unknown }) {
    super(message, options);
    this.name = "ChallengeAnchorError";
  }
}

export class ChallengeEvidenceConflictError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ChallengeEvidenceConflictError";
  }
}

export type ChallengeEvidenceCanonical = {
  challenger: string;
  evidenceTextSha256: string;
  evidenceUrl: string;
  evidenceVersion: 1;
  fetchedAt: string;
  kind: "challenge";
  proposedOutcomeIndex: number;
  sourceBodySha256: string;
  vmId: string;
};

/** Stable JSON with sorted object keys (one level — challenge evidence is flat). */
export function canonicalizeChallengeEvidence(input: ChallengeEvidenceCanonical): string {
  const keys = Object.keys(input).sort() as (keyof ChallengeEvidenceCanonical)[];
  const ordered: Record<string, string | number> = {};
  for (const key of keys) {
    ordered[key] = input[key];
  }
  return JSON.stringify(ordered);
}

export function fingerprintChallengeEvidence(input: ChallengeEvidenceCanonical): {
  canonicalJson: string;
  evidenceHash: string;
} {
  const canonicalJson = canonicalizeChallengeEvidence(input);
  return { canonicalJson, evidenceHash: sha256Hex(canonicalJson) };
}

export type ChallengeEvidenceRequest = {
  vmId: string;
  challenger: string;
  proposedOutcomeIndex: number;
  evidenceText?: string;
  evidenceUrl?: string;
};

export type ChallengeEvidenceResult = {
  evidenceHash: string;
  concordiumTxHash: string;
  concordiumExplorerUrl: string;
};

export type FetchChallengeSourceFn = (
  url: string,
) => Promise<{ rawBody: string; truncatedForLlm: string; contentType?: string }>;

export type ChallengeEvidenceDeps = {
  anchorEvidence: AnchorEvidenceFn;
  fetchSourceFn?: FetchChallengeSourceFn;
  challengeEvidenceStore: ChallengeEvidenceStore;
};

export async function anchorChallengeEvidence(
  input: ChallengeEvidenceRequest,
  deps: ChallengeEvidenceDeps,
): Promise<ChallengeEvidenceResult> {
  const evidenceText = input.evidenceText?.trim() ?? "";
  const evidenceUrl = input.evidenceUrl?.trim() ?? "";
  if (!evidenceText && !evidenceUrl) {
    throw new Error("evidenceText or evidenceUrl is required");
  }

  let sourceBodySha256 = "";
  let sourceBodyPreview: string | undefined;
  if (evidenceUrl) {
    const fetchSourceFn = deps.fetchSourceFn ?? fetchSourceBody;
    const fetched = await fetchSourceFn(evidenceUrl);
    sourceBodySha256 = sha256Hex(fetched.truncatedForLlm);
    sourceBodyPreview = truncateSourceBodyPreview(fetched.truncatedForLlm);
  }

  const existing = deps.challengeEvidenceStore.get(input.vmId);
  if (existing) {
    const fetchedAt = new Date().toISOString();
    const { evidenceHash } = fingerprintChallengeEvidence({
      challenger: input.challenger,
      evidenceTextSha256: evidenceText ? sha256Hex(evidenceText) : "",
      evidenceUrl,
      evidenceVersion: 1,
      fetchedAt,
      kind: "challenge",
      proposedOutcomeIndex: input.proposedOutcomeIndex,
      sourceBodySha256,
      vmId: input.vmId,
    });
    if (existing.evidenceHash !== evidenceHash) {
      throw new ChallengeEvidenceConflictError(
        `challenge evidence already stored for vmId ${input.vmId} with a different evidenceHash`,
      );
    }
    return {
      evidenceHash: existing.evidenceHash,
      concordiumTxHash: existing.concordiumTxHash,
      concordiumExplorerUrl: existing.concordiumExplorerUrl,
    };
  }

  const fetchedAt = new Date().toISOString();
  const { evidenceHash } = fingerprintChallengeEvidence({
    challenger: input.challenger,
    evidenceTextSha256: evidenceText ? sha256Hex(evidenceText) : "",
    evidenceUrl,
    evidenceVersion: 1,
    fetchedAt,
    kind: "challenge",
    proposedOutcomeIndex: input.proposedOutcomeIndex,
    sourceBodySha256,
    vmId: input.vmId,
  });

  let anchor: Awaited<ReturnType<AnchorEvidenceFn>>;
  try {
    anchor = await deps.anchorEvidence(evidenceHash);
  } catch (err) {
    const detail = err instanceof Error ? err.message : String(err);
    throw new ChallengeAnchorError(`Concordium anchor failed: ${detail}`, { cause: err });
  }

  const result: ChallengeEvidenceResult = {
    evidenceHash,
    concordiumTxHash: anchor.transactionHash,
    concordiumExplorerUrl: anchor.explorerUrl,
  };

  deps.challengeEvidenceStore.put({
    vmId: input.vmId,
    challenger: input.challenger,
    proposedOutcomeIndex: input.proposedOutcomeIndex,
    evidenceHash,
    concordiumTxHash: anchor.transactionHash,
    concordiumExplorerUrl: anchor.explorerUrl,
    anchoredAt: fetchedAt,
    ...(evidenceText ? { evidenceText } : {}),
    ...(evidenceUrl ? { evidenceUrl } : {}),
    ...(sourceBodyPreview ? { sourceBodyPreview } : {}),
  });

  return result;
}
