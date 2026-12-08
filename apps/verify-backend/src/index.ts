import "dotenv/config";
import { createApp } from "./app";
import { loadConfig } from "./config";
import {
  createVerificationRequest,
  fetchHealth,
  verifyPresentation,
} from "./services/verifierClient";
import { createSessionStore } from "./services/sessionStore";
import { createCcdOwnershipVerifier } from "./services/ccdGrpc";
import { createPassSigner, policyIdToBytes32 } from "./services/passSigner";
import type { Hex } from "viem";

const config = loadConfig();
const sessionStore = createSessionStore();

const policyIdBytes32 = policyIdToBytes32(config.eligibilityPolicyId);

let signEligibilityPass:
  | ((args: {
      wallet: `0x${string}`;
      deadline: bigint;
      policyId: Hex;
    }) => Promise<Hex>)
  | undefined;

if (config.eligibilitySignerPrivateKey && config.eligibilityVerifyingContract) {
  const passSigner = createPassSigner({
    privateKey: config.eligibilitySignerPrivateKey as Hex,
    chainId: config.eligibilityChainId,
    verifyingContract: config.eligibilityVerifyingContract as `0x${string}`,
    policyId: policyIdBytes32,
  });
  signEligibilityPass = (args) => passSigner.signEligibilityPass(args);
}

const app = createApp({
  fetchVerifierHealth: () =>
    fetchHealth(config.verifierServiceUrl, config.verifierHealthUrl),
  sessionStore,
  createVerificationRequest: (body) =>
    createVerificationRequest(config.verifierServiceUrl, body),
  verifyPresentation: (body) =>
    verifyPresentation(config.verifierServiceUrl, body),
  requiredAge: config.requiredAge,
  blockedCountries: config.blockedCountries,
  concordiumNetwork: config.concordiumNetwork,
  verifyCcdOwnership: createCcdOwnershipVerifier({
    grpcEndpoint: config.concordiumGrpcEndpoint,
  }),
  policyIdBytes32,
  passTtlSeconds: config.eligibilityPassTtlSeconds,
  signEligibilityPass,
  siweDomain: config.siweDomain,
  siweUri: config.siweUri,
});

app.listen(config.port, () => {
  console.log(`@grotinz/verify-backend listening on port ${config.port}`);
});