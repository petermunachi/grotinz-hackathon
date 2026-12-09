export class GeminiJudgeError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "GeminiJudgeError";
  }
}

export type OutcomeChoice = { index: number; title: string };

function extractJsonObject(text: string): unknown {
  const trimmed = text.trim();
  const fence = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/);
  const candidate = fence ? fence[1].trim() : trimmed;
  return JSON.parse(candidate);
}

export async function judgeChallengeWithGemini(opts: {
  apiKey: string;
  model: string;
  marketTitle: string;
  outcomes: OutcomeChoice[];
  setOutcome: OutcomeChoice | null;
  challengeOutcome: OutcomeChoice;
  resolverRationale: string;
  challengerEvidence: string;
  fetchImpl?: typeof fetch;
}): Promise<{ outcomeIndex: number; rationale: string }> {
  if (!opts.apiKey.trim()) {
    throw new GeminiJudgeError("GEMINI_API_KEY is not configured");
  }
  const model = opts.model || "gemini-3.1-flash-lite";
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(opts.apiKey)}`;

  const outcomeLines = opts.outcomes
    .map((o) => `- index ${o.index}: "${o.title}"`)
    .join("\n");
  const setLine = opts.setOutcome
    ? `Set outcome (resolver): index ${opts.setOutcome.index} "${opts.setOutcome.title}"`
    : "Set outcome (resolver): unknown (resolver receipt unavailable)";
  const prompt = `You are a Grotinz challenge checker. Choose exactly one outcome index from the list.
You may side with the set outcome, the challenge outcome, or another listed outcome.
Market title: ${opts.marketTitle}
Outcomes:
${outcomeLines}

${setLine}
Resolver rationale: ${opts.resolverRationale || "(none)"}

Challenge outcome: index ${opts.challengeOutcome.index} "${opts.challengeOutcome.title}"
Challenger evidence:
"""
${opts.challengerEvidence}
"""

Respond with ONLY JSON: {"outcomeIndex": <number>, "rationale": "<short reason>"}.
Do not invent outcomes. The outcomeIndex must be one of the listed indexes.`;

  const fetchImpl = opts.fetchImpl ?? fetch;
  const requestInit: RequestInit = {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      generationConfig: { temperature: 0, responseMimeType: "application/json" },
    }),
  };

  let res: Response | undefined;
  let lastBody = "";
  for (let attempt = 1; attempt <= 4; attempt++) {
    res = await fetchImpl(url, requestInit);
    if (res.ok) break;
    lastBody = await res.text();
    const retryable = res.status === 503 || res.status === 429;
    if (!retryable || attempt === 4) {
      throw new GeminiJudgeError(`Gemini HTTP ${res.status}: ${lastBody.slice(0, 200)}`);
    }
    await new Promise((r) => setTimeout(r, 1500 * attempt));
  }
  if (!res || !res.ok) {
    throw new GeminiJudgeError(`Gemini HTTP ${res?.status ?? "?"}: ${lastBody.slice(0, 200)}`);
  }
  const payload = (await res.json()) as {
    candidates?: { content?: { parts?: { text?: string }[] } }[];
  };
  const text = payload.candidates?.[0]?.content?.parts?.map((p) => p.text ?? "").join("") ?? "";
  let parsed: unknown;
  try {
    parsed = extractJsonObject(text);
  } catch {
    throw new GeminiJudgeError("Gemini returned non-JSON judgment");
  }
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new GeminiJudgeError("Gemini JSON must be an object");
  }
  const obj = parsed as Record<string, unknown>;
  const outcomeIndex = obj.outcomeIndex;
  const rationale = obj.rationale;
  if (typeof outcomeIndex !== "number" || !Number.isInteger(outcomeIndex)) {
    throw new GeminiJudgeError("Gemini outcomeIndex must be an integer");
  }
  if (!opts.outcomes.some((o) => o.index === outcomeIndex)) {
    throw new GeminiJudgeError(`Gemini outcomeIndex ${outcomeIndex} is not a listed outcome`);
  }
  if (typeof rationale !== "string" || !rationale.trim()) {
    throw new GeminiJudgeError("Gemini rationale must be a non-empty string");
  }
  return { outcomeIndex, rationale: rationale.trim() };
}
