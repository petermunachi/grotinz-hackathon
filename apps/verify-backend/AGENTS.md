# `apps/verify-backend` (`@grotinz/verify-backend`)

First-party Express service in the monorepo (not a git submodule). Orchestrates Concordium Verify & Access and signs EIP-712 eligibility passes.

Parent: [`../../AGENTS.md`](../../AGENTS.md). Design: [`.ai/specs/2026-11-19-eligibility-pass-design.md`](../../.ai/specs/2026-11-19-eligibility-pass-design.md).

## Dev

```bash
pnpm --filter @grotinz/verify-backend dev    # :8787
pnpm --filter @grotinz/verify-backend test   # vitest + supertest
pnpm --filter @grotinz/verify-backend build
```

Copy `.env.example` to `.env` for local runs. Probe Concordium Credential Verification Service at `VERIFIER_SERVICE_URL` (default `http://localhost:8000`).

## Testing

`createApp(deps)` accepts injectable `fetchVerifierHealth` for route tests without a live verifier.

## Scope

Health, config, pass/SIWE/session, verification create/verify proxies, and CCD ownership challenge/verify (`ccdOwnership.ts`, `ccdGrpc.ts`).