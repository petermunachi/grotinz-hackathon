export type AnchoredChallengeEvidence = {
  evidenceHash: `0x${string}`;
  concordiumTxHash: string;
  concordiumExplorerUrl: string;
};

export type AnchorEvidenceInput = {
  vmId: string;
  challenger: string;
  proposedOutcomeIndex: number;
  evidenceText?: string;
  evidenceUrl?: string;
};

function resolverBase(): string {
  return (process.env.NEXT_PUBLIC_RESOLVER_AGENT_URL ?? "").replace(/\/$/, "");
}

function asBytes32(hash: string): `0x${string}` {
  const hex = hash.trim().replace(/^0x/i, "");
  if (!/^[0-9a-fA-F]{64}$/.test(hex)) {
    throw new Error("Resolver returned an invalid evidence hash");
  }
  return `0x${hex.toLowerCase()}`;
}

async function readJson(res: Response): Promise<Record<string, unknown>> {
  try {
    return (await res.json()) as Record<string, unknown>;
  } catch {
    return {};
  }
}

/**
 * POST challenger evidence to the resolver agent and return the Concordium-anchored bytes32.
 * Throws when the agent is unconfigured or the anchor fails, so the caller must not send the challenge tx.
 */
export async function anchorEvidence(input: AnchorEvidenceInput): Promise<AnchoredChallengeEvidence> {
  const base = resolverBase();
  if (!base) {
    throw new Error("NEXT_PUBLIC_RESOLVER_AGENT_URL is not configured");
  }

  const evidenceText = input.evidenceText?.trim() ?? "";
  const evidenceUrl = input.evidenceUrl?.trim() ?? "";
  if (!evidenceText && !evidenceUrl) {
    throw new Error("Evidence text or a URL is required");
  }

  const res = await fetch(`${base}/v1/challenge-evidence`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      vmId: input.vmId,
      challenger: input.challenger,
      proposedOutcomeIndex: input.proposedOutcomeIndex,
      ...(evidenceText ? { evidenceText } : {}),
      ...(evidenceUrl ? { evidenceUrl } : {}),
    }),
  });

  const body = await readJson(res);
  if (!res.ok) {
    const message = typeof body.error === "string" ? body.error : `Evidence anchor failed (${res.status})`;
    throw new Error(message);
  }
  if (typeof body.evidenceHash !== "string") {
    throw new Error("Resolver did not return an evidence hash");
  }

  return {
    evidenceHash: asBytes32(body.evidenceHash),
    concordiumTxHash: typeof body.concordiumTxHash === "string" ? body.concordiumTxHash : "",
    concordiumExplorerUrl: typeof body.concordiumExplorerUrl === "string" ? body.concordiumExplorerUrl : "",
  };
}

/** Best-effort read of a stored challenge receipt. Returns null when the agent has none. */
export async function fetchChallengeEvidenceReceipt(vmId: string): Promise<AnchoredChallengeEvidence | null> {
  const base = resolverBase();
  if (!base || !vmId) return null;
  try {
    const res = await fetch(`${base}/v1/challenge-evidence/${encodeURIComponent(vmId)}`);
    if (!res.ok) return null;
    const body = await readJson(res);
    if (typeof body.evidenceHash !== "string") return null;
    return {
      evidenceHash: asBytes32(body.evidenceHash),
      concordiumTxHash: typeof body.concordiumTxHash === "string" ? body.concordiumTxHash : "",
      concordiumExplorerUrl: typeof body.concordiumExplorerUrl === "string" ? body.concordiumExplorerUrl : "",
    };
  } catch {
    return null;
  }
}
