import { describe, expect, it, vi } from "vitest";
import { fetchSourceBody, SourceFetchError } from "../src/services/fetchSource";

describe("fetchSourceBody", () => {
  it("returns raw body for free-form text", async () => {
    const fetchImpl = vi.fn(async () =>
      new Response("The winner is Yes.", {
        status: 200,
        headers: { "content-type": "text/plain" },
      }),
    ) as unknown as typeof fetch;
    const out = await fetchSourceBody("https://example.com/sot.txt", fetchImpl);
    expect(out.rawBody).toBe("The winner is Yes.");
    expect(out.truncatedForLlm).toBe("The winner is Yes.");
  });

  it("throws SourceFetchError on non-OK", async () => {
    const fetchImpl = vi.fn(async () => new Response("nope", { status: 404 })) as unknown as typeof fetch;
    await expect(fetchSourceBody("https://example.com/x", fetchImpl)).rejects.toBeInstanceOf(
      SourceFetchError,
    );
  });
});