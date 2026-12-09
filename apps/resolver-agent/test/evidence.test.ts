import { describe, expect, it } from "vitest";
import {
  canonicalizeEvidence,
  fingerprintEvidence,
  sha256Hex,
  truncateRationale,
} from "../src/services/evidence";

describe("evidence fingerprint v2", () => {
  it("canonicalizes with sorted keys including rationale and llmModel", () => {
    const json = canonicalizeEvidence({
      evidenceVersion: 2,
      vmId: "42",
      sourceUrl: "https://example.com/sot.txt",
      sourceBodySha256: "aa".repeat(32),
      outcomeIndex: 0,
      fetchedAt: "2026-11-26T12:00:00.000Z",
      agentBadge: "Mf22demo",
      rationale: "Source says Yes won",
      llmModel: "gemini-2.0-flash",
    });
    expect(json.indexOf("agentBadge")).toBeLessThan(json.indexOf("evidenceVersion"));
    expect(json).toContain('"llmModel":"gemini-2.0-flash"');
    expect(json).toContain('"rationale":"Source says Yes won"');
    expect(json).toContain('"evidenceVersion":2');
  });

  it("produces stable golden hash for fixed v2 input", () => {
    const input = {
      evidenceVersion: 2 as const,
      vmId: "42",
      sourceUrl: "https://example.com/sot.txt",
      sourceBodySha256: "bb".repeat(32),
      outcomeIndex: 1,
      fetchedAt: "2026-11-26T12:00:00.000Z",
      agentBadge: "badge1",
      rationale: "No",
      llmModel: "gemini-2.0-flash",
    };
    const a = fingerprintEvidence(input);
    const b = fingerprintEvidence(input);
    expect(a.evidenceHash).toBe(b.evidenceHash);
    expect(a.evidenceHash).toBe(sha256Hex(a.canonicalJson));
    expect(a.evidenceHash).toHaveLength(64);
  });

  it("truncateRationale caps at 500 chars", () => {
    expect(truncateRationale("x".repeat(600)).length).toBe(500);
  });
});