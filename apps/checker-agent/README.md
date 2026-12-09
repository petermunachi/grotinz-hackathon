# Checker agent (`@grotinz/checker-agent`)

Authorized checker service: `POST /v1/review` loads challenge evidence, runs Gemini judge, and calls `submitChallengeVote` on Arc.

## Run three instances (2-of-3 demo)

Each instance must use a **different** `CHECKER_PRIVATE_KEY` matching one of `setAuthorizedCheckers` on MOM.

```bash
# Terminal 1
cp .env.example .env.checker-1
# CHECKER_PRIVATE_KEY=<key for checker 1>, PORT=8791
pnpm --filter @grotinz/checker-agent dev

# Terminal 2 — PORT=8792, checker 2 key
# Terminal 3 — PORT=8793, checker 3 key
```

Shared env across instances:

| Variable | Purpose |
|----------|---------|
| `PLATFORM_CONTRACT_ADDRESS` | MOM proxy (Arc) |
| `CHAIN_ID` | `5042002` |
| `GRAPHQL_QUERIES_URL` | Arc subgraph (**use `1.1.4` after deploy**, see below) |
| `RESOLVER_AGENT_URL` | Evidence + resolver (`http://localhost:8790`) |
| `GEMINI_API_KEY` | Judge model |
| `AGENT_BADGE` / registry | Concordium badge check |

Trigger votes (each checker’s service):

```bash
curl -s -X POST http://localhost:8791/v1/review -H 'content-type: application/json' -d '{"vmId":"<decimal vmId>"}'
```

Repeat on `:8792` and `:8793`. Two agreeing outcomes finalize on-chain (`CheckerFinalizedChallenge`).

## Arc MOM upgrade + checkers

Authorize checkers on the deployed Arc MOM (`setAuthorizedCheckers`) using the three checker ETH addresses.

## Subgraph `1.1.4` (CheckerFinalizedChallenge — enum case 6)

Use the live Arc Goldsky subgraph after any on-chain upgrade:

Public endpoint (after deploy):

`https://api.goldsky.com/api/public/project_cm7d3dour87eb01rb8c44d386/subgraphs/grotinz-arc-testnet/1.1.4/gn`

Point `GRAPHQL_QUERIES_URL` (checker-agent, `apps/app/public.env.arc`, demo scripts) at that URL.

## Demo flow

1. `upgrade-mom-challenge-checkers.ts` + three checker agents
2. `demo-10min-market-resolve.ts` / `demo-10min-finish-resolve.ts`
3. `demo-10min-challenge.ts` (evidence API or `CHALLENGE_EVIDENCE_HASH` / `bytes32` zero)
4. Three `POST /v1/review` calls → 2-of-3 complete + bond routing