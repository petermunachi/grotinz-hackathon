import { describe, expect, it, vi } from "vitest";
import { judgeOutcomeWithGemini, GeminiJudgeError } from "../src/services/geminiJudge";

const outcomes = [
  { index: 0, title: "Yes" },
  { index: 1, title: "No" },
];

describe("judgeOutcomeWithGemini", () => {
  it("parses model JSON and validates index", async () => {
    const fetchImpl = vi.fn(async () =>
      new Response(
        JSON.stringify({
          candidates: [
            {
              content: {
                parts: [{ text: '{"outcomeIndex":0,"rationale":"Text says Yes"}' }],
              },
            },
          ],
        }),
        { status: 200 },
      ),
    ) as unknown as typeof fetch;

    const out = await judgeOutcomeWithGemini({
      apiKey: "test-key",
      model: "gemini-2.0-flash",
      marketTitle: "Demo",
      outcomes,
      sourceText: "Yes won",
      fetchImpl,
    });
    expect(out.outcomeIndex).toBe(0);
    expect(out.rationale).toContain("Yes");
  });

  it("throws when outcomeIndex out of range", async () => {
    const fetchImpl = vi.fn(async () =>
      new Response(
        JSON.stringify({
          candidates: [{ content: { parts: [{ text: '{"outcomeIndex":9,"rationale":"x"}' }] } }],
        }),
        { status: 200 },
      ),
    ) as unknown as typeof fetch;
    await expect(
      judgeOutcomeWithGemini({
        apiKey: "k",
        model: "gemini-2.0-flash",
        marketTitle: "Demo",
        outcomes,
        sourceText: "x",
        fetchImpl,
      }),
    ).rejects.toBeInstanceOf(GeminiJudgeError);
  });

  it("throws when API key missing", async () => {
    await expect(
      judgeOutcomeWithGemini({
        apiKey: "",
        model: "gemini-2.0-flash",
        marketTitle: "Demo",
        outcomes,
        sourceText: "x",
      }),
    ).rejects.toBeInstanceOf(GeminiJudgeError);
  });
});