# Arc upgrade: authorizedResolver

After deploying the new `MarketOperationsManager` implementation (with `authorizedResolver`):

## 1. UUPS upgrade

From `the Arc contracts deploy (not in this public tree)` (use your usual Arc deploy scripts / Hardhat):

```bash
# Example — adapt to the repo’s upgrade script names
pnpm exec hardhat run scripts/upgrade-mom.ts --network arcTestnet
```

Proxy address (native Arc stack): see `apps/app/public.env.arc` → `PLATFORM_CONTRACT_ADDRESS`.

## 2. Set resolver

As admin (`DEFAULT_ADMIN_ROLE` / deploy owner):

```solidity
setAuthorizedResolver(<RESOLVER_ETH_ADDRESS>)
```

Use the same address as `RESOLVER_PRIVATE_KEY` / CIS-8 linked key (typically the deploy owner for the hackathon).

Clear with `setAuthorizedResolver(address(0))` if needed.

## 3. Subgraph

Rebuild & redeploy subgraph so `ResultUpdateAction.ResolverSetResult` is indexed:

```bash
pnpm contracts:build
# then Goldsky / graph deploy (grotinz-arc-testnet/1.1.4)
```

## 4. Smoke

1. Create a market (any eligible creator) with a `resultSources` URL serving `{"outcomeIndex":0}`.
2. After `tResolve`, run:

```bash
curl -s -X POST http://localhost:8790/v1/resolve -H 'content-type: application/json' -d '{"vmId":"<id>"}'
```

3. Confirm Arc `ResultUpdate` with action `ResolverSetResult`, CCDExplorer RegisterData tx, and app challenge UI shows the resolver banner when `NEXT_PUBLIC_RESOLVER_AGENT_URL` is set.

## Verified challenge (checkers + subgraph 1.1.4)

```bash
# UUPS + setAuthorizedCheckers — the Arc contracts deploy (not in this public tree)
USE_ARC_ENV=1 pnpm exec hardhat run ./scripts/upgrade-mom-challenge-checkers.ts --network arcTestnet

# Subgraph (requires goldsky auth) — indexes CheckerFinalizedChallenge (enum case 6)
GOLDSKY_SUBGRAPH_VERSION=1.1.4 USE_ARC_ENV=1 pnpm run graph:deploy:goldsky:arc-testnet
```

Three checker-agent instances: see `apps/checker-agent/README.md`.
