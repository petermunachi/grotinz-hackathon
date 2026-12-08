Grotinz: Build Plan for the Concordium Trusted Agents Hackathon
Nov 18, 2026 · @Peter Munachi
Must build: the core demo
These six pieces make one end-to-end flow that judges can watch in 3 minutes. Betting stays on Ethereum; Concordium adds identity, badges, evidence and agent payments.
1.  Grotinz betting contract on Ethereum testnet. Peer-to-peer pools with no house: the losers' stakes pay the winners. Payouts are held during a 1-hour challenge window.
2.  Eligibility pass checked by the contract.
    ◦ Users prove over 18 and an allowed country with Concordium Verify and Access.
    ◦ The backend signs a short-lived pass.
    ◦ The contract checks it on placeBet, createMarket and challenge, so nobody can skip the check by calling the contract directly.
3.  AI resolver agent with a badge.
    ◦ Reads each market's source of truth and proposes the result.
    ◦ Registered in the Agent Registry with its Ethereum key linked.
    ◦ A fingerprint of its evidence is timestamped on Concordium.
4.  Verified challenge system.
    ◦ Only verified users can challenge, and hosts can't challenge their own markets.
    ◦ The challenger pays a deposit in USDC on Ethereum.
    ◦ Fingerprints of their evidence are timestamped on Concordium too.
    ◦ 2 or 3 independent badge-holding AI checker agents review the dispute, and the majority decides.
5.  Payments for agents on Concordium. The resolver pays the AI checkers per review via x402 in EURR, with sponsored fees. This is the real agent-to-agent payment and real money moving on Concordium.
6.  Verified hosts. Market creators link their Ethereum address to a Concordium identity, and the badge shows on their market pages.
Demo flow (3 minutes):
1.  A user gets verified.
2.  They bet on Ethereum.
3.  The AI agent resolves the market.
4.  Someone challenges the result.
5.  The checker agents get paid on Concordium and review the dispute.
6.  The result is corrected, and the winners are paid from the losers' pool.
Should build if time allows
These add depth, but only after the core demo works end to end.
1.  Paid market-data API for AI agents. Odds, markets and evidence, sold per request via x402 in EURR, served only to badge-holding agents.
2.  Rewards on Concordium. Pay successful challengers and the resolver in EURR.
3.  Two signers for the eligibility pass, for example Grotinz plus an independent party, so no single key can be abused.
Put in the submission, don't build
These answer the "path to production" criterion in writing.
1.  Path to production:
    ◦ Register Grotinz as a business with an LEI (Legal Entity Identifier) so the resolver is owned by an accountable company.
    ◦ Offer email-based wallets (Dfns) for people new to crypto.
    ◦ Show the cost of sponsoring fees and how Grotinz pays for it.
    ◦ Explain the plan for legal compliance.
2.  Audit trail framing. The evidence fingerprints are proof after the fact. The challenge window, deposits and identity checks are the guardrails. Note that Grotinz relies on Concordium's CertiK-audited registry contracts.
3.  Honest limits. The pass relies on trusting the Grotinz verifier. Grotinz will move to fully trustless verification if a way to do it appears.
Token and fees
Grotinz earns a protocol fee in USDC that funds operations and buys back a reward token earned by losing bettors. Keep the token out of the hackathon build and mention it briefly in the submission.
• How it works: each market pays a protocol fee in USDC. Bettors on the losing outcome earn the reward token. Part of the USDC fees buys the token back. The tokenomics are already designed, including protection against farming (for example, betting on both sides).
• Hackathon: don't build it. Add one or two lines under path to production, for example: "A protocol fee funds operations and buybacks of a reward token for losing bettors, earned only by verified humans."
• Why it makes Concordium more important: identity-gated rewards mean only verified humans earn tokens, so fake accounts can't collect rewards.
• Legal check before launch: rewards for losing may be treated as a gambling bonus or loss rebate, and a token bought back with protocol revenue can look like a security. Get legal advice before the token goes live.
• Grants: ask for development money only, never money for buybacks or rewards (Ink excludes subsidizing user trading). Lead with the product, not the token.
• Pick one home chain for the token. If Grotinz runs on several chains, decide where the token lives and how rewards flow back to it.
• Later option: issue the token as a Concordium PLT (Protocol-Level Token) so only verified people can hold or earn it. The trade-off is that buybacks would cross chains, with USDC on Ethereum and the token on Concordium.
Liquidity
Liquidity in Grotinz means avoiding empty pools and one-sided pools. Fix it with simple contract rules first, then AI liquidity agents and one focused launch community.
Design fixes (in the product)
• Host seeding: market creators put money on both sides at launch so the first bettor always has something to win.
• Refund if one side stays empty: if nobody bet on one side at close, everyone gets their money back.
• Live potential payout: show what a bet on the underdog side would win right now, to pull money into thin pools.
• Fewer, shorter markets: a few featured markets that settle in hours or days, so money is concentrated and reused quickly.
• Token weighting (optional): if the tokenomics allow, slightly higher rewards for the side with less money, checked against the farming protections.
AI agents as liquidity providers
• Badge-holding AI agents estimate the true probability and bet when a pool is mispriced, filling the underdog side around the clock.
• Uses the Agent Registry badge, the paid data API and x402, all already in the plan.
• Label agent bets clearly and consider limits per market so humans don't feel outmatched.
Bringing people in
• Creators and communities bring their own audience, motivated by host fees (Discord, Telegram, X; sports, esports, crypto, local events).
• Niche markets the big platforms ignore, so Grotinz isn't competing for Polymarket's money.
• Share cards, embeds and a Telegram bot or mini-app.
• Sponsored fees, email wallets and low minimum bets.
• Referrals, protected from fake accounts by Concordium identity.
Avoid
• Spreading across many chains early: it splits users into smaller pools. Keep one main chain for real markets.
• Using grant money for seeding: most programs won't fund trading subsidies. Seed from host seeding or the protocol fee treasury.
• The protocol betting itself: it starts to act like a house, which changes the "no house" message and the legal picture.
First steps
1.  Add host seeding and the refund rule to the betting contract now.
2.  Launch with one niche community, a few short featured markets and a live payout display.
3.  Present a liquidity agent as the next step in the hackathon submission, and build a basic version if time allows.
Later, after the hackathon
These turn the hackathon build into a product, and most need features Concordium hasn't shipped yet.
1.  Euro markets on Concordium: EURR and USDR pools, using Protocol-Level Locks (around January 2027) or a small Rust contract.
2.  Verified human juror panel for disputes.
3.  One human, one account for referrals and voting, if Concordium supports it.
4.  Host reputation: badge loss after repeated failed resolutions.
5.  AI agents as bettors through a Grotinz MCP (Model Context Protocol) server.
6.  Apply for the 75M CCD Grants Program.
Timeline
The two hard deadlines are Checkpoint 1 on Sunday 22 November and the final submission on Wednesday 9 December, both at 23:59 UTC (00:59 the next day in Madrid).
• By 22 November: project page and description submitted, team added, resolver agent registered on testnet.
• Week 1 (19 to 25 November): betting contract with the challenge window, Verify and Access plus the eligibility pass, first office hours on Tuesday 24 November at 15:00 UTC.
• Week 2 (26 November to 2 December): the resolver agent, the challenge flow and verified hosts.
• Week 3 (3 to 9 December): checker agents with x402 payments, the demo video, the written submission.