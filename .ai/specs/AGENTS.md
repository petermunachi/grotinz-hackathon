# Specs folder — agent guidelines

Use `.ai/specs/` for plans and design docs **before** large or cross-submodule work.

## When to add a spec

- New feature touching more than one app or contracts
- Deploy/infra changes (Coolify, Docker, subgraph)
- Schema or contract upgrades with migration steps

## Spec template

```markdown
# Title

## Problem
What and why (1–3 sentences).

## Scope
- In scope: …
- Out of scope: …

## Affected packages
- [ ] apps/app
- [ ] apps/bot-frontend
- [ ] apps/bot-backend
- [ ] packages/stpm-contracts

## Plan
1. …
2. …

## Verification
Commands to run (e.g. `pnpm contracts:build && pnpm build`).

## Rollout / deploy
Which Dockerfile, env vars, submodule pushes.
```

Keep specs short and actionable. Link to `docs/ARCHITECTURE.md` instead of duplicating system diagrams.
