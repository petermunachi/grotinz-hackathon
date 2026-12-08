import { createHash } from "node:crypto";

export type EvidenceInput = {
  evidenceVersion: 2;
  vmId: string;
  sourceUrl: string;
  sourceBodySha256: string;
  outcomeIndex: number;
  fetchedAt: string;
  agentBadge: string;
  rationale: string;
  llmModel: string;
};

export function truncateRationale(rationale: string, max = 500): string {
  return rationale.length <= max ? rationale : rationale.slice(0, max);
}

/** Stable JSON with sorted object keys (one level — evidence is flat). */
export function canonicalizeEvidence(input: EvidenceInput): string {
  const keys = Object.keys(input).sort() as (keyof EvidenceInput)[];
  const ordered: Record<string, string | number> = {};
  for (const key of keys) {
    ordered[key] = input[key];
  }
  return JSON.stringify(ordered);
}

export function sha256Hex(utf8: string): string {
  return createHash("sha256").update(utf8, "utf8").digest("hex");
}

export function fingerprintEvidence(input: EvidenceInput): {
  canonicalJson: string;
  evidenceHash: string;
} {
  const canonicalJson = canonicalizeEvidence(input);
  return { canonicalJson, evidenceHash: sha256Hex(canonicalJson) };
}

export function sha256BytesFromHex(hex: string): Uint8Array {
  const normalized = hex.startsWith("0x") ? hex.slice(2) : hex;
  if (normalized.length !== 64) {
    throw new Error(`evidence hash must be 32 bytes hex, got length ${normalized.length}`);
  }
  return Buffer.from(normalized, "hex");
}
