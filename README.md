# PerpPredict Edge

> **Solana Perpetuals × Prediction Markets Cross-Venue Risk, Funding Carry & Event-Hedge Terminal**
> Built fresh for the **Solana Foundation: Perps & Prediction Markets Online Hackathon (Dec 1–8, 2026)**.

[![Live Terminal](https://img.shields.io/badge/Live_Demo-Cloudflare_Workers-14F195)](https://perppredict-solana.tranduybaocloud2026.workers.dev)
[![Demo Video](https://img.shields.io/badge/Video_Demo-YouTube_1080p_(2:00)-FF0000?logo=youtube)](https://youtu.be/VlnJ9KD0lhg)
[![Solana Mainnet RPC](https://img.shields.io/badge/Jupiter_Perps-Live_Mainnet_Vaults-9945FF)](https://perppredict-solana.tranduybaocloud2026.workers.dev/api/perps)
[![Solana Blinks](https://img.shields.io/badge/Solana_Actions-v2.1.3_Devnet_Verified-38BDF8)](https://perppredict-solana.tranduybaocloud2026.workers.dev/actions.json)

**Demo Video (1080p, 2:00 narrated walkthrough):** https://youtu.be/VlnJ9KD0lhg

---

## The Problem & Wedge

Solana perpetual traders on **Jupiter Perps** and **Drift** routinely hold `3x–20x` leveraged positions through binary macro and crypto catalysts (FOMC statements, CPI/NFP prints, election votes, ETF deadlines) where a single headline causes sudden liquidation cascades. Meanwhile, binary prediction markets (**Polymarket, Kalshi, Delphi**) price the exact implied probability of those same catalysts in real time — yet no Solana terminal links the two worlds.

**PerpPredict Edge** bridges Solana perpetual risk management and binary prediction markets into one live, zero-custody terminal:

1. **Live On-Chain Jupiter Perps Vault Telemetry (`PERPHjGBqRHArX4DySjwM6UJHiR3sWAatqfdBS2qQJu`):**
   - Queries **Solana Mainnet RPC** (`getMultipleAccounts` `jsonParsed`) in a single sub-second call to read live **JLP supply** (`27G8MtK7...`) and real-time **SOL, ETH, and USDC custody vault balances** (`$250M+` live on-chain TVL).
2. **Multi-Venue Perp Funding & Basis Carry Matrix:**
   - Streams live mark/oracle prices, basis (bps), 24h volume, open interest, and annualized funding rates across **Hyperliquid, OKX, and Kraken Futures** to surface delta-neutral funding carry spreads.
3. **Triple Prediction Market Aggregator (`Polymarket` + `Kalshi` + `Delphi`):**
   - Aggregates live binary probabilities, liquidity, and 24h volumes across 3 prediction venues, surfaces cross-venue probability discrepancies, and lets traders click **"Hedge Perp With This"** on any live market.
4. **Interactive Perp × Prediction Event-Hedge Engine + Live SVG Payoff Curve:**
   - Computes exact perpetual liquidation price, margin buffer %, funding carry burn over the event window, and the exact **YES/NO binary share count** needed to cap tail drawdown — rendered live as a **Hedged vs. Unhedged PnL SVG curve**.
5. **Executable Solana Actions / Blinks (`v2.1.3`) + Remote MCP Server (`/mcp`):**
   - Exposes `/actions.json`, `GET/POST /api/actions/hedge`, and `GET /api/actions/simulate` constructing pure-JS unsigned **Solana Devnet SPL Memo v2** hedge-commitment transactions verified live via `simulateTransaction` (`err: null`).
   - Exposes **4 JSON-RPC 2.0 MCP tools** at `POST /mcp` for autonomous Solana trading agents.

---

## Live Terminal Screenshots

### 1. Live Jupiter Perps On-Chain Vault TVL (`$232M+`) + Perp × Prediction Event-Hedge Engine & SVG Payoff Curve
![PerpPredict Event-Hedge Terminal](screenshots/01-perppredict-hedge.png)

### 2. Multi-Venue Perpetual Funding & Basis Carry Matrix (`Hyperliquid` · `OKX` · `Kraken`)
![PerpPredict Funding Carry Matrix](screenshots/02-perppredict-perps.png)

### 3. Triple Prediction Market Aggregator (`Polymarket` · `Kalshi` · `Delphi`)
![PerpPredict Prediction Markets](screenshots/03-perppredict-preds.png)

---

## Run & Verify Locally (Zero API Keys Required)

```bash
git clone https://github.com/duybao01/perppredict-solana.git
cd perppredict-solana

# Run unit + live Solana Mainnet Jupiter Perps + Devnet Blink + Prediction Markets tests
node --test test/perppredict.test.mjs

# Deploy to Cloudflare Workers
npx wrangler deploy
```

## License
MIT
