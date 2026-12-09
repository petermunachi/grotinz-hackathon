import { describe, it, expect } from "vitest";
import { privateKeyToAccount } from "viem/accounts";
import { recoverTypedDataAddress } from "viem";
import {
  ELIGIBILITY_POLICY_ID_BYTES32,
  hashEligibilityPass,
  signEligibilityPassViem,
  eligibilityPassDomain,
} from "../src/services/passSigner";

describe("passSigner", () => {
  it("matches known EIP-712 digest and Hardhat #0 signature", async () => {
    const pk =
      "0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80";
    const account = privateKeyToAccount(pk);
    const domain = eligibilityPassDomain({
      chainId: 31337,
      verifyingContract: "0x5FbDB2315678afecb367f032d93F642f64180aa3",
    });
    const pass = {
      wallet: "0x70997970C51812dc3A010C7d01b50e0d17dc79C8" as const,
      deadline: 2000000000n,
      policyId: ELIGIBILITY_POLICY_ID_BYTES32,
    };

    const digest = hashEligibilityPass({ domain, pass });
    expect(digest).toMatch(/^0x[0-9a-fA-F]{64}$/);

    const sig = await signEligibilityPassViem({ account, domain, pass });
    expect(sig).toBe(
      "0x66b1bdb66081dbf37fb56bffa27c7d4ae519f7e43660b58ea81e140f38834f120b44ddb0674aecc3ff56554ccf7437aae313e973561046b73eab68f79b0aee6f1c",
    );

    const recovered = await recoverTypedDataAddress({
      domain,
      types: {
        EligibilityPass: [
          { name: "wallet", type: "address" },
          { name: "deadline", type: "uint256" },
          { name: "policyId", type: "bytes32" },
        ],
      },
      primaryType: "EligibilityPass",
      message: pass,
      signature: sig,
    });
    expect(recovered.toLowerCase()).toBe(account.address.toLowerCase());
  });

  it("policy id bytes32 matches ethers.id(grotinz-age18-denylist-v1)", () => {
    expect(ELIGIBILITY_POLICY_ID_BYTES32).toBe(
      "0xe939c24efdfa3f801d2bb5005f5309c854afd7b7b298053233bf8f85004f846d",
    );
  });
});