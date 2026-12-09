import { readFileSync } from "node:fs";
import {
  AccountAddress,
  ConcordiumGRPCClient,
  DataBlob,
  TransactionHash,
  buildAccountSigner,
  parseWallet,
} from "@concordium/web-sdk";
import { Transaction } from "@concordium/web-sdk";
import { credentials } from "@grpc/grpc-js";
import { GrpcTransport } from "@protobuf-ts/grpc-transport";

export type AnchorResult = {
  transactionHash: string;
  explorerUrl: string;
};

export type AnchorEvidenceFn = (evidenceHashHex: string) => Promise<AnchorResult>;

function parseGrpcEndpoint(endpoint: string): { host: string; port: number } {
  const trimmed = endpoint.replace(/^https?:\/\//, "");
  const lastColon = trimmed.lastIndexOf(":");
  if (lastColon <= 0) {
    throw new Error(`Invalid CONCORDIUM_GRPC_ENDPOINT: ${endpoint}`);
  }
  const host = trimmed.slice(0, lastColon);
  const port = Number.parseInt(trimmed.slice(lastColon + 1), 10);
  if (!host || Number.isNaN(port)) {
    throw new Error(`Invalid CONCORDIUM_GRPC_ENDPOINT: ${endpoint}`);
  }
  return { host, port };
}

function evidenceHashToArrayBuffer(hex: string): ArrayBuffer {
  const normalized = hex.startsWith("0x") ? hex.slice(2) : hex;
  if (normalized.length !== 64) {
    throw new Error(`evidence hash must be 32 bytes hex, got length ${normalized.length}`);
  }
  const buf = Buffer.from(normalized, "hex");
  return buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength);
}

export function createConcordiumAnchor(opts: {
  grpcEndpoint: string;
  walletExportPath: string;
  explorerTxBase: string;
}): AnchorEvidenceFn {
  const { host, port } = parseGrpcEndpoint(opts.grpcEndpoint);
  const transport = new GrpcTransport({
    host: `${host}:${port}`,
    channelCredentials: credentials.createSsl(),
  });
  const client = new ConcordiumGRPCClient(transport);

  return async (evidenceHashHex: string): Promise<AnchorResult> => {
    const walletFile = readFileSync(opts.walletExportPath, "utf8");
    const walletExport = parseWallet(walletFile);
    const sender = AccountAddress.fromBase58(walletExport.value.address);
    const signer = buildAccountSigner(walletExport);
    const nextNonce = await client.getNextAccountNonce(sender);
    const data = new DataBlob(evidenceHashToArrayBuffer(evidenceHashHex));

    const built = Transaction.registerData({ data })
      .addMetadata({
        sender,
        nonce: nextNonce.nonce,
      })
      .build();

    const signed = await Transaction.signAndFinalize(built, signer);
    const transactionHash = await client.sendTransaction(signed);
    await client.waitForTransactionFinalization(transactionHash);

    const hashStr = TransactionHash.toHexString(transactionHash);

    return {
      transactionHash: hashStr,
      explorerUrl: `${opts.explorerTxBase.replace(/\/$/, "")}/${hashStr}`,
    };
  };
}
