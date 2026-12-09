import { describe, expect, it, vi } from "vitest";
import { assertBadgeActive, BadgeCheckError } from "../src/services/badgeCheck";

describe("assertBadgeActive", () => {
  it("throws when badge empty", async () => {
    await expect(
      assertBadgeActive({
        badge: "",
        resolverEthAddress: "0xabc",
        registryBaseUrl: "https://agent-registry-mcp.concordium.com",
        network: "testnet",
      }),
    ).rejects.toBeInstanceOf(BadgeCheckError);
  });

  it("throws when status is not Active", async () => {
    const fetchImpl = vi.fn(async () =>
      new Response(JSON.stringify({ status: "Inactive" }), { status: 200 }),
    ) as unknown as typeof fetch;
    await expect(
      assertBadgeActive({
        badge: "JyP9YQ1XaPoe8jJNXF1pK",
        resolverEthAddress: "0xABC",
        registryBaseUrl: "https://agent-registry-mcp.concordium.com",
        network: "testnet",
        fetchImpl,
      }),
    ).rejects.toBeInstanceOf(BadgeCheckError);
  });

  it("throws when badge_valid is false", async () => {
    const fetchImpl = vi.fn(async () =>
      new Response(
        JSON.stringify({
          on_chain: { status: "Active" },
          badge_valid: false,
          checks: { status_active: true },
        }),
        { status: 200 },
      ),
    ) as unknown as typeof fetch;
    await expect(
      assertBadgeActive({
        badge: "JyP9YQ1XaPoe8jJNXF1pK",
        resolverEthAddress: "0xabc",
        registryBaseUrl: "https://agent-registry-mcp.concordium.com",
        network: "testnet",
        fetchImpl,
      }),
    ).rejects.toBeInstanceOf(BadgeCheckError);
  });

  it("throws when linked address mismatches the checker", async () => {
    const fetchImpl = vi.fn(async () =>
      new Response(
        JSON.stringify({
          on_chain: { status: "Active" },
          badge_valid: true,
          checks: { status_active: true },
          eth_address: "0xdead",
        }),
        { status: 200 },
      ),
    ) as unknown as typeof fetch;
    await expect(
      assertBadgeActive({
        badge: "JyP9YQ1XaPoe8jJNXF1pK",
        resolverEthAddress: "0xabc",
        registryBaseUrl: "https://agent-registry-mcp.concordium.com",
        network: "testnet",
        fetchImpl,
      }),
    ).rejects.toThrow(/RESOLVER_ETH_ADDRESS/);
  });

  it("returns Active for a live registry payload", async () => {
    const fetchImpl = vi.fn(async () =>
      new Response(
        JSON.stringify({
          on_chain: { status: "Active" },
          badge_valid: true,
          checks: { status_active: true },
        }),
        { status: 200 },
      ),
    ) as unknown as typeof fetch;
    const result = await assertBadgeActive({
      badge: "JyP9YQ1XaPoe8jJNXF1pK",
      resolverEthAddress: "0xabc",
      registryBaseUrl: "https://agent-registry-mcp.concordium.com",
      network: "testnet",
      fetchImpl,
    });
    expect(result.status).toBe("Active");
    const url = String((fetchImpl as unknown as { mock: { calls: string[][] } }).mock.calls[0][0]);
    expect(url).toContain("/v1/check-badge/JyP9YQ1XaPoe8jJNXF1pK");
    expect(url).toContain("network=testnet");
  });

  it("fails closed when the registry responds with HTTP 500", async () => {
    const fetchImpl = vi.fn(async () => new Response("nope", { status: 500 })) as unknown as typeof fetch;
    await expect(
      assertBadgeActive({
        badge: "JyP9YQ1XaPoe8jJNXF1pK",
        resolverEthAddress: "0xabc",
        registryBaseUrl: "https://agent-registry-mcp.concordium.com",
        network: "testnet",
        fetchImpl,
      }),
    ).rejects.toBeInstanceOf(BadgeCheckError);
  });
});
