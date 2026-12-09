/**
 * One-shot: CIS-8 link (Arc ETH key) + CIS-8004 agent register on Concordium testnet.
 *
 * Loads ETH key from apps/resolver-agent/.env RESOLVER_PRIVATE_KEY or,
 * if present, apps/grotinz-contracts/platform/.env.arc OWNER_PRIVATE_KEY.
 *
 * Usage:
 *   pnpm --filter @grotinz/resolver-agent exec tsx registry/registerAgent.ts
 */
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import {
  AccountAddress,
  CcdAmount,
  ConcordiumGRPCClient,
  ContractAddress,
  Energy,
  Parameter,
  ReceiveName,
  Transaction,
  TransactionHash,
  buildAccountSigner,
  parseWallet,
} from "@concordium/web-sdk";
import { credentials } from "@grpc/grpc-js";
import { GrpcTransport } from "@protobuf-ts/grpc-transport";
import { privateKeyToAccount } from "viem/accounts";
import type { Hex } from "viem";

const MCP = "https://agent-registry-mcp.concordium.com/mcp";
const NETWORK = "testnet" as const;
const CCD_ACCOUNT = "4PcwwFzBtoimE8PxoydKcjvMqJ7U6uFPJRD1MxfqmuHh7Yu3Br";
const GRPC = "grpc.testnet.concordium.com:20000";
const CIS8 = { index: 12801, subindex: 0 };
const OUT = resolve(__dirname, "./out");

type Json = Record<string, unknown>;

async function mcpCall(name: string, args: Json): Promise<Json> {
  const res = await fetch(MCP, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      jsonrpc: "2.0",
      id: 1,
      method: "tools/call",
      params: { name, arguments: args },
    }),
  });
  const body = (await res.json()) as {
    result?: { content?: { type: string; text?: string }[]; isError?: boolean };
    error?: unknown;
  };
  if (body.error) throw new Error(JSON.stringify(body.error));
  if (body.result?.isError) throw new Error(JSON.stringify(body.result));
  const text = body.result?.content?.[0]?.text;
  if (!text) throw new Error(`Empty MCP result for ${name}: ${JSON.stringify(body)}`);
  return JSON.parse(text) as Json;
}

function loadEthKey(): Hex {
  const candidates = [
    resolve(__dirname, "../.env"),
    resolve(__dirname, "../../../apps/grotinz-contracts/platform/.env.arc"),
  ];
  for (const p of candidates) {
    try {
      const raw = readFileSync(p, "utf8");
      const m =
        raw.match(/^RESOLVER_PRIVATE_KEY=(.+)$/m) ||
        raw.match(/^OWNER_PRIVATE_KEY=(.+)$/m);
      if (m) {
        const v = m[1].trim().replace(/^["']|["']$/g, "");
        if (v.startsWith("0x")) return v as Hex;
      }
    } catch {
      /* continue */
    }
  }
  throw new Error("No ETH private key found");
}

function walletPath(): string {
  return (
    process.env.CONCORDIUM_WALLET_EXPORT_PATH ||
    resolve(__dirname, "../../../infra/concordium-verifier/keys/private.export")
  );
}

function createGrpcClient(): ConcordiumGRPCClient {
  const [host, portStr] = GRPC.split(":");
  const transport = new GrpcTransport({
    host: `${host}:${portStr}`,
    channelCredentials: credentials.createSsl(),
  });
  return new ConcordiumGRPCClient(transport);
}

async function submitUpdate(client: ConcordiumGRPCClient, payload: Json): Promise<string> {
  const receiveName = String(payload.receive_name ?? "");
  const parameterHex = String(payload.parameter_hex ?? "").replace(/^0x/, "");
  const addr = payload.contract_address as { index: number; subindex: number };
  const energy = Number(payload.suggested_energy ?? 50000);
  if (!receiveName || !parameterHex || !addr) {
    writeFileSync(resolve(OUT, "bad-payload.json"), JSON.stringify(payload, null, 2));
    throw new Error("MCP payload missing receive_name/parameter_hex/contract_address");
  }

  const walletExport = parseWallet(readFileSync(walletPath(), "utf8"));
  const sender = AccountAddress.fromBase58(walletExport.value.address);
  const signer = buildAccountSigner(walletExport);
  const next = await client.getNextAccountNonce(sender);

  const updatePayload = {
    amount: CcdAmount.zero(),
    address: ContractAddress.create(addr.index, addr.subindex),
    receiveName: ReceiveName.fromString(receiveName),
    message: Parameter.fromHexString(parameterHex),
  };

  const built = Transaction.updateContract(updatePayload, Energy.create(energy))
    .addMetadata({ sender, nonce: next.nonce })
    .build();
  const signed = await Transaction.signAndFinalize(built, signer);
  const hash = await client.sendTransaction(signed);
  await client.waitForTransactionFinalization(hash);
  return TransactionHash.toHexString(hash);
}

function createGist(cardJson: string): { gistId: string; user: string; rawUrl: string } {
  mkdirSync(OUT, { recursive: true });
  const cardPath = resolve(OUT, "agent-card.json");
  writeFileSync(cardPath, cardJson);
  const out = execFileSync(
    "gh",
    ["gist", "create", cardPath, "--public", "--desc", "Grotinz Resolver Agent Card"],
    { encoding: "utf8" },
  ).trim();
  const m = out.match(/gist\.github\.com\/([^/\s]+)\/([a-f0-9]+)/i);
  if (!m) throw new Error(`Could not parse gist URL from: ${out}`);
  const user = m[1];
  const gistId = m[2];
  // Stable latest-raw URL (no revision hash) so PATCH does not break agent_uri / metadata_hash
  const rawUrl = `https://gist.githubusercontent.com/${user}/${gistId}/raw/agent-card.json`;
  console.log(`Gist: ${out}`);
  console.log(`Stable raw: ${rawUrl}`);
  return { gistId, user, rawUrl };
}

function updateGist(gistId: string, user: string, cardJson: string): string {
  writeFileSync(resolve(OUT, "agent-card.json"), cardJson);
  const body = JSON.stringify({
    files: { "agent-card.json": { content: cardJson } },
  });
  execFileSync("gh", ["api", "-X", "PATCH", `gists/${gistId}`, "--input", "-"], {
    input: body,
    encoding: "utf8",
  });
  const rawUrl = `https://gist.githubusercontent.com/${user}/${gistId}/raw/agent-card.json`;
  console.log(`Updated gist ${gistId}`);
  console.log(`Stable raw: ${rawUrl}`);
  return rawUrl;
}

async function main() {
  mkdirSync(OUT, { recursive: true });
  const ethKey = loadEthKey();
  const account = privateKeyToAccount(ethKey);
  const pub = account.publicKey.startsWith("0x")
    ? account.publicKey.slice(2)
    : account.publicKey;
  console.log(`ETH: ${account.address}`);
  console.log(`CCD: ${CCD_ACCOUNT}`);

  const canon = await mcpCall("build_cis8_canonical_bytes", {
    network: NETWORK,
    concordium_account: CCD_ACCOUNT,
    external_namespace: "eip155:5042002",
    external_key_namespace: "eip155:5042002",
    external_key_type: "secp256k1-uncompressed",
    external_public_key_hex: pub,
    proof_scheme: "ethereum-personal-sign",
  });
  const bytesHex = String(canon.bytes_hex ?? "");
  const sig = await account.signMessage({
    message: { raw: `0x${bytesHex}` as Hex },
  });

  const cis8Payload = await mcpCall("build_cis8_register", {
    network: NETWORK,
    sender: CCD_ACCOUNT,
    external_key: {
      namespace: "eip155:5042002",
      key_type: "secp256k1-uncompressed",
      public_key_hex: pub,
    },
    proof: { scheme: "ethereum-personal-sign", signature_hex: sig.slice(2) },
  });
  writeFileSync(resolve(OUT, "cis8-register-payload.json"), JSON.stringify(cis8Payload, null, 2));

  const client = createGrpcClient();
  const cis8Tx = await submitUpdate(client, cis8Payload);
  console.log(`CIS-8 tx: ${cis8Tx}`);

  // Placeholder gist → rebuild card with real raw URL → PATCH same gist with exact bytes
  const placeholder = createGist('{"placeholder":true}\n');
  const finalCard = await mcpCall("build_agent_card", {
    network: NETWORK,
    name: "Grotinz Resolver",
    description:
      "Deterministic AI market resolver for Grotinz: reads resultSources, timestamps evidence on Concordium, proposes setResult on Arc.",
    agent_uri: placeholder.rawUrl,
    owner_account: CCD_ACCOUNT,
    skills: [
      {
        id: "resolve-market",
        name: "Resolve market",
        description: "Fetch source of truth and call setResult as authorizedResolver",
        tags: ["prediction-market", "resolver"],
      },
    ],
    provider: { organization: "Grotinz" },
  });
  writeFileSync(resolve(OUT, "agent-card-build.json"), JSON.stringify(finalCard, null, 2));

  const cardStr =
    typeof finalCard.card_json === "string"
      ? finalCard.card_json
      : JSON.stringify(finalCard.card ?? finalCard, null, 2);
  const metadataHash = String(finalCard.metadata_hash_hex ?? "").replace(/^0x/, "");
  if (metadataHash.length !== 64) {
    throw new Error(`Bad metadata_hash_hex in agent-card-build.json`);
  }
  const agentUri = updateGist(placeholder.gistId, placeholder.user, cardStr);

  const registerPayload = await mcpCall("build_register", {
    network: NETWORK,
    sender: CCD_ACCOUNT,
    agent_uri: agentUri,
    metadata_hash_hex: metadataHash,
    external_reference: {
      kind: "Cis8",
      contract_address: CIS8,
      key: {
        namespace: "eip155:5042002",
        key_type: "secp256k1-uncompressed",
        public_key_hex: pub,
      },
    },
  });
  writeFileSync(resolve(OUT, "cis8004-register-payload.json"), JSON.stringify(registerPayload, null, 2));

  const regTx = await submitUpdate(client, registerPayload);
  console.log(`CIS-8004 tx: ${regTx}`);

  // Resolve badge via external key
  const found = await mcpCall("agent_by_external_reference", {
    network: NETWORK,
    external_reference: {
      kind: "Cis8",
      contract_address: CIS8,
      key: {
        namespace: "eip155:5042002",
        key_type: "secp256k1-uncompressed",
        public_key_hex: pub,
      },
    },
  });
  writeFileSync(resolve(OUT, "agent-lookup.json"), JSON.stringify(found, null, 2));
  const badge = String(found?.token_address ?? "");

  const summary = {
    ethAddress: account.address,
    concordiumAccount: CCD_ACCOUNT,
    agentUri,
    metadataHash,
    cis8Tx,
    cis8004Tx: regTx,
    agentBadge: badge,
    checkBadgeUrl: badge
      ? `https://agent-registry-mcp.concordium.com/v1/check-badge/${badge}?network=testnet`
      : null,
  };
  writeFileSync(resolve(OUT, "registration-summary.json"), JSON.stringify(summary, null, 2));
  console.log(JSON.stringify(summary, null, 2));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
