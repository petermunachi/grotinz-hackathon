import { type Address, type Hex, recoverMessageAddress } from "viem";
import { parseSiweMessage, validateSiweMessage } from "viem/siwe";

export type SiweVerifyOptions = {
  domain?: string;
  uri?: string;
};

export async function verifySiwe(
  siweMessage: string,
  siweSignature: Hex,
  options?: SiweVerifyOptions,
): Promise<Address> {
  const fields = parseSiweMessage(siweMessage);
  if (!fields.address) {
    throw new Error("SIWE message missing address");
  }

  const structurallyValid = validateSiweMessage({
    message: fields,
    domain: options?.domain,
    address: fields.address,
  });
  if (!structurallyValid) {
    throw new Error("Invalid SIWE message fields");
  }

  if (options?.domain && fields.domain !== options.domain) {
    throw new Error("SIWE domain mismatch");
  }
  if (options?.uri && fields.uri !== options.uri) {
    throw new Error("SIWE uri mismatch");
  }

  const recovered = await recoverMessageAddress({
    message: siweMessage,
    signature: siweSignature,
  });
  if (recovered.toLowerCase() !== fields.address.toLowerCase()) {
    throw new Error("Invalid SIWE signature");
  }

  return fields.address;
}