# Eligibility registry (verify-once) — design

## Problem

Users must re-run Concordium ID + SIWE whenever the in-memory EIP-712 pass cache misses (reload, expiry ~15m). For this product, age ≥ 18 and country denylist are effectively durable, so we want **verify once per wallet**, then create/bet/challenge without Concordium or client cache.

## Scope

**In scope**

- On-chain `eligibilityRegistered` mapping + `EligibilityRegistered` event
- Auto-register on first successful gated tx (valid pass)
- Subgraph entity + handler; app reads eligibility from subgraph (not `eth_call` in the happy path)
- App: skip Concordium/SIWE when subgraph says registered; pass dummy pass args when already registered
- Optional admin revoke
- Contract tests + subgraph schema + app query/hook updates
- Redeploy / upgrade MOM on Arc testnet + Goldsky subgraph update

**Out of scope**

- Changing Concordium age/country claim statements
- CCD ownership (already dropped for pure EVM path)
- Bot apps
- Using subgraph as authorization for the contract (chain remains source of truth)

## Affected packages

- [x] `apps/grotinz-contracts` — EligibilityGate, EligibilityPassLib usage, tests, subgraph
- [x] `apps/app` — `useEligibilityPass`, create/bet/challenge call sites, GraphQL query
- [ ] `apps/bot-frontend` / `apps/bot-backend` — no
- [ ] `apps/verify-backend` — still issues pass for **first** verify only; no registry there

## On-chain design

Extend `EligibilityGate`:

```solidity
mapping(address => bool) public eligibilityRegistered;

event EligibilityRegistered(
  address indexed wallet,
  bytes32 indexed policyId,
  uint256 timestamp
);

event EligibilityRevoked(address indexed wallet, bytes32 indexed policyId);
```

`_requireEligible(pass, signature)`:

1. If `eligibilityRegistered[msg.sender]` → return (ignore pass/signature).
2. Else run existing `EligibilityPassLib.requireEligible(...)`.
3. Then `eligibilityRegistered[msg.sender] = true` and emit `EligibilityRegistered(msg.sender, acceptedPolicyId, block.timestamp)`.

`revokeEligibility(address wallet)` — `DEFAULT_ADMIN_ROLE` only; clears mapping + emits `EligibilityRevoked`.

**ABI note:** create/commit/challenge keep `pass` + `signature` args. When already registered, app may pass empty/zero placeholder values; contract must not require a valid signature in that branch.

**Upgrade:** use existing `__gap` / UUPS path; storage append `eligibilityRegistered` carefully (mapping is fine after existing slots; shrink gap by 1 if a new scalar is added — mapping takes one slot for the root).

**Bytecode:** keep crypto in `EligibilityPassLib`; registration logic stays in the gate mixin.

## Subgraph

- Entity `EligibilityStatus`:
  - `id: ID!` — wallet address (lowercase)
  - `wallet: Bytes!`
  - `policyId: Bytes!`
  - `registeredAt: BigInt!`
  - `registeredTx: Bytes!`
  - `revoked: Boolean!` (default false; set true on revoke)
- Map `EligibilityRegistered` / `EligibilityRevoked` on MarketOperationsManager (same address as today).
- App query: `eligibilityStatus(id: $wallet)`.

## App flow

```
ensureEligible(wallet):
  status = subgraph.eligibilityStatus(wallet)
  if status && !status.revoked:
    return { mode: "registered" }   // no Concordium, no SIWE
  else:
    open ConcordiumVerifyGate → SIWE → pass bundle
    return { mode: "pass", pass, signature }

create / bet / challenge:
  auth = await ensureEligible()
  if auth.mode === "registered":
    call contract(pass=placeholder, signature=0x)
  else:
    call contract(pass, signature)  // first tx registers on-chain
```

**Indexing lag:** after first success, wait for subgraph (poll/refetch) or optimistic local “pending registered” until entity appears. Do **not** use in-memory pass as long-term authority.

## Trust model

| Layer | Role |
|-------|------|
| Concordium VP + SIWE + EIP-712 | One-time proof for first registration |
| `eligibilityRegistered` on MOM | Authoritative for later txs |
| Subgraph | Fast read replica for UX |
| Admin revoke | Escape hatch if policy/wallet must be cleared |

## Verification

- Contract unit tests: first tx with valid pass registers; second tx with empty pass succeeds; unregistered + bad pass reverts; revoke then requires pass again
- Subgraph build/codegen
- App: GraphQL query + ensure path unit/integration as existing patterns allow
- `pnpm contracts:build && pnpm --filter @grotinz/contracts test` (+ app lint/typecheck as needed)

## Rollout

1. Deploy/upgrade MOM with registry on Arc testnet
2. Set signer/policy unchanged
3. Deploy updated subgraph (Goldsky) from new start block or with handlers for new events
4. Ship app that prefers subgraph, falls back to Concordium verify

## Spec self-review

- No placeholder TODOs for core behavior
- Subgraph is read path only; contract still enforces
- Placeholder pass values for registered path must be defined in the plan (zeros / empty bytes)
- PolicyId stored on event for audit; revoke clears registration regardless of policy unless we later key by policy (v1: single accepted policy)
