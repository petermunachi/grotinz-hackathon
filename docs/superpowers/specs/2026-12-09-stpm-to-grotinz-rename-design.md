# STPM → Grotinz in-tree rename

## Problem

The hackathon snapshot still brands the contracts workspace and several infra/docs paths as **STPM** (`apps/stpm-contracts`, `@stpm/contracts`, `STPM_*` relayer env, historical `.ai/specs` paths). Everything else is already Grotinz; leftover STPM identifiers confuse publish review and package naming.

## Goals

- Full in-tree scrub of `stpm` / `@stpm` / `STPM` → Grotinz equivalents.
- Workspace package and folder names match other `@grotinz/*` apps.
- No shim alias left behind.

## Non-goals

- Renaming the local checkout folder `stpm-monorepo`.
- Renaming git remotes or the GitHub/Origin repository.
- Changing on-chain bytecode, Arc addresses, or Goldsky subgraph slugs (already Grotinz).
- Unrelated dirty worktree changes (lobby images, etc.) except where they still contain `stpm`.

## Approach

**Mechanical rename + path move (no compatibility shim):**

1. `git mv apps/stpm-contracts apps/grotinz-contracts`
2. Package name `@stpm/contracts` → `@grotinz/contracts`
3. Update all imports, tsconfig path aliases, Next transpile list, Docker comments, seed scripts, agent docs
4. Relayer scrub: `STPM_*` → `GROTINZ_*`, `stpm-polygon` → `grotinz-polygon` (and related id/name/webhook/redis prefixes)
5. Rewrite `.ai/specs/**` and other docs that still say `packages/stpm-contracts` / `@stpm/contracts` / STPM
6. `pnpm install` at repo root to refresh workspace links and `pnpm-lock.yaml`

## Mapping

| From | To |
|------|----|
| `apps/stpm-contracts` | `apps/grotinz-contracts` |
| `packages/stpm-contracts` (docs/legacy paths) | `apps/grotinz-contracts` |
| `@stpm/contracts` | `@grotinz/contracts` |
| `STPM_*` env keys | `GROTINZ_*` |
| `stpm-polygon` / `STPM Polygon` | `grotinz-polygon` / `Grotinz Polygon` |
| `stpm-webhook` / `/stpm-webhook` | `grotinz-webhook` / `/grotinz-webhook` |
| `oz-relayer-stpm` | `oz-relayer-grotinz` |
| Narrative “STPM” in docs/relayer README | “Grotinz” |

## Affected packages / trees

- [x] `apps/grotinz-contracts` (renamed from `apps/stpm-contracts`)
- [x] `apps/app` (imports, tsconfig, next.config, Dockerfile comment)
- [x] `apps/resolver-agent` (path comments / env path hints)
- [x] `infra/openzeppelin-relayer/**`
- [x] `infra/start.sh`
- [x] `scripts/**`
- [x] Root docs: `README.md`, `AGENTS.md`, `CLAUDE.md`, `docs/ARCHITECTURE.md`
- [x] `.ai/specs/**`
- [x] `.github/copilot-instructions.md` if present
- [ ] Checkout folder / remotes (explicitly out of scope)

## Verification

Success criteria:

1. `rg -i 'stpm|@stpm'` over the repo (excluding `node_modules`, `.git`, and this rename’s own `docs/superpowers/**` design/plan files that document the From→To mapping) returns **no matches**. Lockfile must link `@grotinz/contracts`.
2. `pnpm install` succeeds; workspace links `@grotinz/contracts` → `apps/grotinz-contracts`.
3. `pnpm --filter grotinz-app typecheck` (or equivalent) succeeds, or at least TypeScript resolves `@grotinz/contracts/*` path aliases.

## Rollout

Local/publish tree only. No deploy required beyond existing Arc/Goldsky endpoints. Anyone with old `STPM_*` relayer env must rename keys to `GROTINZ_*` when using the OZ relayer stack.

## Risks

- Missed string in generated locale blobs or lockfile — mitigate with final `rg` gate.
- Relayer config id change breaks a running local OZ container until recreate — acceptable for local-dev-only stack.
