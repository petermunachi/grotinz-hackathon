import { describe, it, expect } from "vitest";
import { createSessionStore } from "../src/services/sessionStore";

describe("sessionStore", () => {
  it("tracks VP flag and allows pass eligibility without CCD", () => {
    const store = createSessionStore();
    const id = store.create();
    expect(store.get(id)?.vpVerified).toBe(false);
    expect(store.isEligibleForPass(id)).toBeUndefined();
    store.markVpVerified(id);
    expect(store.isEligibleForPass(id)?.vpVerified).toBe(true);
    store.markCcdVerified(id, "ccd-123");
    const session = store.get(id);
    expect(session?.ccdOwnershipVerified).toBe(true);
    expect(session?.ccdAccount).toBe("ccd-123");
  });
});