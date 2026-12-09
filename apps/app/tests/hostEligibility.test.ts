import { isActiveHostEligibility } from "../lib/eligibility/hostEligibility";

describe("isActiveHostEligibility", () => {
  it("returns false for null/undefined", () => {
    expect(isActiveHostEligibility(null)).toBe(false);
    expect(isActiveHostEligibility(undefined)).toBe(false);
  });

  it("returns true when status exists and not revoked", () => {
    expect(
      isActiveHostEligibility({
        id: "0xabc",
        revoked: false,
        registeredAt: "1",
      }),
    ).toBe(true);
  });

  it("returns false when revoked", () => {
    expect(
      isActiveHostEligibility({
        id: "0xabc",
        revoked: true,
        registeredAt: "1",
      }),
    ).toBe(false);
  });
});