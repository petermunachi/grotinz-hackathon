import { describe, it, expect } from "vitest";
import { buildRequestedClaims } from "../src/services/claims";

describe("buildRequestedClaims", () => {
  it("builds age AttributeInRange and country AttributeNotInSet", () => {
    const claims = buildRequestedClaims({
      requiredAge: 18,
      blockedCountries: ["US", "KP"],
      now: new Date("2026-11-19T00:00:00Z"),
    });
    expect(claims.statements).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          type: "AttributeInRange",
          attributeTag: "dob",
          lower: "19000101",
        }),
        expect.objectContaining({
          type: "AttributeNotInSet",
          attributeTag: "countryOfResidence",
          set: ["US", "KP"],
        }),
      ]),
    );
    const ageStmt = claims.statements.find((s) => s.type === "AttributeInRange");
    expect(ageStmt?.upper).toBe("20081119");
  });
});