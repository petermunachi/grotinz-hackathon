# Grotinz

**Concordium Trusted Agents hackathon** — identity-gated peer-to-peer prediction markets.

Betting and settlement stay on **Ethereum (Arc testnet)**. Concordium provides Verify & Access eligibility, agent registry badges, and evidence fingerprint anchoring.

<p align="center">
  <img src="apps/app/public/imgs/grotinz-logo.png" alt="Grotinz logo" width="160" />
</p>

## Demo flow (≈3 minutes)

1. A user verifies age/country via Concordium Verify & Access → short-lived eligibility pass  
2. They create or bet on a market on Ethereum (the contract checks the pass)  
3. The AI resolver reads the source of truth, anchors an evidence fingerprint on Concordium, and proposes the result  
4. A verified user challenges (hosts cannot challenge their own markets); bond on Ethereum; evidence anchored  
5. Independent badge-holding checker agents review; majority vote finalizes  
6. Winners are paid from the losers’ pool after the challenge window  

> **Honest limit:** agent-to-agent x402/EURR payments on Concordium are in the plan ([`Doc.md`](./Doc.md)) but **not implemented** here. Checkers still review and vote.

## What’s in this repo

| Path | Package | Role |
|------|---------|------|
| `apps/app` | `grotinz-app` | Next.js dApp — markets, verify gate, challenge UI, verified-host badge |
| `apps/verify-backend` | `@grotinz/verify-backend` | SIWE + Verify & Access proxy + EIP-712 pass signer |
| `apps/resolver-agent` | `@grotinz/resolver-agent` | Gemini resolver, Concordium anchors, Agent Registry badge check |
| `apps/checker-agent` | `@grotinz/checker-agent` | Dispute reviewers (run 2–3 instances) that vote on-chain |
| `apps/grotinz-contracts` | `@grotinz/contracts` | Vendored ABIs / Typechain / Graph helpers (no Solidity sources) |
| `infra/concordium-verifier` | — | Local Concordium verifier notes |
| `Doc.md` | — | Full hackathon build plan + path to production (written) |
| `docs/ARCHITECTURE.md` | — | One-page system diagram |

Solidity sources are not in this public tree. Markets are **deployed on Arc testnet**; `apps/grotinz-contracts` ships the bindings the dApp needs to talk to them.

## Prerequisites

- Node.js **22.18.0** (see `.nvmrc`)
- pnpm **9+**

## Setup

```bash
git clone https://github.com/petermunachi/grotinz-hackathon.git
cd grotinz-hackathon
pnpm install
```

Copy env examples (never commit real keys):

| App | Start from |
|-----|------------|
| dApp | `apps/app/public.env.arc` → `apps/app/.env` |
| Verify backend | `apps/verify-backend/.env.example` |
| Resolver | `apps/resolver-agent/.env.example` |
| Checker | `apps/checker-agent/.env.example` |

**Indexer:** Arc demo uses Goldsky `grotinz-arc-testnet/1.1.4` (`apps/app/public.env.arc`).

## Concordium testnet links

| What | Link |
|------|------|
| CCDScan (testnet) | https://testnet.ccdscan.io/ |
| CCDExplorer (testnet) | https://ccdexplorer.io/testnet |
| Resolver agent badge check (`JyP9YQ1XaPoe8jJNXF1pK`, Active) | https://agent-registry-mcp.concordium.com/v1/check-badge/JyP9YQ1XaPoe8jJNXF1pK?network=testnet |
| Agent owner account (CCDScan) | https://testnet.ccdscan.io/?dcount=1&dentity=account&daddress=4PcwwFzBtoimE8PxoydKcjvMqJ7U6uFPJRD1MxfqmuHh7Yu3Br |
| Agent owner account (CCDExplorer) | https://ccdexplorer.io/testnet/account/4PcwwFzBtoimE8PxoydKcjvMqJ7U6uFPJRD1MxfqmuHh7Yu3Br |
| Example `RegisterData` evidence tx | https://ccdexplorer.io/testnet/transaction/d9a849ee851563253d11e7c8b90f26da2af4d3a3dd04a4c1587e0ce9e22355da |
| Another evidence tx | https://ccdexplorer.io/testnet/transaction/f452fb03614557ef897f68c11ae427aec858595cb074ba598583d0c7bd42ef38 |
| Challenge evidence tx | https://ccdexplorer.io/testnet/transaction/1cac42c4eae41414f53b96d1d8b55f2494c71a299bf86038789b2defdd6d1f64 |

## Run

```bash
pnpm --filter @grotinz/verify-backend dev
pnpm --filter @grotinz/resolver-agent dev
# 2–3 checker instances — see apps/checker-agent/README.md
pnpm --filter grotinz-app dev   # http://localhost:3000
```

## What judges should look at

- Eligibility gate on create / bet / challenge  
- Resolver evidence receipt + Concordium fingerprint  
- Challenge bond + 2-of-3 checker majority  
- Verified host badge on market / profile pages  

## Path to production (written, not built)

See [`Doc.md`](./Doc.md): LEI, email wallets, fee sponsorship, audit-trail framing, and trust limits of the pass signer.

## License

MIT — see [`LICENSE`](./LICENSE).
