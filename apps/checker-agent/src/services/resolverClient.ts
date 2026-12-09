export class ChallengeEvidenceError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ChallengeEvidenceError";
  }
}

export type ResolverReceiptSnapshot = {
  outcomeIndex: number;
  rationale: string;
};

export type ChallengeEvidenceSnapshot = {
  proposedOutcomeIndex: number;
  evidenceHash: string;
  evidenceText: string;
  evidenceUrl: string;
  sourceBodyPreview: string;
};

function baseUrl(url: string): string {
  return url.trim().replace(/\/$/, "");
}

export async function fetchResolverReceipt(
  resolverAgentUrl: string,
  vmId: string,
  fetchImpl: typeof fetch = fetch,
): Promise<ResolverReceiptSnapshot | null> {
  const base = baseUrl(resolverAgentUrl);
  if (!base) return null;
  try {
    const res = await fetchImpl(`${base}/v1/receipts/${encodeURIComponent(vmId)}`);
    if (!res.ok) return null;
    const body = (await res.json()) as Record<string, unknown>;
    if (typeof body.outcomeIndex !== "number" || !Number.isInteger(body.outcomeIndex)) {
      return null;
    }
    return {
      outcomeIndex: body.outcomeIndex,
      rationale: typeof body.rationale === "string" ? body.rationale : "",
    };
  } catch {
    return null;
  }
}

export async function fetchChallengeEvidence(
  resolverAgentUrl: string,
  vmId: string,
  fetchImpl: typeof fetch = fetch,
): Promise<ChallengeEvidenceSnapshot> {
  const base = baseUrl(resolverAgentUrl);
  if (!base) {
    throw new ChallengeEvidenceError("RESOLVER_AGENT_URL is not configured");
  }
  let res: Response;
  try {
    res = await fetchImpl(`${base}/v1/challenge-evidence/${encodeURIComponent(vmId)}`);
  } catch (err) {
    const detail = err instanceof Error ? err.message : String(err);
    throw new ChallengeEvidenceError(`challenge evidence fetch failed: ${detail}`);
  }
  if (res.status === 404) {
    throw new ChallengeEvidenceError("challenge evidence not found");
  }
  if (!res.ok) {
    throw new ChallengeEvidenceError(`challenge evidence HTTP ${res.status}`);
  }
  const body = (await res.json()) as Record<string, unknown>;
  if (
    typeof body.proposedOutcomeIndex !== "number" ||
    !Number.isInteger(body.proposedOutcomeIndex)
  ) {
    throw new ChallengeEvidenceError("challenge evidence is missing proposedOutcomeIndex");
  }
  return {
    proposedOutcomeIndex: body.proposedOutcomeIndex,
    evidenceHash: typeof body.evidenceHash === "string" ? body.evidenceHash : "",
    evidenceText: typeof body.evidenceText === "string" ? body.evidenceText : "",
    evidenceUrl: typeof body.evidenceUrl === "string" ? body.evidenceUrl : "",
    sourceBodyPreview: typeof body.sourceBodyPreview === "string" ? body.sourceBodyPreview : "",
  };
}
