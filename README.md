# PerpPredict Edge v3.0 — Solana Perps × Prediction Markets Hedge & Dynamic pm-AMM Terminal

> **Solana Foundation Hackathon: Perps & Prediction Markets (Main Track + `$PREDICT Spark` pm-AMM Integration)**
>
> **Live Quant Terminal:** https://perppredict-solana.tranduybaocloud2026.workers.dev
> **Solana Anchor Reference Program:** [`programs/pm-amm-hedge/src/lib.rs`](programs/pm-amm-hedge/src/lib.rs) (`initialize_pm_amm_pool` + `commit_event_hedge` PDAs)
> **Demo Video (2:00 1080p):** https://youtu.be/VlnJ9KD0lhg
> **MCP Server Endpoint:** `https://perppredict-solana.tranduybaocloud2026.workers.dev/mcp`
> **Solana Actions Manifest:** `https://perppredict-solana.tranduybaocloud2026.workers.dev/actions.json`

---

## The Problem We Solve ("Could People Actually Use This?")

Leveraged perpetual traders on Solana (**Jupiter Perps**) face asymmetric binary liquidation cliffs around macro & crypto catalysts (FOMC decisions, NFP prints, CPI, protocol votes, ETF approvals). A single `-18%` surprise candle liquidates a `6x` long before a trailing stop-loss can fill — while prediction markets (**Polymarket**, **Kalshi**, **Delphi**, and on-chain **pm-AMM** pools) explicitly price those exact binary catalysts 24/7.

**PerpPredict Edge v2.0** bridges both sides into one live Solana-native execution & risk terminal:
1. **Live Solana Mainnet Jupiter Perps On-Chain Telemetry:** Queries `PERPHjGBqRHArX4DySjwM6UJHiR3sWAatqfdBS2qQJu` custody vaults (`SOL`, `ETH`, `USDC`) & `JLP` supply directly at the latest Solana Mainnet slot.
2. **Perp × Prediction Event-Hedge Engine:** Computes exact liquidation distance (`1/leverage - maintenanceMargin`), multi-day funding carry burn, and optimal `YES`/`NO` binary hedge shares to neutralize shock liquidations — complete with interactive SVG payoff curves and a persistent **Execution Blotter**.
3. **Dynamic Paradigm `pm-AMM` Pricing & Uniform-LVR Engine (`/api/pm-amm`):** Implements the exact Gaussian prediction-market AMM invariant:
   $$(y - x)\Phi\!\left(\frac{y - x}{L(t)}\right) + L(t)\phi\!\left(\frac{y - x}{L(t)}\right) - y = 0,\quad L(t) = L_0\sqrt{T - t}$$
   benchmarking execution price, slippage savings (bps), and uniform Loss-Versus-Rebalancing (LVR) directly against static **CPMM (`x·y=k`)** and **LMSR**.
4. **30-Catalyst Stress Backtester (`/api/backtest`):** Replays 30 calibrated macro/crypto catalyst shock windows comparing unhedged leveraged perps vs event-hedged portfolios (Sharpe Ratio, Max Drawdown, Liquidations Prevented).
5. **Real Browser Wallet Connect + Solana Actions / Blinks v2.1.3 + 5-Tool Remote MCP Server:** Connect **Phantom / Solflare** directly in the terminal, construct & simulate real Solana Devnet SPL Memo v2 commitment transactions (`err: null`), or wire autonomous AI trading agents to `/mcp`.

---

## Why Solana?

- **400ms Slot Finality:** Binary catalyst odds reprice in milliseconds after macro releases; hedging a `6x–20x` Jupiter Perp requires sub-second Solana execution before cascade liquidations trigger.
- **Composability & Blinks v2.1.3:** Traders can share an actionable Event-Hedge Blink (`dial.to`) directly in X/Discord feeds and commit their hedge parameters on-chain in 1 click.
- **Deep On-Chain Perp Liquidity:** Jupiter Perps holds hundreds of millions of dollars in verifiable SPL custody vaults queryable straight from Solana RPC.

---

## Live API & MCP Surface

| Endpoint | Description |
| :--- | :--- |
| `GET /` | Live Quant Terminal UI (6 interactive tabs + Phantom/Solflare connect + SVG charts) |
| `GET /api/snapshot` | Live Jupiter Perps Mainnet RPC TVL + Multi-venue Funding Carry + Polymarket/Kalshi/Delphi |
| `GET /api/hedge` | Exact Perp liquidation & binary hedge plan + Dynamic pm-AMM execution quote + Blink URL |
| `GET /api/pm-amm` | Dynamic Paradigm `pm-AMM` quote vs CPMM & LMSR slippage curves + Uniform Daily LVR |
| `GET /api/backtest` | 30-Catalyst historical stress backtest (Sharpe, Max Drawdown, Liquidations Prevented) |
| `GET / POST /api/actions/hedge` | Spec-compliant Solana Actions / Blinks v2.1.3 endpoint returning base64 SPL Memo TX |
| `GET /api/actions/simulate` | Live Solana Devnet `simulateTransaction` verification (`ok: true`, `err: null`) |
| `POST /mcp` | JSON-RPC 2.0 MCP Server exposing **5 tools** (`get_jupiter_perps_onchain_tvl`, `scan_perp_funding_carry`, `scan_prediction_markets`, `compute_perp_event_hedge`, `simulate_pm_amm_trade`) |

---

## Running Locally & Testing

```bash
npm install
npm test          # Runs 6 unit + live RPC/pm-AMM/backtester/MCP/Devnet Blink integration tests
npm run dev       # Local Cloudflare Worker dev server
npm run deploy    # Production deploy via Wrangler
```

---

## Data Attribution

Live market telemetry powered by **Solana Mainnet RPC (Jupiter Perps)**, **Hyperliquid**, **OKX**, **Kraken Futures**, **Polymarket**, **Kalshi**, **Delphi**, and **CoinGecko**. Built by **TrustLens Labs**.
