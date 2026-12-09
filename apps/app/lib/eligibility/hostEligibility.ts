export type HostEligibilityStatus = {
  id: string;
  revoked: boolean;
  registeredAt?: string;
} | null | undefined;

export function isActiveHostEligibility(
  status: HostEligibilityStatus,
): boolean {
  return Boolean(status && status.revoked === false);
}