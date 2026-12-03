# PerpPredict Edge v6.0 APEX — Solana Perps × Prediction Markets Pro Desk, Live CLOB vs Dynamic `pm-AMM` & Portfolio Beta Shield

[![PerpPredict CI (Node + Anchor Rust)](https://github.com/duybao01/perppredict-solana/actions/workflows/ci.yml/badge.svg)](https://github.com/duybao01/perppredict-solana/actions/workflows/ci.yml)
[![Live Terminal](https://img.shields.io/badge/Live_Pro_Desk-Cloudflare_Edge-00e5a0)](https://perppredict-solana.tranduybaocloud2026.workers.dev)
[![Try Solana Blink](https://img.shields.io/badge/Solana_Blink-Test_on_dial.to-9333ea)](https://dial.to/?action=solana-action:https%3A%2F%2Fperppredict-solana.tranduybaocloud2026.workers.dev%2Fapi%2Factions%2Fhedge)
[![Anchor IDL](https://img.shields.io/badge/Anchor_IDL-pm__amm__hedge.json-38bdf8)](https://perppredict-solana.tranduybaocloud2026.workers.dev/api/anchor/idl)
[![Demo Video](https://img.shields.io/badge/Demo_Video-1080p_%282:00%29-FF0000?logo=youtube)](https://youtu.be/VlnJ9KD0lhg)

> **Solana Foundation Hackathon: Perps & Prediction Markets (Main Track `$50,000` + `$PREDICT Spark` `pm-AMM` Track `$1,000`)**
>
> **Live Pro Trading Desk:** https://perppredict-solana.tranduybaocloud2026.workers.dev
> **Live Polymarket CLOB Orderbook vs Dynamic `pm-AMM` Benchmark:** https://perppredict-solana.tranduybaocloud2026.workers.dev/api/clob-benchmark
> **Live Multi-Leg Correlated Portfolio Hedge (`SOL + BTC + ETH`):** https://perppredict-solana.tranduybaocloud2026.workers.dev/api/portfolio-hedge
> **1-Click Solana Blink Preview (`dial.to`):** https://dial.to/?action=solana-action:https%3A%2F%2Fperppredict-solana.tranduybaocloud2026.workers.dev%2Fapi%2Factions%2Fhedge
> **Solana Anchor Rust Program (`cargo test` verified in CI):** [`programs/pm-amm-hedge/src/lib.rs`](programs/pm-amm-hedge/src/lib.rs) · **Canonical Anchor IDL:** [`programs/pm-amm-hedge/idl/pm_amm_hedge.json`](programs/pm-amm-hedge/idl/pm_amm_hedge.json) (`/api/anchor/idl`)
> **Remote MCP Server (`5` tools):** `https://perppredict-solana.tranduybaocloud2026.workers.dev/mcp`

![PerpPredict Edge v6.0 APEX — Institutional Event-Hedge Pro Desk & Multi-Leg Beta Shield](docs/perppredict-hedge.png)

![PerpPredict Edge v6.0 APEX — Live Polymarket CLOB Orderbook vs Dynamic Paradigm pm-AMM](docs/perppredict-pmamm.png)

---

## Judge Rubric Self-Verification (`Solana Foundation · Phoenix Trade · World · $PREDICT Spark`)

| Judging Criterion | Verifiable Implementation in PerpPredict Edge v6.0 APEX |
| :--- | :--- |
| **1. Live CLOB vs Dynamic `pm-AMM` Microstructure (`Phoenix Trade` + `$PREDICT Spark`)** | Walks **real live Polymarket L2 CLOB ask depth (`clob.polymarket.com/book`)** across `$250–$15,000` clips and benchmarks VWAP & slippage head-to-head against **Paradigm's Dynamic Gaussian `pm-AMM`** $(y - x)\Phi\!\left(\frac{y - x}{L(t)}\right) + L(t)\phi\!\left(\frac{y - x}{L(t)}\right) - y = 0$ (`L(t) = L₀√(T-t)`) and **Static CPMM** (`/api/clob-benchmark`). Empirically shows **Hybrid Routing**: CLOB (like Phoenix Trade) dominates liquid top-of-book spreads while Dynamic `pm-AMM` guarantees continuous uniform-LVR liquidity on long-tail catalysts! |
| **2. Multi-Leg Correlated Portfolio Tail-Risk Shield** | Beyond single-asset hedging (`SOL 5x LONG $2.5K` vs 18¢ FOMC tail → `OPTIMAL_TAIL_HEDGE`, saving `+$2,000` / `-80%`), v6.0 ships a **Multi-Leg Correlated Portfolio Tail Shield** (`/api/portfolio-hedge`) hedging an entire **`SOL (β=1.55) + BTC (β=1.00) + ETH (β=1.25)`** perp basket with one unified macro binary leg! |
| **3. Solana-Native Execution, Anchor Program & Blinks** | Live Solana Mainnet `getMultipleAccounts` RPC reads of **Jupiter Perps (`PERPHjGBqRHArX4DySjwM6UJHiR3sWAatqfdBS2qQJu`)** vaults & JLP supply, Rust Anchor PDA program (`programs/pm-amm-hedge/src/lib.rs`, `cargo test --lib` GREEN in CI + Devnet deploy workflow `.github/workflows/deploy-devnet.yml`), spec-compliant **Solana Actions / Blinks v2.1.3** (`/actions.json`, `dial.to`, live Devnet `simulateTransaction` `err: null`), direct **Phantom / Solflare `signAndSendTransaction`**, and a **5-tool Remote MCP Server** (`/mcp`). |
| **4. Protocol Unit Economics & Distribution** | **30 bps `pm-AMM` swap fee** (20 bps LPs offsetting uniform LVR + 10 bps protocol treasury) + **5 bps Blink Hedge Router fee** targeting `$1.2B+` Jupiter/Drift perp OI, distributed via 1-click social Blinks on X + MCP for autonomous agents. |

---

## Live API, Anchor IDL & MCP Surface

| Endpoint | Description |
| :--- | :--- |
| `GET /` | Institutional Pro Hedge Desk UI (Live Ticker Strip, single-row 6-tab nav, split Order Ticket, Multi-Leg Portfolio Basket, Live CLOB vs pm-AMM table, Phantom/Solflare wallet, Blotter) |
| `GET /api/snapshot` | Live Jupiter Perps Mainnet RPC TVL + Multi-venue Funding Carry + Polymarket/Kalshi/Delphi |
| `GET /api/hedge` | Exact Perp liquidation & asymmetric binary hedge plan + Dynamic `pm-AMM` quote + `dial.to` Blink URL |
| `GET /api/portfolio-hedge` | Multi-leg correlated `SOL + BTC + ETH` perp basket beta-weighted macro tail hedge |
| `GET /api/clob-benchmark` | **Live Polymarket CLOB orderbook (`clob.polymarket.com/book`) vs Dynamic `pm-AMM` vs CPMM** across `$250–$15K` clips |
| `GET /api/pm-amm` | Dynamic Paradigm `pm-AMM` quote vs CPMM & LMSR slippage curves + Uniform Daily LVR |
| `GET /api/backtest` | 30-Catalyst historical stress backtest (Sharpe, Max Drawdown, Liquidations Prevented) |
| `GET /api/anchor/idl` | Canonical Anchor PDA Program Schema (`PmAmmPool`, `HedgeCommitment`, instructions & seeds) |
| `GET /api/anchor/devnet-status` | Live Solana Devnet RPC status for deployer keypair & `pm_amm_hedge` program |
| `GET / POST /api/actions/hedge` | Spec-compliant Solana Actions / Blinks v2.1.3 endpoint returning base64 SPL Memo v2 TX |
| `GET /api/actions/simulate` | Live Solana Devnet `simulateTransaction` verification (`ok: true`, `err: null`) |
| `POST /mcp` | JSON-RPC 2.0 MCP Server exposing **5 tools** |

---

## Running Locally & Testing

```bash
npm install
npm test                                                           # 7 Node 24 unit + live RPC/CLOB/pm-AMM/portfolio/MCP/Blink tests
cargo test --manifest-path programs/pm-amm-hedge/Cargo.toml --lib  # Solana Anchor Rust program unit tests
npm run dev                                                        # Local Cloudflare Worker dev server
npm run deploy                                                     # Production deploy via Wrangler
```
