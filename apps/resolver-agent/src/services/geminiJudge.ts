export class GeminiJudgeError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "GeminiJudgeError";
  }
}

function extractJsonObject(text: string): unknown {
  const trimmed = text.trim();
  const fence = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/);
  const candidate = fence ? fence[1].trim() : trimmed;
  return JSON.parse(candidate);
}

export async function judgeOutcomeWithGemini(opts: {
  apiKey: string;
  model: string;
  marketTitle: string;
  outcomes: { index: number; title: string }[];
  sourceText: string;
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
  const prompt = `You are the Grotinz market resolver. Choose exactly one winning outcome index from the list.
Market title: ${opts.marketTitle}
Outcomes:
${outcomeLines}

Source of truth text:
"""
${opts.sourceText}
"""

Respond with ONLY JSON: {"outcomeIndex": <number>, "rationale": "<short reason>"}.
Do not invent outcomes. Prefer evidence in the source; if ambiguous, pick one index and note uncertainty in rationale.`;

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
  if (outcomeIndex < 0 || outcomeIndex >= opts.outcomes.length) {
    throw new GeminiJudgeError(`Gemini outcomeIndex ${outcomeIndex} out of range`);
  }
  if (typeof rationale !== "string" || !rationale.trim()) {
    throw new GeminiJudgeError("Gemini rationale must be a non-empty string");
  }
  return { outcomeIndex, rationale: rationale.trim() };
}