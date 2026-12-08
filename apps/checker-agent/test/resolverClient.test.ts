import { describe, expect, it, vi } from "vitest";
import {
  ChallengeEvidenceError,
  fetchChallengeEvidence,
  fetchResolverReceipt,
} from "../src/services/resolverClient";

describe("fetchResolverReceipt", () => {
  it("returns null when the receipt is missing", async () => {
    const fetchImpl = vi.fn(async () => new Response(JSON.stringify({ error: "receipt not found" }), { status: 404 }));
    const receipt = await fetchResolverReceipt("http://resolver.test/", "99", fetchImpl as unknown as typeof fetch);
    expect(receipt).toBeNull();
    expect(fetchImpl).toHaveBeenCalledWith("http://resolver.test/v1/receipts/99");
  });

  it("returns the set outcome and rationale when the receipt exists", async () => {
    const fetchImpl = vi.fn(async () =>
      new Response(JSON.stringify({ vmId: "99", outcomeIndex: 0, rationale: "Source says Yes" }), { status: 200 }),
    );
    const receipt = await fetchResolverReceipt("http://resolver.test", "99", fetchImpl as unknown as typeof fetch);
    expect(receipt).toEqual({ outcomeIndex: 0, rationale: "Source says Yes" });
  });

  it("returns null when the resolver responds with an error", async () => {
    const fetchImpl = vi.fn(async () => new Response("down", { status: 500 }));
    const receipt = await fetchResolverReceipt("http://resolver.test", "99", fetchImpl as unknown as typeof fetch);
    expect(receipt).toBeNull();
  });
});

describe("fetchChallengeEvidence", () => {
  it("returns the stored challenge evidence", async () => {
    const fetchImpl = vi.fn(async () =>
      new Response(
        JSON.stringify({
          vmId: "99",
          proposedOutcomeIndex: 1,
          evidenceHash: "a".repeat(64),
          evidenceText: "The scoreboard shows No",
          evidenceUrl: "https://example.com/e",
          sourceBodyPreview: "preview",
        }),
        { status: 200 },
      ),
    );
    const evidence = await fetchChallengeEvidence(
      "http://resolver.test",
      "99",
      fetchImpl as unknown as typeof fetch,
    );
    expect(evidence).toEqual({
      proposedOutcomeIndex: 1,
      evidenceHash: "a".repeat(64),
      evidenceText: "The scoreboard shows No",
      evidenceUrl: "https://example.com/e",
      sourceBodyPreview: "preview",
    });
    expect(fetchImpl).toHaveBeenCalledWith("http://resolver.test/v1/challenge-evidence/99");
  });

  it("throws when evidence is not found", async () => {
    const fetchImpl = vi.fn(async () => new Response("missing", { status: 404 }));
    await expect(
      fetchChallengeEvidence("http://resolver.test", "99", fetchImpl as unknown as typeof fetch),
    ).rejects.toBeInstanceOf(ChallengeEvidenceError);
  });

  it("throws when the resolver URL is blank", async () => {
    await expect(fetchChallengeEvidence("  ", "99")).rejects.toBeInstanceOf(ChallengeEvidenceError);
  });
});
