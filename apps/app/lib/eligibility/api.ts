import { getVerifyBackendUrl } from "./config";
import type {
  CcdChallengeBody,
  CcdChallengeResponse,
  CcdVerifyOwnershipBody,
  CreateVerificationBody,
  CreateVerificationResponse,
  IssuePassBody,
  IssuePassResponse,
  VerifyPresentationBody,
} from "./types";

export class VerifyBackendError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "VerifyBackendError";
    this.status = status;
  }
}

async function postJson<TResponse>(
  path: string,
  body: unknown,
): Promise<TResponse> {
  const url = `${getVerifyBackendUrl()}${path}`;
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
      typeof json.error === "string" ? json.error : `HTTP ${response.status}`;
    throw new VerifyBackendError(detail, response.status);
  }

  return json as TResponse;
}

export function createVerification(
  body: CreateVerificationBody,
): Promise<CreateVerificationResponse> {
  return postJson<CreateVerificationResponse>("/v1/verification/create", body);
}

export function verifyPresentation(
  body: VerifyPresentationBody,
): Promise<Record<string, unknown>> {
  return postJson<Record<string, unknown>>("/v1/verification/verify", body);
}

export function requestCcdChallenge(
  body: CcdChallengeBody,
): Promise<CcdChallengeResponse> {
  return postJson<CcdChallengeResponse>("/v1/ccd/challenge", body);
}

export function verifyCcdOwnership(
  body: CcdVerifyOwnershipBody,
): Promise<{ verified: boolean }> {
  return postJson<{ verified: boolean }>("/v1/ccd/verify-ownership", body);
}

export function issuePass(body: IssuePassBody): Promise<IssuePassResponse> {
  return postJson<IssuePassResponse>("/v1/pass", body);
}