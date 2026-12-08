# AI Resolver Implementation Plan

> **For agentic workers:** Implement task-by-task. Checkbox steps for tracking.  
> **Design:** [2026-11-26-ai-resolver-design.md](./2026-11-26-ai-resolver-design.md)

**Goal:** Authorized resolver agent resolves markets with Concordium evidence timestamps and Agent Registry badge wiring.

**Architecture:** `authorizedResolver` on MOM; `apps/resolver-agent` fetches SoT → RegisterData → `setResult`.

**Tech Stack:** Solidity 0.8.30, Hardhat, Express, vitest, viem, `@concordium/web-sdk`, The Graph AS.

## Global Constraints

- Do not commit unless user asks
- Submodule remotes: contracts in `packages/stpm-contracts`; app in `apps/app`; parent for `apps/resolver-agent`
- Arc chain id `5042002`; Concordium testnet
- No LLM; no Coolify Dockerfile in this work

---

### Task 1: Contracts — authorizedResolver

**Files:**
- Modify: `packages/stpm-contracts/platform/contracts/MarketOutcomeOracle.sol`
- Create/Modify: Hardhat test for authorized resolver
- Modify: subgraph schema + `result-update-action.ts` + mapping case

- [x] Add storage, setter, setResult auth, ResolverSetResult
- [x] Tests pass
- [x] Subgraph enum + mapping

### Task 2: resolver-agent package

**Files:** `apps/resolver-agent/**`

- [x] Scaffold package + health + resolve pipeline + tests
- [x] registry README + pubkey helper

### Task 3: App receipt UI

- [x] Show resolver badge + evidence when receipt available

### Task 4: Verify

- [x] Hardhat AuthorizedResolver + resolver-agent tests; Arc upgrade doc; graph codegen (AS) OK — full `pnpm contracts:build` still hits pre-existing missing `@graphql-codegen/cli` in contracts package
