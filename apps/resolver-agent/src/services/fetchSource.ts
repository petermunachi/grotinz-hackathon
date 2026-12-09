const MAX_LLM_CHARS = 64 * 1024;

export class SourceFetchError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "SourceFetchError";
  }
}

export async function fetchSourceBody(
  url: string,
  fetchImpl: typeof fetch = fetch,
): Promise<{ rawBody: string; contentType?: string; truncatedForLlm: string }> {
  const res = await fetchImpl(url);
  if (!res.ok) {
    throw new SourceFetchError(`Failed to fetch source URL: HTTP ${res.status}`);
  }
  const rawBody = await res.text();
  return {
    rawBody,
    contentType: res.headers.get("content-type") ?? undefined,
    truncatedForLlm:
      rawBody.length <= MAX_LLM_CHARS ? rawBody : rawBody.slice(0, MAX_LLM_CHARS),
  };
}