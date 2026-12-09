import type { VerifierHealth } from "../app";

function baseWithoutTrailingSlash(baseUrl: string): string {
  return baseUrl.replace(/\/$/, "");
}

async function postJson(
  baseUrl: string,
  path: string,
  body: Record<string, unknown>,
): Promise<Record<string, unknown>> {
  const url = new URL(path, baseWithoutTrailingSlash(baseUrl)).toString();
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const text = await response.text();
  let json: Record<string, unknown> = {};
  if (text) {
    try {
      json = JSON.parse(text) as Record<string, unknown>;
    } catch {
      json = { raw: text };
    }
  }
  if (!response.ok) {
    const detail =
      typeof json.error === "string"
        ? json.error
        : typeof json.raw === "string" && json.raw.length > 0
          ? json.raw
          : text || `HTTP ${response.status}`;
    throw new Error(`Verifier request failed: ${detail}`);
  }
  return json;
}

/**
 * Concordium CVS exposes HTTP API on :8000 and monitoring (incl. `/health`) on :8001.
 * Prefer an explicit health URL; otherwise derive monitoring from the API base URL.
 */
export function resolveVerifierHealthUrl(
  apiBaseUrl: string,
  healthUrl?: string,
): string {
  if (healthUrl && healthUrl.length > 0) {
    return healthUrl;
  }
  const url = new URL(baseWithoutTrailingSlash(apiBaseUrl));
  if (url.port === "8000" || url.port === "") {
    url.port = "8001";
  }
  url.pathname = "/health";
  url.search = "";
  url.hash = "";
  return url.toString();
}

export async function fetchHealth(
  baseUrl: string,
  healthUrl?: string,
): Promise<VerifierHealth> {
  const url = resolveVerifierHealthUrl(baseUrl, healthUrl);
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Verifier health check failed: ${response.status}`);
  }
  // CVS returns the JSON string "Ok" (not an object).
  const body = (await response.json()) as unknown;
  if (body === "Ok" || body === "ok") {
    return { status: "ok" };
  }
  if (body && typeof body === "object") {
    return body as VerifierHealth;
  }
  return { status: "ok" };
}

export async function createVerificationRequest(
  baseUrl: string,
  body: Record<string, unknown>,
): Promise<Record<string, unknown>> {
  return postJson(
    baseUrl,
    "/verifiable-presentations/create-verification-request",
    body,
  );
}

export async function verifyPresentation(
  baseUrl: string,
  body: Record<string, unknown>,
): Promise<Record<string, unknown>> {
  return postJson(baseUrl, "/verifiable-presentations/verify", body);
}