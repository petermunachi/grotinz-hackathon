import { describe, expect, it } from "vitest";
import {
  assertChallengeEvidenceHashMatches,
  normalizeEvidenceHashHex,
} from "../src/services/evidenceHash";
import { ChallengeEvidenceError } from "../src/services/resolverClient";

const HASH_A = "a".repeat(64);
const HASH_B = "b".repeat(64);
const ZERO = `0x${"0".repeat(64)}`;

describe("normalizeEvidenceHashHex", () => {
  it("treats zero bytes32 as absent", () => {
    expect(normalizeEvidenceHashHex(ZERO)).toEqual({ kind: "absent" });
    expect(normalizeEvidenceHashHex("0".repeat(64))).toEqual({ kind: "absent" });
  });

  it("normalizes 0x-prefixed subgraph bytes", () => {
    expect(normalizeEvidenceHashHex(`0x${HASH_A}`)).toEqual({ kind: "present", hex: HASH_A });
  });
});

describe("assertChallengeEvidenceHashMatches", () => {
  it("allows voting when both hashes are absent", () => {
    expect(() => assertChallengeEvidenceHashMatches(null, "")).not.toThrow();
    expect(() => assertChallengeEvidenceHashMatches(ZERO, "")).not.toThrow();
  });

  it("requires matching hashes when on-chain hash is present", () => {
    expect(() =>
      assertChallengeEvidenceHashMatches(`0x${HASH_A}`, HASH_A),
    ).not.toThrow();
    expect(() =>
      assertChallengeEvidenceHashMatches(`0x${HASH_A}`, HASH_B),
    ).toThrow(ChallengeEvidenceError);
  });

  it("refuses when receipt has hash but on-chain is missing", () => {
    expect(() => assertChallengeEvidenceHashMatches(null, HASH_A)).toThrow(
      /on-chain challengeEvidenceHash is missing/,
    );
  });

  it("refuses when on-chain hash exists but receipt is missing", () => {
    expect(() => assertChallengeEvidenceHashMatches(`0x${HASH_A}`, "")).toThrow(
      /missing evidenceHash/,
    );
  });
});