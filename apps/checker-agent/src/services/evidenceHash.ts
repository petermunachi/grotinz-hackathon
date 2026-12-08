import { ChallengeEvidenceError } from "./resolverClient";

const ZERO_HASH = "0".repeat(64);

export type NormalizedEvidenceHash =
  | { kind: "absent" }
  | { kind: "invalid"; raw: string }
  | { kind: "present"; hex: string };

/** Normalize subgraph bytes32 or resolver 64-char hex for comparison. Zero hash is treated as absent. */
export function normalizeEvidenceHashHex(
  hash: string | null | undefined,
): NormalizedEvidenceHash {
  if (hash == null) return { kind: "absent" };
  const trimmed = hash.trim();
  if (!trimmed) return { kind: "absent" };
  const hex = trimmed.replace(/^0x/i, "").toLowerCase();
  if (!/^[0-9a-f]{64}$/.test(hex)) {
    return { kind: "invalid", raw: trimmed };
  }
  if (hex === ZERO_HASH) return { kind: "absent" };
  return { kind: "present", hex };
}

/**
 * Refuse to vote when the resolver receipt hash does not match the on-chain/subgraph hash.
 * Skips verification when both sides are absent (legacy zero-hash challenges).
 */
export function assertChallengeEvidenceHashMatches(
  onChainHash: string | null | undefined,
  receiptHash: string | null | undefined,
): void {
  const onChain = normalizeEvidenceHashHex(onChainHash);
  const receipt = normalizeEvidenceHashHex(receiptHash);

  if (onChain.kind === "invalid") {
    throw new ChallengeEvidenceError("on-chain challengeEvidenceHash is not a valid bytes32 hex string");
  }
  if (receipt.kind === "invalid") {
    throw new ChallengeEvidenceError("challenge evidence receipt evidenceHash is not a valid hex string");
  }

  if (receipt.kind === "present" && onChain.kind === "absent") {
    throw new ChallengeEvidenceError(
      "on-chain challengeEvidenceHash is missing but challenge evidence receipt has evidenceHash",
    );
  }
  if (onChain.kind === "present" && receipt.kind === "absent") {
    throw new ChallengeEvidenceError(
      "challenge evidence receipt is missing evidenceHash required to match on-chain challengeEvidenceHash",
    );
  }
  if (onChain.kind === "present" && receipt.kind === "present" && onChain.hex !== receipt.hex) {
    throw new ChallengeEvidenceError(
      "challenge evidence evidenceHash does not match on-chain challengeEvidenceHash",
    );
  }
}