# Eligibility Registry Implementation Plan

> **For agentic workers:** Implement task-by-task. Checkbox steps for tracking.

**Goal:** Verify-once: first gated tx with a valid EIP-712 pass registers the wallet on-chain and emits an event; later txs skip the pass; the app reads registration from the subgraph.

**Architecture:** Extend `EligibilityGate` with `eligibilityRegistered` + auto-register on first `_requireEligible` success; subgraph indexes `EligibilityRegistered` / `EligibilityRevoked`; app `ensurePass` queries subgraph and skips Concordium when registered.

**Tech Stack:** Solidity 0.8.30, Hardhat, The Graph AssemblyScript, Next.js Apollo/fetch GraphQL, existing eligibility helpers.

**Global Constraints:** Keep EligibilityPassLib external (EIP-170); subgraph is read-only UX; chain remains auth; placeholder pass for registered callers: `wallet=msg.sender` (or zero), `deadline=0`, `policyId=0`, `signature=0x`.

---

### Task 1: Contracts — registry + tests

**Files:**
- Modify: `packages/stpm-contracts/platform/contracts/EligibilityGate.sol`
- Modify: `packages/stpm-contracts/platform/test/unit-test/EligibilityPass.test.ts`
- Helper (optional): `packages/stpm-contracts/platform/helpers/eligibility.ts` — export `EMPTY_ELIGIBILITY_PASS` / `EMPTY_ELIGIBILITY_SIGNATURE`

- [x] Add mapping, events, `_requireEligible` short-circuit + register, `revokeEligibility`
- [x] Tests: registers on first create; second create with empty pass succeeds; revoke requires pass again
- [x] `hardhat test test/unit-test/EligibilityPass.test.ts` (7 passing)

### Task 2: Subgraph

**Files:**
- Modify: `packages/stpm-contracts/platform/subgraph/schema.graphql`
- Modify: `packages/stpm-contracts/platform/subgraph/subgraph.template.yaml`
- Modify: `packages/stpm-contracts/platform/subgraph/assemblyscript/mapping.ts` (or new `eligibility.ts` imported from mapping)
- Modify: `packages/stpm-contracts/platform/subgraph/assemblyscript/entities.ts` if helpers needed

- [x] Entity `EligibilityStatus`
- [x] Handlers for `EligibilityRegistered` / `EligibilityRevoked`
- [x] Wire eventHandlers on MarketOperationsManager datasource
- [x] `graph:codegen` + `graph build` OK

### Task 3: App

**Files:**
- Create: GraphQL query for eligibilityStatus
- Modify: `apps/app/hooks/useEligibilityPass.tsx`
- Modify: create/bet/challenge call sites only if they need placeholder when registered
- Modify: `apps/app/lib/eligibility/types.ts` — auth mode union
- Drop reliance on long-lived memory cache as authority (optional short optimistic flag after first tx)

- [x] Query subgraph by wallet (`fetchEligibilityStatus.ts`)
- [x] If registered → empty pass/sig (`registeredPass.ts` + `useEligibilityPass`)
- [x] Else Concordium + SIWE as today (short cache still used until subgraph indexes)
- [x] Call sites unchanged (still use `ensurePass()` → pass/signature)

### Task 4: Verify / notes for deploy

- [x] Contract tests green; subgraph build green
- [x] **Deploy done:** MOM upgraded on Arc (impl 0xAb32…5288); subgraph 1.1.2 already has EligibilityStatus handlers

---

## Spec coverage

| Spec item | Task |
|-----------|------|
| On-chain mapping + events | 1 |
| Auto-register on first pass | 1 |
| Admin revoke | 1 |
| Subgraph entity + handlers | 2 |
| App reads subgraph | 3 |
| Placeholder pass when registered | 1+3 |
| No bot changes | n/a |
