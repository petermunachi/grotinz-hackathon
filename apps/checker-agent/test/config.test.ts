import { describe, expect, it } from "vitest";
import { loadConfig } from "../src/config";

describe("loadConfig", () => {
  it("reads the checker key and treats RESOLVER_ETH_ADDRESS as this checker", () => {
    const cfg = loadConfig({
      PORT: "8792",
      CHECKER_PRIVATE_KEY: "0xabc",
      RESOLVER_ETH_ADDRESS: "0xdef",
      RESOLVER_AGENT_URL: "http://resolver.test/",
      PLATFORM_CONTRACT_ADDRESS: "0xplatform",
      GRAPHQL_QUERIES_URL: "http://graph.test",
      GEMINI_API_KEY: "gem",
      GEMINI_MODEL: "gemini-test",
      AGENT_BADGE: "badge",
      CHAIN_ID: "5042002",
    });
    expect(cfg.port).toBe(8792);
    expect(cfg.checkerPrivateKey).toBe("0xabc");
    expect(cfg.resolverEthAddress).toBe("0xdef");
    expect(cfg.resolverAgentUrl).toBe("http://resolver.test/");
    expect(cfg.platformContractAddress).toBe("0xplatform");
    expect(cfg.graphqlQueriesUrl).toBe("http://graph.test");
    expect(cfg.geminiApiKey).toBe("gem");
    expect(cfg.geminiModel).toBe("gemini-test");
    expect(cfg.agentBadge).toBe("badge");
    expect(cfg.chainId).toBe(5042002);
  });

  it("defaults the listen port to 8791", () => {
    const cfg = loadConfig({});
    expect(cfg.port).toBe(8791);
    expect(cfg.checkerPrivateKey).toBeUndefined();
    expect(cfg.resolverEthAddress).toBe("");
    expect(cfg.geminiModel).toBe("gemini-3.1-flash-lite");
    expect(cfg.agentRegistryBaseUrl).toBe("https://agent-registry-mcp.concordium.com");
    expect(cfg.concordiumNetwork).toBe("testnet");
  });
});
