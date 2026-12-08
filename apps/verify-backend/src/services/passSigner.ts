import {
  type Address,
  type Hex,
  keccak256,
  stringToHex,
  hashTypedData,
  type TypedDataDomain,
} from "viem";
import { type PrivateKeyAccount, signTypedData } from "viem/accounts";

export const ELIGIBILITY_POLICY_ID_BYTES32 = keccak256(
  stringToHex("grotinz-age18-denylist-v1"),
);

export const eligibilityPassTypes = {
  EligibilityPass: [
    { name: "wallet", type: "address" },
    { name: "deadline", type: "uint256" },
    { name: "policyId", type: "bytes32" },
  ],
} as const;

export type EligibilityPassMessage = {
  wallet: Address;
  deadline: bigint;
  policyId: Hex;
};

export function policyIdToBytes32(policyIdOrName: string): Hex {
  if (/^0x[0-9a-fA-F]{64}$/.test(policyIdOrName)) {
    return policyIdOrName as Hex;
  }
  return keccak256(stringToHex(policyIdOrName));
}

export function eligibilityPassDomain(args: {
  chainId: number;
  verifyingContract: Address;
}): TypedDataDomain {
  return {
    name: "GrotinzEligibility",
    version: "1",
    chainId: args.chainId,
    verifyingContract: args.verifyingContract,
  };
}

export function hashEligibilityPass(args: {
  domain: TypedDataDomain;
  pass: EligibilityPassMessage;
}): Hex {
  return hashTypedData({
    domain: args.domain,
    types: eligibilityPassTypes,
    primaryType: "EligibilityPass",
    message: args.pass,
  });
}

export async function signEligibilityPassViem(args: {
  account: PrivateKeyAccount;
  domain: TypedDataDomain;
  pass: EligibilityPassMessage;
}): Promise<Hex> {
  return args.account.signTypedData({
    domain: args.domain,
    types: eligibilityPassTypes,
    primaryType: "EligibilityPass",
    message: args.pass,
  });
}

export function createPassSigner(args: {
  privateKey: Hex;
  chainId: number;
  verifyingContract: Address;
  policyId: Hex;
}) {
  const domain = eligibilityPassDomain({
    chainId: args.chainId,
    verifyingContract: args.verifyingContract,
  });

  return {
    policyId: args.policyId,
    domain,
    signEligibilityPass: async (params: {
      wallet: Address;
      deadline: bigint;
      policyId?: Hex;
    }): Promise<Hex> =>
      signTypedData({
        privateKey: args.privateKey,
        domain,
        types: eligibilityPassTypes,
        primaryType: "EligibilityPass",
        message: {
          wallet: params.wallet,
          deadline: params.deadline,
          policyId: params.policyId ?? args.policyId,
        },
      }),
  };
}