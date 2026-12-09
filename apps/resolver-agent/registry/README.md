# Agent Registry one-time setup (Grotinz Resolver)

Scripted checklist for Concordium **testnet** CIS-8 (ETH link) + CIS-8004 (agent badge). Uses the Arc deploy/owner ETH key and the Docker CVS Concordium `private.export`.

## Prerequisites

- Concordium testnet account in `infra/concordium-verifier/keys/private.export` (funded + identity-backed)
- Resolver ETH private key (same as contract deploy / `OWNER_PRIVATE_KEY`)
- Public HTTPS URL for the Agent Card JSON
- MCP: `https://agent-registry-mcp.concordium.com/mcp` (network **testnet**)
- REST docs: https://agent-registry-mcp.concordium.com/docs

Confirm contracts: MCP `contract_info` on testnet (expect CIS-8 ≈ `<12801,0>`, CIS-8004 ≈ `<12802,0>`).

## 1. Derive uncompressed ETH public key

From monorepo root (after `pnpm install`):

```bash
pnpm --filter @grotinz/resolver-agent exec tsx registry/deriveUncompressedPubkey.ts 0xYOUR_RESOLVER_PRIVATE_KEY
```

Save `address` and `uncompressedPublicKeyHex`.

## 2. CIS-8 — link ETH key to Concordium account

1. MCP `build_cis8_canonical_bytes`:
   - `concordium_account` = address from `private.export`
   - `external_namespace` = `eip155:5042002`
   - `external_key_namespace` = `eip155:5042002`
   - `external_key_type` = `secp256k1-uncompressed`
   - `external_public_key_hex` = value from step 1 (no `0x`)
   - `proof_scheme` = `ethereum-personal-sign`
2. Personal-sign the returned canonical bytes with the resolver ETH key.
3. MCP `build_cis8_register` with the same key fields + signature.
4. Sign & submit the payload with the Concordium wallet (`private.export`).
5. Check `owner_of_key` resolves to your Concordium account.

## 3. Agent Card

1. MCP `build_agent_card` — name `Grotinz Resolver`, skill `resolve-market`, owner = Concordium account, `agent_uri` = your public URL.
2. Host the returned JSON **byte-for-byte** at that URL.
3. Keep `metadata_hash_hex`.

## 4. CIS-8004 register with Cis8 reference

1. MCP `build_register` with `agent_uri`, `metadata_hash_hex`, and `external_reference` kind `Cis8` pointing at testnet CIS-8 + the ETH key fields.
2. Sign & submit with Concordium.
3. Save the **badge** (Base58 token address) and `token_id`.

## 5. Verify

```bash
curl -s "https://agent-registry-mcp.concordium.com/v1/check-badge/YOUR_BADGE"
curl -s "https://agent-registry-mcp.concordium.com/v1/verify-agent-card/YOUR_BADGE"
```

## 6. Env for resolver-agent

```env
AGENT_BADGE=<badge>
AGENT_CARD_URI=<agent_uri>
RESOLVER_ETH_ADDRESS=<0x address from step 1>
CONCORDIUM_WALLET_EXPORT_PATH=../../infra/concordium-verifier/keys/private.export
RESOLVER_PRIVATE_KEY=0x...
```

Paste the badge + CCDExplorer register txs into the hackathon project page.
