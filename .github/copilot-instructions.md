# Copilot Instructions — Grotinz Hackathon

> **Canonical instructions: [`AGENTS.md`](../AGENTS.md)** at the repository root.

## Quick reference

- **Workspace**: pnpm + Turborepo; Node 22.18.0; apps under `apps/*`.
- **Build**: `pnpm install`
- **Verify**: `pnpm lint` when relevant

## Package names (for `pnpm --filter`)

| Path | Filter name |
|------|-------------|
| `apps/app` | `grotinz-app` |
| `apps/verify-backend` | `@grotinz/verify-backend` |
| `apps/resolver-agent` | `@grotinz/resolver-agent` |
| `apps/checker-agent` | `@grotinz/checker-agent` |
| `apps/grotinz-contracts` | `@grotinz/contracts` |

## Docker / deploy

- Architecture: `docs/ARCHITECTURE.md`. Product plan: `Doc.md`.

For full conventions and guardrails, see **[`AGENTS.md`](../AGENTS.md)**.
