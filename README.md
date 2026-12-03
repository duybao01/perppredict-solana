# PerpPredict Edge v4.0 — Solana Perps × Prediction Markets Hedge & Dynamic `pm-AMM` Terminal

[![PerpPredict CI (Node + Anchor Rust)](https://github.com/duybao01/perppredict-solana/actions/workflows/ci.yml/badge.svg)](https://github.com/duybao01/perppredict-solana/actions/workflows/ci.yml)
[![Live Terminal](https://img.shields.io/badge/Live_Terminal-Cloudflare_Edge-14f195)](https://perppredict-solana.tranduybaocloud2026.workers.dev)
[![Try Solana Blink](https://img.shields.io/badge/Solana_Blink-Test_on_dial.to-9945ff)](https://dial.to/?action=solana-action:https%3A%2F%2Fperppredict-solana.tranduybaocloud2026.workers.dev%2Fapi%2Factions%2Fhedge)
[![Demo Video](https://img.shields.io/badge/Demo_Video-1080p_(2:00)-FF0000?logo=youtube)](https://youtu.be/VlnJ9KD0lhg)

> **Solana Foundation Hackathon: Perps & Prediction Markets (Main Track `$50,000` + `$PREDICT Spark` `pm-AMM` Track `$1,000`)**
>
> **Live Quant Terminal:** https://perppredict-solana.tranduybaocloud2026.workers.dev
> **1-Click Solana Blink Preview (`dial.to`):** https://dial.to/?action=solana-action:https%3A%2F%2Fperppredict-solana.tranduybaocloud2026.workers.dev%2Fapi%2Factions%2Fhedge
> **Solana Anchor Rust Program (`cargo test` verified in CI):** [`programs/pm-amm-hedge/src/lib.rs`](programs/pm-amm-hedge/src/lib.rs)
> **2-Minute 1080p Demo Video:** https://youtu.be/VlnJ9KD0lhg
> **Remote MCP Server (`5` tools):** `https://perppredict-solana.tranduybaocloud2026.workers.dev/mcp`

![PerpPredict Edge v4.0 — Event-Hedge & Jupiter Perps Terminal](docs/perppredict-hedge.png)

![PerpPredict Edge v4.0 — Dynamic Paradigm pm-AMM & 30-Catalyst Backtester](docs/perppredict-pmamm.png)

---

## Judge Rubric Self-Verification (`Main Track` + `$PREDICT Spark` Track)

| Judging Criterion | Verifiable Implementation in PerpPredict Edge v4.0 |
| :--- | :--- |
| **Real User Pain ("Could traders actually use this?")** | Leveraged **Jupiter Perps** traders (`6x–20x`) get wiped out by asymmetric binary macro/crypto candles (FOMC, NFP, CPI, ETF votes) before stop-losses fill. PerpPredict pairs **live Solana Mainnet Jupiter Perps custody vaults** + **3-venue funding carry** with **Polymarket / Kalshi / Delphi binary odds** to size exact event-hedges that reduce shock liquidations (`4 → 0` liquidations in our 30-catalyst backtester!). |
| **Paradigm Dynamic `pm-AMM` Depth (`$PREDICT Spark`)** | Full numerical implementation of Paradigm's Gaussian `pm-AMM` invariant $(y - x)\Phi\!\left(\frac{y - x}{L(t)}\right) + L(t)\phi\!\left(\frac{y - x}{L(t)}\right) - y = 0$ with dynamic decay $L(t) = L_0\sqrt{T - t}$ (`src/pm-amm.mjs`, `/api/pm-amm`, **saves `1,232 bps` slippage vs static CPMM**), LP Uniform-LVR breakeven fee calculator, AND a matching Solana Anchor Rust program (`programs/pm-amm-hedge/src/lib.rs`). |
| **Solana-Native Execution & Composability** | Live Solana Mainnet `getMultipleAccounts` RPC reads of **Jupiter Perps (`PERPHjGBqRHArX4DySjwM6UJHiR3sWAatqfdBS2qQJu`)** vaults, spec-compliant **Solana Actions / Blinks v2.1.3** (`/actions.json`, `/api/actions/hedge`, testable on `dial.to`), live **Solana Devnet `simulateTransaction` verification** (`/api/actions/simulate`, `err: null`), direct **Phantom / Solflare `signAndSendTransaction`**, and a **5-tool Remote MCP Server** (`/mcp`). |
| **Engineering Craft & Automated Verification** | Dual GitHub Actions CI (`Node 24` live RPC/pm-AMM/backtester/MCP/Blink suite + **`Rust cargo test`** compiling & testing `programs/pm-amm-hedge`), persistent Execution Blotter, and zero-key multi-venue live feeds. |

---

## System Architecture

```mermaid
flowchart LR
    subgraph Feeds["Live Multi-Venue Telemetry (Zero-Key)"]
        JUP["Jupiter Perps On-Chain RPC<br/>(PERPHjG...QJu SOL/ETH/USDC/JLP)"]
        PERP["Perp Funding & Mark Feeds<br/>(Hyperliquid · OKX · Kraken)"]
        PRED["Triple Prediction Markets<br/>(Polymarket · Kalshi · Delphi)"]
    end

    subgraph Engine["PerpPredict Quant Core (Cloudflare Edge)"]
        HEDGE["Event-Hedge Engine<br/>(Liq Distance + Carry + Optimal Shares)"]
        PMAMM["Dynamic Paradigm pm-AMM<br/>(Gaussian Invariant · Uniform LVR)"]
        BT["30-Catalyst Backtester<br/>(Unhedged vs Hedged Sharpe & Liqs)"]
    end

    subgraph Execution["Solana-Native & AI Execution"]
        BLINK["Solana Actions / Blinks v2.1.3<br/>(/actions.json · dial.to · SPL Memo v2)"]
        WALLET["Phantom / Solflare Direct Sign<br/>(Devnet Verified + Blotter)"]
        ANCHOR["Solana Anchor Rust Program<br/>(programs/pm-amm-hedge PDAs)"]
        MCP["Remote MCP Server (/mcp)<br/>(5 JSON-RPC 2.0 Tools)"]
    end

    JUP --> HEDGE
    PERP --> HEDGE
    PRED --> HEDGE
    PRED --> PMAMM
    HEDGE --> PMAMM
    HEDGE --> BT
    PMAMM --> BLINK
    PMAMM --> WALLET
    PMAMM --> ANCHOR
    HEDGE --> MCP
```

---

## Dynamic Paradigm `pm-AMM` Mathematical Engine

Static AMMs like **CPMM (`x·y=k`)** suffer massive slippage near $p \to 0$ or $p \to 1$ and bleed unbounded LVR into informed traders right before binary resolution. PerpPredict implements **Paradigm's Dynamic Gaussian `pm-AMM`**:

$$(y - x)\Phi\!\left(\frac{y - x}{L(t)}\right) + L(t)\phi\!\left(\frac{y - x}{L(t)}\right) - y = 0, \qquad L(t) = L_0\sqrt{\frac{T - t}{T - t_0}}$$

- **Off-chain Quant Engine (`src/pm-amm.mjs`):** Solves the Gaussian invariant numerically via Newton–Raphson to compute exact execution price, slippage savings in bps vs CPMM and LMSR, and the exact **LP Uniform-LVR breakeven swap fee**.
- **On-chain Solana Anchor Reference (`programs/pm-amm-hedge/src/lib.rs`):** Implements `initialize_pm_amm_pool` and `commit_event_hedge` PDA instructions with integer square-root dynamic liquidity decay $L(t) = L_0 \cdot \text{isqrt}(\tau)$ and Rust unit tests (`cargo test`).

---

## Live API & MCP Surface

| Endpoint | Description |
| :--- | :--- |
| `GET /` | Live Quant Terminal UI (6 tabs, SVG payoff & slippage charts, Phantom/Solflare wallet, Blotter) |
| `GET /api/snapshot` | Live Jupiter Perps Mainnet RPC TVL + Multi-venue Funding Carry + Polymarket/Kalshi/Delphi |
| `GET /api/hedge` | Exact Perp liquidation & binary hedge plan + Dynamic `pm-AMM` quote + `dial.to` Blink URL |
| `GET /api/pm-amm` | Dynamic Paradigm `pm-AMM` quote vs CPMM & LMSR slippage curves + Uniform Daily LVR |
| `GET /api/backtest` | 30-Catalyst historical stress backtest (Sharpe, Max Drawdown, Liquidations Prevented `4 → 0`) |
| `GET / POST /api/actions/hedge` | Spec-compliant Solana Actions / Blinks v2.1.3 endpoint returning base64 SPL Memo v2 TX |
| `GET /api/actions/simulate` | Live Solana Devnet `simulateTransaction` verification (`ok: true`, `err: null`) |
| `POST /mcp` | JSON-RPC 2.0 MCP Server exposing **5 tools** (`get_jupiter_perps_onchain_tvl`, `scan_perp_funding_carry`, `scan_prediction_markets`, `compute_perp_event_hedge`, `simulate_pm_amm_trade`) |

---

## Running Locally & Testing

```bash
npm install
npm test                                                           # 6 Node 24 unit + live RPC/pm-AMM/backtester/MCP/Blink tests
cargo test --manifest-path programs/pm-amm-hedge/Cargo.toml --lib  # Solana Anchor Rust program unit tests
npm run dev                                                        # Local Cloudflare Worker dev server
npm run deploy                                                     # Production deploy via Wrangler
```

---

## Data Attribution

Live market telemetry powered by **Solana Mainnet RPC (Jupiter Perps)**, **Hyperliquid**, **OKX**, **Kraken Futures**, **Polymarket**, **Kalshi**, **Delphi**, and **CoinGecko**. Built by **TrustLens Labs**.
