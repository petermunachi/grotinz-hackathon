# Grotinz

**Concordium Trusted Agents hackathon** — identity-gated peer-to-peer prediction markets.

Bets and payouts settle on **Ethereum (Arc testnet)**. Concordium provides **Verify & Access** eligibility, **Agent Registry** badges, and **evidence fingerprint** anchors (`RegisterData`).

<p align="center">
  <img src="apps/app/public/imgs/grotinz-logo.png" alt="Grotinz logo" width="160" />
</p>

<p align="center"><em>Identity-gated P2P prediction markets — bets on Arc, identity / agents / evidence on Concordium.</em></p>

![Demo flow](docs/demo/00-demo-flow.png)

> **Honest limit:** agent-to-agent x402 / EURR payments on Concordium are in the plan ([`Doc.md`](./Doc.md)) but **not implemented** here. Checkers still review and vote on-chain.

## Demo video

[Grotinz-Hackathon-Demo.mp4](./Grotinz-Hackathon-Demo.mp4)


## Demo flow (≈3 minutes)

1. Verify age/country with Concordium Verify & Access → short-lived eligibility pass  
2. Create or bet on Arc — the contract checks the pass  
3. AI resolver reads the source of truth, anchors an evidence fingerprint on Concordium, proposes the result  
4. A verified user challenges (hosts cannot challenge their own markets); bond on Arc; evidence anchored  
5. Badge-holding checker agents review; majority finalizes  
6. Winners are paid from the losers’ pool after the challenge window  

## Live demo evidence (Arc + Concordium)

Screenshots from the running dApp against Arc testnet + Concordium testnet.

### Markets lobby

![Markets lobby](docs/demo/01-lobby.png)

### Verified host badge (Concordium identity)

UI label: **Verified host**.

| | |
|---|---|
| Profile | http://localhost:3000/profile/0xe2d40832ef5bfba7f58af5684f159ad80abd4e8e |
| Market hosted by that wallet | http://localhost:3000/m/2758563725328136608468021805056 |

![Verified host on profile](docs/demo/02-verified-host.png)

### AI resolve + evidence anchor

Market (resolver receipt + Concordium link in the betting box):

**http://localhost:3000/m/7924212573956833273894301335552**

| Field | Value |
|-------|--------|
| State | `Claimable_Payouts` |
| On-chain action | `CheckerFinalizedChallenge` (resolver set result first) |
| Agent badge | [`JyP9YQ1XaPoe8jJNXF1pK`](https://agent-registry-mcp.concordium.com/v1/check-badge/JyP9YQ1XaPoe8jJNXF1pK?network=testnet) (Active) |
| Evidence tx | [CCDExplorer `RegisterData`](https://ccdexplorer.io/testnet/transaction/f452fb03614557ef897f68c11ae427aec858595cb074ba598583d0c7bd42ef38) |

![Resolver receipt + Concordium evidence](docs/demo/03-resolve-evidence.png)

Also in `Active_ResultSet` (resolver proposed, challenge window ended):  
http://localhost:3000/m/357737323794181957178133315584

### Challenge + checkers

Same market as above shows the full path (challenge evidence + checker finalization):

**http://localhost:3000/m/7924212573956833273894301335552**

| Field | Value |
|-------|--------|
| Checker votes indexed | 2 |
| Challenger evidence tx | [CCDExplorer](https://ccdexplorer.io/testnet/transaction/1cac42c4eae41414f53b96d1d8b55f2494c71a299bf86038789b2defdd6d1f64) |

Still in open challenge state (dispute UI):  
http://localhost:3000/m/10821490313572770701954353463296

### Agent Registry badge check

![Agent badge Active on Concordium](docs/demo/05-agent-badge-check.png)

## Concordium testnet links

| What | Link |
|------|------|
| CCDScan (testnet) | https://testnet.ccdscan.io/ |
| CCDExplorer (testnet) | https://ccdexplorer.io/testnet |
| Resolver badge check | https://agent-registry-mcp.concordium.com/v1/check-badge/JyP9YQ1XaPoe8jJNXF1pK?network=testnet |
| Agent owner (CCDScan) | https://testnet.ccdscan.io/?dcount=1&dentity=account&daddress=4PcwwFzBtoimE8PxoydKcjvMqJ7U6uFPJRD1MxfqmuHh7Yu3Br |
| Agent owner (CCDExplorer) | https://ccdexplorer.io/testnet/account/4PcwwFzBtoimE8PxoydKcjvMqJ7U6uFPJRD1MxfqmuHh7Yu3Br |
| Example evidence tx | https://ccdexplorer.io/testnet/transaction/d9a849ee851563253d11e7c8b90f26da2af4d3a3dd04a4c1587e0ce9e22355da |
| Resolver evidence tx | https://ccdexplorer.io/testnet/transaction/f452fb03614557ef897f68c11ae427aec858595cb074ba598583d0c7bd42ef38 |
| Challenge evidence tx | https://ccdexplorer.io/testnet/transaction/1cac42c4eae41414f53b96d1d8b55f2494c71a299bf86038789b2defdd6d1f64 |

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
| `docs/demo/` | — | Screenshots used above |

Solidity sources are not in this public tree. Markets are **deployed on Arc testnet**; `apps/grotinz-contracts` ships the bindings the dApp needs.

**Indexer:** Goldsky `grotinz-arc-testnet/1.1.4`.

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

## Run

```bash
pnpm --filter @grotinz/verify-backend dev
pnpm --filter @grotinz/resolver-agent dev
# 2–3 checker instances — see apps/checker-agent/README.md
pnpm --filter grotinz-app dev   # http://localhost:3000
```

## What judges should look at

- Eligibility gate on create / bet / challenge  
- **Verified host** badge on profile / market host card  
- Resolver receipt + Concordium evidence fingerprint  
- Challenge bond + checker majority / finalization  
- Agent Registry badge Active on testnet  

## Path to production (written, not built)

See [`Doc.md`](./Doc.md): LEI, email wallets, fee sponsorship, audit-trail framing, and trust limits of the pass signer.

## License

MIT — see [`LICENSE`](./LICENSE).
