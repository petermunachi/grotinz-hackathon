# Grotinz — Agent Guide

Canonical instructions for **Cursor**, **GitHub Copilot**, and **Claude Code** working on the Concordium Trusted Agents hackathon snapshot.

## What this repo is

pnpm + Turborepo workspace for **Grotinz**: identity-gated P2P prediction markets (Ethereum bets + Concordium identity/agents/evidence).

| Path | Package name | Stack | Role |
|------|--------------|-------|------|
| `apps/app` | `grotinz-app` | Next.js 13, Redux, Apollo, wagmi | Grotinz dApp |
| `apps/verify-backend` | `@grotinz/verify-backend` | Express | Eligibility pass signer + Verify & Access |
| `apps/resolver-agent` | `@grotinz/resolver-agent` | Express + Gemini | AI market resolver + Concordium anchors |
| `apps/checker-agent` | `@grotinz/checker-agent` | Express + Gemini | Dispute checker voters |
| `apps/grotinz-contracts` | `@grotinz/contracts` | TypeScript bindings | Vendored ABIs / Typechain / Graph helpers |

On-chain markets are deployed on Arc testnet. Solidity sources are omitted; use `@grotinz/contracts` for app bindings.

## Prerequisites

- Node **22.18.0** (`.nvmrc`)
- pnpm **9+**

## Commands (run from repo root)

```bash
pnpm install
pnpm --filter grotinz-app dev
pnpm --filter @grotinz/verify-backend dev
pnpm --filter @grotinz/resolver-agent dev
pnpm --filter @grotinz/checker-agent dev
```

## Guardrails

- Never commit `.env`, private keys, Concordium `private.export`, or `.checker-wallets.json`.
- Prefer smallest diffs; match existing patterns.
- Do not commit unless the user asks (except when they explicitly request push/publish).

## Nested agent docs

| Path | Focus |
|------|--------|
| `apps/app/AGENTS.md` | Grotinz Next.js app |
| `apps/verify-backend/AGENTS.md` | Pass issuer |
| `apps/resolver-agent/AGENTS.md` | Resolver agent |
| `Doc.md` | Hackathon plan |
| `.ai/specs/AGENTS.md` | How to write specs/plans |
