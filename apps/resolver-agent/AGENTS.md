# `apps/resolver-agent` (`@grotinz/resolver-agent`)

Hackathon piece #3: deterministic AI resolver — fetch market `resultSources`, timestamp evidence on Concordium (`RegisterData`), call `setResult` as `authorizedResolver`.

Design: [`.ai/specs/2026-11-26-ai-resolver-design.md`](../../.ai/specs/2026-11-26-ai-resolver-design.md).

## Dev

```bash
pnpm --filter @grotinz/resolver-agent dev    # :8790
pnpm --filter @grotinz/resolver-agent test
```

Copy `.env.example` to `.env`. Registry one-time setup: `registry/README.md`.
