export type EligibilityPass = {
  wallet: string;
  deadline: number;
  policyId: string;
};

export type EligibilityPassBundle = {
  pass: EligibilityPass;
  signature: `0x${string}`;
};

export const ELIGIBILITY_CONTEXT_STRING = "grotinz-eligibility";

/** Refresh pass when fewer than this many seconds remain. */
export const PASS_EXPIRY_BUFFER_SECONDS = 60;

export type CreateVerificationBody = {
  connectionId: string;
  resourceId: string;
  contextString: string;
};

export type CreateVerificationResponse = {
  sessionId: string;
  auditRecordId: string;
  verificationRequest: Record<string, unknown>;
};

export type VerifyPresentationBody = {
  sessionId: string;
  auditRecordId: string;
  presentation: unknown;
  verificationRequest: Record<string, unknown>;
};

export type CcdChallengeBody = {
  sessionId: string;
  accountAddress: string;
};

export type CcdChallengeResponse = {
  challenge: string;
  expiresAt: number;
};

export type CcdVerifyOwnershipBody = {
  sessionId: string;
  accountAddress: string;
  signature: unknown;
};

export type IssuePassBody = {
  sessionId: string;
  siweMessage: string;
  siweSignature: `0x${string}`;
};

export type IssuePassResponse = {
  pass: EligibilityPass;
  signature: `0x${string}`;
  deadline: number;
  policyId: string;
};