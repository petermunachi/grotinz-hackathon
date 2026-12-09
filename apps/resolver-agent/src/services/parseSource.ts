export type OutcomeRef = { index: number; title: string };

export type ParseSourceResult = {
  outcomeIndex: number;
  rawBody: string;
  contentType: string | undefined;
};

export class SourceParseError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "SourceParseError";
  }
}

/**
 * Parse a deterministic source-of-truth body.
 * Accepts JSON `{ "outcomeIndex": n }` or `{ "winningOutcome": "<exact title>" }`.
 */
export function parseSourceBody(
  bodyText: string,
  outcomes: OutcomeRef[],
): { outcomeIndex: number } {
  let parsed: unknown;
  try {
    parsed = JSON.parse(bodyText);
  } catch {
    throw new SourceParseError("Source body is not valid JSON");
  }

  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new SourceParseError("Source JSON must be an object");
  }

  const obj = parsed as Record<string, unknown>;

  if (typeof obj.outcomeIndex === "number" && Number.isInteger(obj.outcomeIndex)) {
    const idx = obj.outcomeIndex;
    if (idx < 0 || idx >= outcomes.length) {
      throw new SourceParseError(
        `outcomeIndex ${idx} out of range for ${outcomes.length} outcomes`,
      );
    }
    return { outcomeIndex: idx };
  }

  if (typeof obj.winningOutcome === "string") {
    const title = obj.winningOutcome;
    const match = outcomes.find((o) => o.title === title);
    if (!match) {
      throw new SourceParseError(
        `winningOutcome "${title}" does not match any outcome title`,
      );
    }
    return { outcomeIndex: match.index };
  }

  throw new SourceParseError(
    'Source JSON must include integer "outcomeIndex" or string "winningOutcome"',
  );
}

export async function fetchAndParseSource(
  url: string,
  outcomes: OutcomeRef[],
  fetchImpl: typeof fetch = fetch,
): Promise<ParseSourceResult> {
  const res = await fetchImpl(url);
  if (!res.ok) {
    throw new SourceParseError(`Failed to fetch source URL: HTTP ${res.status}`);
  }
  const rawBody = await res.text();
  const { outcomeIndex } = parseSourceBody(rawBody, outcomes);
  return {
    outcomeIndex,
    rawBody,
    contentType: res.headers.get("content-type") ?? undefined,
  };
}
