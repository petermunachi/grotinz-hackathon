# Grotinz architecture (hackathon)

```
┌─────────────────┐     ┌──────────────────┐     ┌────────────────────┐
│  grotinz-app    │────▶│ verify-backend   │────▶│ Concordium Verify  │
│  (Next.js)      │     │ eligibility pass │     │ & Access + CCD     │
└────────┬────────┘     └──────────────────┘     └────────────────────┘
         │
         │ bets / create / challenge (EIP-712 pass gated)
         ▼
┌─────────────────┐     ┌──────────────────┐     ┌────────────────────┐
│ Arc testnet     │◀────│ resolver-agent   │────▶│ Concordium         │
│ markets (deploy │     │ Gemini + badge   │     │ RegisterData       │
│ already live)   │◀────│ checker-agent×3  │     │ Agent Registry     │
└────────▲────────┘     └──────────────────┘     └────────────────────┘
         │
         │ ABIs via apps/grotinz-contracts (@grotinz/contracts)
         │
┌────────┴────────┐
│  grotinz-app    │
└─────────────────┘
```

- **Ethereum (Arc):** markets, bonds, payouts, eligibility gate, checker votes (deployed; Solidity sources omitted)  
- **Bindings:** `apps/grotinz-contracts` (`@grotinz/contracts`) — Typechain factories + Graph helpers for the dApp  
- **Concordium:** identity verification, agent badges, evidence fingerprints  
- **Not in this snapshot:** x402/EURR agent payments (see `Doc.md`)

For the product plan and path-to-production notes, read [`Doc.md`](../Doc.md).
