import { describe, expect, it, vi } from "vitest";
import { fetchChallengedMarket, MarketStateError } from "../src/services/markets";

const payload = {
  data: {
    virtualMarket: {
      id: "99",
      state: "Active_ResultChallenged",
      title: "Demo",
      challengeEvidenceHash: null,
      outcomes: [
        { index: 1, title: "No" },
        { index: 0, title: "Yes" },
      ],
    },
  },
};

describe("fetchChallengedMarket", () => {
  it("returns the market with outcomes sorted by index", async () => {
    const fetchImpl = vi.fn(async () => new Response(JSON.stringify(payload), { status: 200 }));
    const market = await fetchChallengedMarket(
      "http://subgraph.test",
      "99",
      fetchImpl as unknown as typeof fetch,
    );
    expect(market).toEqual({
      vmId: "99",
      state: "Active_ResultChallenged",
      title: "Demo",
      challengeEvidenceHash: null,
      outcomes: [
        { index: 0, title: "Yes" },
        { index: 1, title: "No" },
      ],
    });
  });

  it("throws when the market is missing", async () => {
    const fetchImpl = vi.fn(async () =>
      new Response(JSON.stringify({ data: { virtualMarket: null } }), { status: 200 }),
    );
    await expect(
      fetchChallengedMarket("http://subgraph.test", "99", fetchImpl as unknown as typeof fetch),
    ).rejects.toBeInstanceOf(MarketStateError);
  });
});
