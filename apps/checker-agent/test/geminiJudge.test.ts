import { describe, expect, it, vi } from "vitest";
import { judgeChallengeWithGemini, GeminiJudgeError } from "../src/services/geminiJudge";

const outcomes = [
  { index: 0, title: "Yes" },
  { index: 1, title: "No" },
];

function geminiResponse(text: string, status = 200): Response {
  return new Response(
    JSON.stringify({
      candidates: [{ content: { parts: [{ text }] } }],
    }),
    { status },
  );
}

describe("judgeChallengeWithGemini", () => {
  it("parses the model JSON and sends set, challenge, rationale, and evidence", async () => {
    const fetchImpl = vi.fn(async () =>
      geminiResponse('{"outcomeIndex":1,"rationale":"Evidence supports No"}'),
    ) as unknown as typeof fetch;

    const out = await judgeChallengeWithGemini({
      apiKey: "test-key",
      model: "gemini-2.0-flash",
      marketTitle: "Demo",
      outcomes,
      setOutcome: { index: 0, title: "Yes" },
      challengeOutcome: { index: 1, title: "No" },
      resolverRationale: "Source says Yes",
      challengerEvidence: "The scoreboard shows No",
      fetchImpl,
    });

    expect(out).toEqual({ outcomeIndex: 1, rationale: "Evidence supports No" });
    const init = (fetchImpl as unknown as { mock: { calls: [string, RequestInit][] } }).mock.calls[0][1];
    const body = JSON.parse(String(init.body));
    const prompt = body.contents[0].parts[0].text as string;
    expect(prompt).toContain("Demo");
    expect(prompt).toContain('index 0: "Yes"');
    expect(prompt).toContain('index 1: "No"');
    expect(prompt).toContain("Source says Yes");
    expect(prompt).toContain("The scoreboard shows No");
    expect(prompt).toContain("set outcome");
    expect(prompt).toContain("challenge outcome");
    expect(body.generationConfig.temperature).toBe(0);
  });

  it("says the set outcome is unknown when the receipt is missing", async () => {
    const fetchImpl = vi.fn(async () =>
      geminiResponse('{"outcomeIndex":1,"rationale":"Only the challenge is known"}'),
    ) as unknown as typeof fetch;

    await judgeChallengeWithGemini({
      apiKey: "k",
      model: "gemini-2.0-flash",
      marketTitle: "Demo",
      outcomes,
      setOutcome: null,
      challengeOutcome: { index: 1, title: "No" },
      resolverRationale: "",
      challengerEvidence: "text",
      fetchImpl,
    });

    const init = (fetchImpl as unknown as { mock: { calls: [string, RequestInit][] } }).mock.calls[0][1];
    const body = JSON.parse(String(init.body));
    expect(body.contents[0].parts[0].text).toMatch(/unknown/i);
  });

  it("throws when outcomeIndex is not a listed outcome", async () => {
    const fetchImpl = vi.fn(async () =>
      geminiResponse('{"outcomeIndex":9,"rationale":"x"}'),
    ) as unknown as typeof fetch;
    await expect(
      judgeChallengeWithGemini({
        apiKey: "k",
        model: "gemini-2.0-flash",
        marketTitle: "Demo",
        outcomes,
        setOutcome: { index: 0, title: "Yes" },
        challengeOutcome: { index: 1, title: "No" },
        resolverRationale: "r",
        challengerEvidence: "e",
        fetchImpl,
      }),
    ).rejects.toBeInstanceOf(GeminiJudgeError);
  });

  it("throws when the API key is missing", async () => {
    await expect(
      judgeChallengeWithGemini({
        apiKey: "  ",
        model: "gemini-2.0-flash",
        marketTitle: "Demo",
        outcomes,
        setOutcome: null,
        challengeOutcome: { index: 1, title: "No" },
        resolverRationale: "",
        challengerEvidence: "e",
      }),
    ).rejects.toBeInstanceOf(GeminiJudgeError);
  });

  it("throws when Gemini returns non-JSON", async () => {
    const fetchImpl = vi.fn(async () => geminiResponse("not json")) as unknown as typeof fetch;
    await expect(
      judgeChallengeWithGemini({
        apiKey: "k",
        model: "gemini-2.0-flash",
        marketTitle: "Demo",
        outcomes,
        setOutcome: null,
        challengeOutcome: { index: 0, title: "Yes" },
        resolverRationale: "",
        challengerEvidence: "e",
        fetchImpl,
      }),
    ).rejects.toBeInstanceOf(GeminiJudgeError);
  });
});
