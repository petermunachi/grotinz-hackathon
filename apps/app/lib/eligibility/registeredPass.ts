import type { EligibilityPassBundle } from "./types";

const ZERO_ADDRESS = "0x0000000000000000000000000000000000000000";
const ZERO_BYTES32 =
  "0x0000000000000000000000000000000000000000000000000000000000000000";

/** Contract ignores pass/sig when `eligibilityRegistered[msg.sender]` is true. */
export function emptyEligibilityBundle(
  wallet: string = ZERO_ADDRESS,
): EligibilityPassBundle {
  return {
    pass: {
      wallet,
      deadline: 0,
      policyId: ZERO_BYTES32,
    },
    signature: "0x",
  };
}
