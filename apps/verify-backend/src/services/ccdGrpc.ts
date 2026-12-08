import {
  AccountAddress,
  ConcordiumGRPCClient,
  verifyMessageSignature,
  type AccountTransactionSignature,
} from "@concordium/web-sdk";
import { credentials } from "@grpc/grpc-js";
import { GrpcTransport } from "@protobuf-ts/grpc-transport";

export type VerifyCcdOwnershipFn = (
  accountAddress: string,
  challenge: string,
  signature: unknown,
) => Promise<boolean>;

export type CcdGrpcClient = Pick<ConcordiumGRPCClient, "getAccountInfo">;

export function parseConcordiumGrpcEndpoint(endpoint: string): {
  host: string;
  port: number;
} {
  const trimmed = endpoint.replace(/^https?:\/\//, "");
  const lastColon = trimmed.lastIndexOf(":");
  if (lastColon <= 0) {
    throw new Error(`Invalid CONCORDIUM_GRPC_ENDPOINT: ${endpoint}`);
  }
  const host = trimmed.slice(0, lastColon);
  const port = Number.parseInt(trimmed.slice(lastColon + 1), 10);
  if (Number.isNaN(port)) {
    throw new Error(`Invalid CONCORDIUM_GRPC_ENDPOINT port: ${endpoint}`);
  }
  return { host, port };
}

export function createConcordiumGrpcClient(grpcEndpoint: string): CcdGrpcClient {
  const { host, port } = parseConcordiumGrpcEndpoint(grpcEndpoint);
  const transport = new GrpcTransport({
    host: `${host}:${port}`,
    channelCredentials: credentials.createSsl(),
  });
  return new ConcordiumGRPCClient(transport);
}

export function createCcdOwnershipVerifier(options: {
  grpcEndpoint: string;
  client?: CcdGrpcClient;
}): VerifyCcdOwnershipFn {
  const client = options.client ?? createConcordiumGrpcClient(options.grpcEndpoint);

  return async (accountAddress, challenge, signature) => {
    const address = AccountAddress.fromJSON(accountAddress);
    const accountInfo = await client.getAccountInfo(address);
    return verifyMessageSignature(
      challenge,
      signature as AccountTransactionSignature,
      accountInfo,
    );
  };
}