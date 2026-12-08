/**
 * Derive uncompressed secp256k1 public key hex (no 0x) from an Ethereum private key.
 *
 * Usage:
 *   pnpm exec tsx registry/deriveUncompressedPubkey.ts 0xYOUR_PRIVATE_KEY
 */
import { privateKeyToAccount } from "viem/accounts";

function main(): void {
  const key = process.argv[2];
  if (!key || !key.startsWith("0x")) {
    console.error("Usage: tsx registry/deriveUncompressedPubkey.ts 0x<privateKey>");
    process.exit(1);
  }
  const account = privateKeyToAccount(key as `0x${string}`);
  // viem publicKey is 0x-prefixed uncompressed (65 bytes / 130 hex chars after 0x)
  const uncompressedPublicKeyHex = account.publicKey.startsWith("0x")
    ? account.publicKey.slice(2)
    : account.publicKey;
  console.log(
    JSON.stringify(
      {
        address: account.address,
        uncompressedPublicKeyHex,
        note: "Use uncompressedPublicKeyHex (no 0x) with build_cis8_canonical_bytes; namespace eip155:5042002",
      },
      null,
      2,
    ),
  );
}

main();
