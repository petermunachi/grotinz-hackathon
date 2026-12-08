import type { Signer } from "ethers";
import { createSiweMessage } from "viem/siwe";

import { getAppUrl, getSiweDomain } from "./config";

export async function buildAndSignSiwe(args: {
  signer: Signer;
  address: string;
  chainId: number;
}): Promise<{ siweMessage: string; siweSignature: `0x${string}` }> {
  const nonce =
    typeof crypto !== "undefined" && crypto.randomUUID
      ? crypto.randomUUID().replace(/-/g, "")
      : `${Date.now()}${Math.random().toString(16).slice(2)}`;

  const siweMessage = createSiweMessage({
    address: args.address as `0x${string}`,
    domain: getSiweDomain(),
    uri: getAppUrl(),
    version: "1",
    chainId: args.chainId,
    nonce,
    statement: "Sign in to Grotinz eligibility",
  });

  const siweSignature = (await args.signer.signMessage(siweMessage)) as `0x${string}`;
  return { siweMessage, siweSignature };
}