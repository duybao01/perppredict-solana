/**
 * Institutional Pro Trading Desk UI for PerpPredict Edge v6.0 APEX (Solana Perps x Prediction Markets).
 *
 * Aesthetic: Drift / Hyperliquid institutional quant desk — crisp hairline borders,
 * live top market ticker ribbon, single-row 6-tab nav, asymmetric tail-risk order ticket,
 * Paradigm Dynamic pm-AMM vs CPMM/LMSR engine, 30-catalyst backtester, and Colosseum
 * protocol unit economics + Anchor IDL + Solana Blinks v2.1.3 + 5-Tool MCP.
 */

export function renderTerminalHtml(origin = "") {
  const safeOrigin = String(origin || "").replace(/\/$/, "");
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>PerpPredict Edge v6.0 APEX — Solana Perps × Prediction Markets Pro Hedge Desk &amp; CLOB vs pm-AMM</title>
  <style>
    :root {
      --bg: #07090e;
      --surface: #0d1118;
      --surface2: #111722;
      --line: #1c2433;
      --line-hi: #2b374d;
      --text: #eef2f8;
      --muted: #8b9bb4;
      --green: #00e5a0;
      --green-soft: rgba(0, 229, 160, 0.12);
      --purple: #a855f7;
      --cyan: #38bdf8;
      --amber: #f59e0b;
      --red: #ff4d6d;
      --red-soft: rgba(255, 77, 109, 0.12);
      --mono: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
    }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: Inter, ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, sans-serif;
      background: var(--bg);
      color: var(--text);
      line-height: 1.5;
      font-variant-numeric: tabular-nums;
    }
    a { color: var(--cyan); text-decoration: none; }
    a:hover { text-decoration: underline; }

    /* Live Top Ticker Strip */
    .ticker-strip {
      background: #05070b;
      border-bottom: 1px solid var(--line);
      padding: 6px 16px;
      font-family: var(--mono);
      font-size: 11.5px;
      color: var(--muted);
      display: flex;
      gap: 20px;
      align-items: center;
      overflow-x: auto;
      white-space: nowrap;
    }
    .ticker-item { display: inline-flex; align-items: center; gap: 6px; }
    .ticker-item strong { color: var(--text); }
    .live-dot { width: 6px; height: 6px; border-radius: 50%; background: var(--green); box-shadow: 0 0 8px var(--green); }

    /* Top Header */
    .nav-shell {
      border-bottom: 1px solid var(--line);
      background: rgba(13, 17, 24, 0.94);
      position: sticky;
      top: 0;
      z-index: 20;
    }
    .nav-inner {
      max-width: 1320px;
      margin: 0 auto;
      padding: 11px 18px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 10px;
    }
    .brand { display: flex; align-items: center; gap: 10px; }
    .logo {
      width: 34px; height: 34px; border-radius: 8px;
      background: linear-gradient(135deg, var(--green), #38bdf8);
      display: grid; place-items: center; font-weight: 900; color: #041016; font-size: 13px; font-family: var(--mono);
    }
    .brand h1 { font-size: 17px; font-weight: 800; letter-spacing: -0.02em; display: flex; align-items: center; gap: 8px; }
    .brand .sub { color: var(--muted); font-size: 12px; }
    .nav-right { display: flex; gap: 8px; align-items: center; flex-wrap: wrap; }
    .pill {
      font-size: 11px; font-weight: 700; padding: 4px 9px; border-radius: 999px;
      border: 1px solid var(--line-hi); background: #090d14; color: var(--muted); font-family: var(--mono); white-space: nowrap;
    }
    .pill.sol { border-color: rgba(0, 229, 160, 0.35); color: var(--green); background: var(--green-soft); }
    .pill.pur { border-color: rgba(168, 85, 247, 0.35); color: #d8b4fe; background: rgba(168, 85, 247, 0.1); }

    .wrap { max-width: 1320px; margin: 0 auto; padding: 16px 18px 56px; }

    /* Jupiter On-Chain Custody Strip */
    .jup-bar {
      display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 10px; margin-bottom: 14px;
    }
    @media (max-width: 1020px) { .jup-bar { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
    .jcard {
      background: var(--surface); border: 1px solid var(--line); border-radius: 10px; padding: 11px 13px; min-width: 0;
    }
    .jcard .k { font-size: 10.5px; text-transform: uppercase; color: var(--muted); font-weight: 700; letter-spacing: 0.05em; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .jcard .v { font-size: 18px; font-weight: 800; margin-top: 3px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .jcard .sub { font-size: 11.5px; color: var(--muted); margin-top: 2px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }

    /* Single-Row Institutional Tab Bar (NEVER wraps Tab 6!) */
    .tabs {
      display: flex; flex-wrap: nowrap; gap: 6px; margin-bottom: 14px;
      overflow-x: auto; border-bottom: 1px solid var(--line); padding-bottom: 10px;
    }
    .tab {
      background: var(--surface); color: var(--muted); border: 1px solid var(--line);
      padding: 8px 13px; border-radius: 8px; font-weight: 700; font-size: 12.5px;
      cursor: pointer; white-space: nowrap; flex-shrink: 0;
    }
    .tab:hover { border-color: var(--line-hi); color: var(--text); }
    .tab.active {
      background: var(--green-soft); color: var(--green); border-color: rgba(0, 229, 160, 0.5);
    }

    /* Split Desk Layout */
    .desk-grid { display: grid; grid-template-columns: 370px minmax(0, 1fr); gap: 14px; align-items: start; }
    @media (max-width: 980px) { .desk-grid { grid-template-columns: 1fr; } }

    .card { background: var(--surface); border: 1px solid var(--line); border-radius: 12px; padding: 16px; margin-bottom: 14px; min-width: 0; }
    .grid2 { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
    .grid3 { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; }
    @media (max-width: 760px) { .grid2, .grid3 { grid-template-columns: 1fr; } }

    .ticket-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 9px; margin-bottom: 10px; }
    .form-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 10px; margin-bottom: 12px; }
    label { display: block; font-size: 10.5px; text-transform: uppercase; color: var(--muted); font-weight: 700; margin-bottom: 4px; letter-spacing: 0.04em; }
    input, select {
      width: 100%; background: #070a10; color: var(--text); border: 1px solid var(--line-hi);
      border-radius: 7px; padding: 8px 10px; font-size: 13px; font-family: var(--mono);
    }
    input:focus, select:focus { outline: none; border-color: var(--green); }

    button.btn {
      background: var(--green); color: #041016; font-weight: 800;
      border: 0; border-radius: 8px; padding: 8px 14px; font-size: 12.5px; cursor: pointer; white-space: nowrap;
    }
    button.btn:hover { filter: brightness(1.08); }
    button.btn.sec { background: #141c2b; color: var(--text); border: 1px solid var(--line-hi); }
    button.btn.pur { background: linear-gradient(135deg, #9333ea, #38bdf8); color: #fff; }
    .preset-row { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 11px; }
    .chip {
      background: #0a0f18; border: 1px solid var(--line-hi); color: #cbd5e1;
      padding: 4px 9px; border-radius: 999px; font-size: 11px; cursor: pointer; font-weight: 600; white-space: nowrap;
    }
    .chip:hover { border-color: var(--green); color: var(--green); }
    .chip.warn { border-color: rgba(245, 158, 11, 0.45); color: #fcd34d; }

    .table-wrap { overflow-x: auto; }
    table { width: 100%; border-collapse: collapse; font-size: 12.5px; }
    th, td { text-align: left; padding: 9px 8px; border-bottom: 1px solid var(--line); vertical-align: middle; }
    th { font-size: 10.5px; text-transform: uppercase; color: var(--muted); letter-spacing: 0.05em; white-space: nowrap; }
    .tag { display: inline-block; padding: 2px 8px; border-radius: 5px; font-size: 11px; font-weight: 800; font-family: var(--mono); white-space: nowrap; }
    .Poly { background: rgba(56, 189, 248, 0.14); color: #38bdf8; border: 1px solid rgba(56, 189, 248, 0.35); }
    .Kalshi { background: var(--green-soft); color: var(--green); border: 1px solid rgba(0, 229, 160, 0.35); }
    .Delphi { background: rgba(168, 85, 247, 0.16); color: #d8b4fe; border: 1px solid rgba(168, 85, 247, 0.4); }
    .OK { background: var(--green-soft); color: var(--green); border: 1px solid rgba(0, 229, 160, 0.4); }
    .WARN { background: rgba(245, 158, 11, 0.14); color: #fbbf24; border: 1px solid rgba(245, 158, 11, 0.4); }
    .DANGER { background: var(--red-soft); color: var(--red); border: 1px solid rgba(255, 77, 109, 0.4); }
    .mono { font-family: var(--mono); font-size: 12px; }
    .hidden { display: none; }
    pre {
      background: #05070b; border: 1px solid var(--line); border-radius: 9px;
      padding: 12px; overflow-x: auto; font-size: 11.5px; max-height: 340px; color: #cbd5e1; font-family: var(--mono);
    }
    .chart-box { background: #080c13; border: 1px solid var(--line); border-radius: 10px; padding: 12px 14px; margin-top: 12px; }
    .up { color: var(--green); }
    .down { color: var(--red); }
    .verdict-banner {
      display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px;
      padding: 10px 14px; border-radius: 10px; margin-bottom: 12px; border: 1px solid rgba(0, 229, 160, 0.35);
      background: rgba(0, 229, 160, 0.06);
    }
    .verdict-banner.WARN { border-color: rgba(245, 158, 11, 0.4); background: rgba(245, 158, 11, 0.07); }
    .verdict-banner.DANGER { border-color: rgba(255, 77, 109, 0.4); background: rgba(255, 77, 109, 0.07); }
    .foot {
      margin-top: 26px; padding-top: 14px; border-top: 1px solid var(--line);
      display: flex; justify-content: space-between; flex-wrap: wrap; gap: 10px; font-size: 12px; color: var(--muted);
    }
  </style>
</head>
<body>
  <div id="ticker-strip" class="ticker-strip">
    <span class="ticker-item"><span class="live-dot"></span> <strong>SOLANA MAINNET RPC</strong></span>
    <span class="ticker-item">Loading live Jupiter Perps &amp; Hyperliquid / OKX / Kraken mark prices...</span>
  </div>

  <div class="nav-shell">
    <div class="nav-inner">
      <div class="brand">
        <div class="logo">P×P</div>
        <div>
          <h1>PerpPredict Edge <span class="tag OK">v6.0 APEX</span></h1>
          <div class="sub">Solana Perpetuals × Binary Tail-Risk Hedge Desk · Live CLOB vs Dynamic pm-AMM · Multi-Leg Beta Shield · Anchor Rust</div>
        </div>
      </div>
      <div class="nav-right">
        <span class="pill sol">Jupiter Perps RPC</span>
        <span class="pill pur">Anchor IDL + pm-AMM</span>
        <button id="btn-wallet" class="btn pur">Connect Phantom / Solflare</button>
      </div>
    </div>
  </div>

  <div class="wrap">
    <div id="jup-bar" class="jup-bar">
      <div class="jcard"><div class="k">Loading Solana Mainnet RPC...</div><div class="v">—</div><div class="sub">Jupiter Perps Custody Vaults</div></div>
    </div>

    <div class="tabs">
      <button class="tab active" data-tab="hedge">1. Event-Hedge Desk</button>
      <button class="tab" data-tab="pmamm">2. Dynamic pm-AMM &amp; LVR</button>
      <button class="tab" data-tab="backtest">3. 30-Catalyst Backtest</button>
      <button class="tab" data-tab="perps">4. Multi-Venue Perp Carry</button>
      <button class="tab" data-tab="preds">5. Live Prediction Markets</button>
      <button class="tab" data-tab="mcp">6. Protocol Economics · Anchor · Blink/MCP</button>
    </div>

    <!-- TAB 1: INSTITUTIONAL SPLIT-DESK EVENT HEDGE -->
    <section id="panel-hedge">
      <div class="desk-grid">
        <!-- LEFT: ORDER TICKET -->
        <div class="card" style="margin-bottom:0">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
            <strong style="font-size:14px">Event-Hedge Order Ticket</strong>
            <span class="tag OK">Asymmetric Tail Shield</span>
          </div>
          <div class="preset-row">
            <button class="chip" id="pre-fomc">SOL 5x · FOMC Tail (18¢)</button>
            <button class="chip" id="pre-cpi">BTC 8x · CPI Shock (22¢)</button>
            <button class="chip warn" id="pre-warn">ETH 6x · High Prob (58¢)</button>
          </div>
          <div class="ticket-grid">
            <div><label>Perp Market</label><select id="h-sym"><option value="SOL">SOL-PERP</option><option value="BTC">BTC-PERP</option><option value="ETH">ETH-PERP</option><option value="JUP">JUP-PERP</option></select></div>
            <div><label>Direction</label><select id="h-side"><option value="LONG">LONG</option><option value="SHORT">SHORT</option></select></div>
            <div><label>Collateral (USD)</label><input id="h-coll" type="number" value="2500" min="50" step="100" /></div>
            <div><label>Leverage (x)</label><input id="h-lev" type="number" value="5" min="1" max="50" /></div>
            <div><label>YES Prob (0-1)</label><input id="h-prob" type="number" value="0.18" min="0.05" max="0.95" step="0.01" /></div>
            <div><label>Adverse Side</label><select id="h-adv"><option value="YES" selected>YES hurts perp</option><option value="NO">NO hurts perp</option></select></div>
            <div><label>Shock Move (%)</label><input id="h-shock" type="number" value="22" min="3" max="60" /></div>
            <div><label>Coverage (%)</label><input id="h-cov" type="number" value="80" min="10" max="100" /></div>
          </div>
          <div style="margin-bottom:10px">
            <label>Binary Catalyst Label</label>
            <input id="h-label" value="FOMC Surprise Hawkish Hike (Polymarket / Kalshi / Delphi)" />
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
            <button id="btn-hedge" class="btn">Compute Hedge</button>
            <button id="btn-exec-blotter" class="btn pur">Stage in Blotter</button>
            <button id="btn-wallet-sign" class="btn sec">Sign Devnet Blink</button>
            <button id="btn-sim-blink" class="btn sec">Simulate Blink TX</button>
          </div>
        </div>

        <!-- RIGHT: LIVE VERDICT + PAYOFF CURVE -->
        <div class="card" style="margin-bottom:0">
          <div id="hedge-verdict"></div>
          <div id="hedge-results" class="grid2"></div>
          <div id="hedge-chart" class="chart-box"></div>
          <div id="blink-sim-out" style="margin-top:10px"></div>
        </div>
      </div>

      <div class="card" style="margin-top:14px">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px">
          <div>
            <strong style="font-size:14px">Multi-Leg Correlated Portfolio Tail-Risk Shield (<code>SOL + BTC + ETH</code> Basket)</strong>
            <span class="tag OK" style="margin-left:8px">Beta-Weighted Macro Hedge</span>
          </div>
          <button id="btn-portfolio" class="chip">Refresh Basket From Live Marks</button>
        </div>
        <div id="portfolio-summary" class="grid3" style="margin-bottom:10px"></div>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Perp Leg</th><th>Beta to BTC</th><th>Collateral / Notional</th><th>Liq Buffer</th><th>Beta-Adjusted Shock</th><th>Unhedged Shock Loss</th><th>Status</th></tr></thead>
            <tbody id="portfolio-body"><tr><td colspan="7" style="color:var(--muted)">Computing correlated SOL/BTC/ETH portfolio tail hedge...</td></tr></tbody>
          </table>
        </div>
      </div>

      <div class="card" style="margin-top:14px">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
          <strong style="font-size:13.5px">Active Hedged Position Blotter (Persistent Desk Ledger)</strong>
          <button id="btn-clear-blotter" class="chip">Clear Blotter</button>
        </div>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Time</th><th>Perp Leg</th><th>Liq Buffer</th><th>Binary Hedge Leg</th><th>pm-AMM Fill</th><th>Shock Protection</th><th>Status</th></tr></thead>
            <tbody id="blotter-body"><tr><td colspan="7" style="color:var(--muted)">Click "Stage in Blotter" to record a hedged position ticket.</td></tr></tbody>
          </table>
        </div>
      </div>
    </section>

    <!-- TAB 2: DYNAMIC PARADIGM pm-AMM -->
    <section id="panel-pmamm" class="card hidden">
      <div style="color:var(--muted);font-size:13px;margin-bottom:12px">
        Exact <b>Paradigm Dynamic pm-AMM</b> Gaussian invariant <code>(y - x)·Φ((y - x)/L) + L·φ((y - x)/L) - y = 0</code> with square-root liquidity decay <code>L(t) = L₀·√(T - t)</code> achieving uniform Loss-Versus-Rebalancing (LVR) across outcome probabilities — benchmarked head-to-head against <b>CPMM (x·y=k)</b> and <b>LMSR</b>.
      </div>
      <div class="form-grid">
        <div><label>Initial YES Prob (p₀)</label><input id="pm-p" type="number" value="0.18" min="0.05" max="0.95" step="0.01" /></div>
        <div><label>Buy Outcome</label><select id="pm-side"><option value="YES" selected>Buy YES Shares</option><option value="NO">Buy NO Shares</option></select></div>
        <div><label>Order Size (USD)</label><input id="pm-usd" type="number" value="2500" min="50" step="250" /></div>
        <div><label>Pool Liquidity (L₀)</label><input id="pm-l0" type="number" value="25000" min="1000" step="2500" /></div>
        <div><label>Hours to Expiry</label><input id="pm-hrs" type="number" value="72" min="2" max="168" /></div>
        <div><label>Swap Fee (bps)</label><input id="pm-fee" type="number" value="30" min="0" max="200" /></div>
      </div>
      <button id="btn-pmamm" class="btn">Simulate Dynamic pm-AMM Execution</button>
      <div id="pmamm-cards" class="grid3" style="margin-top:14px"></div>
      <div id="pmamm-lp-box" class="jcard" style="margin-top:12px"></div>
      <div id="pmamm-chart" class="chart-box"></div>

      <div class="card" style="margin-top:14px;margin-bottom:0;background:var(--surface2)">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px">
          <strong style="font-size:14px">Live Polymarket CLOB Orderbook vs Paradigm Dynamic pm-AMM Head-to-Head</strong>
          <button id="btn-clob" class="chip">Rescan Live CLOB Book ↻</button>
        </div>
        <div id="clob-meta" style="color:var(--muted);font-size:12.5px;margin-bottom:10px">Fetching live L2 orderbook from <code>clob.polymarket.com/book</code>...</div>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Order Clip</th><th>Live CLOB VWAP</th><th>CLOB Slippage</th><th>Levels Walked</th><th>Dynamic pm-AMM</th><th>Static CPMM</th><th>Execution Winner</th></tr></thead>
            <tbody id="clob-body"><tr><td colspan="7" style="color:var(--muted)">Loading live Polymarket CLOB orderbook benchmark...</td></tr></tbody>
          </table>
        </div>
      </div>
    </section>

    <!-- TAB 3: 30-CATALYST STRESS BACKTESTER -->
    <section id="panel-backtest" class="card hidden">
      <div style="color:var(--muted);font-size:13px;margin-bottom:12px">
        Deterministic <b>30-Catalyst Event-Hedge Backtester</b> replaying historical macro &amp; crypto volatility shocks (CPI, FOMC, NFP, unlocks) to quantify <b>Liquidation Elimination</b>, <b>Max Drawdown Reduction</b>, and <b>Sharpe Lift</b>.
      </div>
      <div style="margin-bottom:12px">
        <button id="btn-bt" class="btn">Run 30-Catalyst Backtest (Current Desk Params)</button>
      </div>
      <div id="bt-cards" class="grid3"></div>
      <div id="bt-chart" class="chart-box"></div>
    </section>

    <!-- TAB 4: PERP FUNDING CARRY -->
    <section id="panel-perps" class="card hidden">
      <div style="color:var(--muted);font-size:13px;margin-bottom:10px">Live perpetual mark vs oracle basis and annualized funding spreads across <b>Hyperliquid</b>, <b>OKX</b>, and <b>Kraken Futures</b>.</div>
      <div class="table-wrap">
        <table>
          <thead><tr><th>Asset</th><th>Mark / Oracle</th><th>Basis</th><th>24h Vol &amp; OI</th><th>Annualized Funding Across Venues</th><th>Spread APR</th><th>Carry Signal</th></tr></thead>
          <tbody id="perps-body"><tr><td colspan="7" style="color:var(--muted)">Loading live perp venues...</td></tr></tbody>
        </table>
      </div>
    </section>

    <!-- TAB 5: PREDICTION MARKETS -->
    <section id="panel-preds" class="card hidden">
      <div style="color:var(--muted);font-size:13px;margin-bottom:10px">Live binary markets across <b>Polymarket</b>, <b>Kalshi</b>, and <b>Delphi</b>. Click <b>Load Into Desk</b> to pipe live implied probability straight into the Event-Hedge Order Ticket &amp; Dynamic pm-AMM.</div>
      <div class="table-wrap">
        <table>
          <thead><tr><th>Venue</th><th>Market Question</th><th>YES / NO</th><th>24h Vol / Liq</th><th>Action</th></tr></thead>
          <tbody id="preds-body"><tr><td colspan="5" style="color:var(--muted)">Loading live prediction markets...</td></tr></tbody>
        </table>
      </div>
    </section>

    <!-- TAB 6: PROTOCOL UNIT ECONOMICS, ANCHOR IDL, SOLANA BLINKS & 5-TOOL MCP -->
    <section id="panel-mcp" class="hidden">
      <div class="card">
        <strong style="font-size:15px">Protocol Business Model, Unit Economics &amp; Go-To-Market (Solana Institutional Viability)</strong>
        <div class="grid3" style="margin-top:12px">
          <div class="jcard">
            <div class="k">Addressable Hedge Flow</div>
            <div class="v up">$1.2B+ Perp OI</div>
            <div class="sub">Jupiter Perps + Drift leveraged positions exposed to FOMC/CPI/ETF binary catalysts</div>
          </div>
          <div class="jcard">
            <div class="k">Protocol Fee Capture</div>
            <div class="v">30 bps pm-AMM + 5 bps Blink</div>
            <div class="sub">20 bps LP yield (covers uniform LVR) · 10 bps protocol treasury · 5 bps router fee</div>
          </div>
          <div class="jcard">
            <div class="k">Distribution Flywheel</div>
            <div class="v">Blinks + MCP Agents</div>
            <div class="sub">1-click dial.to social Blinks on X + 5-tool MCP server for autonomous trading bots</div>
          </div>
        </div>
      </div>

      <div class="card">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px">
          <strong style="font-size:14px">Solana Anchor Rust Program &amp; IDL + Spec-Compliant Blinks v2.1.3</strong>
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <a href="/api/clob-benchmark" target="_blank" class="chip">GET /api/clob-benchmark ↗</a>
            <a href="/api/portfolio-hedge" target="_blank" class="chip">GET /api/portfolio-hedge ↗</a>
            <a href="/api/anchor/idl" target="_blank" class="chip">GET /api/anchor/idl ↗</a>
            <a href="/api/anchor/devnet-status" target="_blank" class="chip">GET /api/anchor/devnet-status ↗</a>
            <a href="/actions.json" target="_blank" class="chip">GET /actions.json ↗</a>
            <a href="/.well-known/mcp/server-card.json" target="_blank" class="chip">MCP Server Card ↗</a>
          </div>
        </div>
        <div style="color:var(--muted);font-size:12.5px;margin-bottom:10px">
          Rust Anchor Program: <code>programs/pm-amm-hedge/src/lib.rs</code> (<code>cargo test --lib</code> verified in CI) · Canonical IDL: <code>programs/pm-amm-hedge/idl/pm_amm_hedge.json</code> · MCP Endpoint: <code class="mono">${safeOrigin}/mcp</code>
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:10px;margin-bottom:10px">
          <select id="mcp-sel" style="max-width:440px">
            <option value="list">tools/list — Discover 5 Perp × Prediction &amp; pm-AMM MCP Tools</option>
            <option value="jup">tools/call — get_jupiter_perps_onchain_tvl (Live Solana RPC)</option>
            <option value="hedge">tools/call — compute_perp_event_hedge (SOL 5x FOMC Tail Hedge)</option>
            <option value="pmamm">tools/call — simulate_pm_amm_trade (Dynamic Gaussian pm-AMM)</option>
            <option value="idl">GET /api/anchor/idl — Inspect Anchor PDA Program Schema</option>
          </select>
          <button id="btn-mcp" class="btn">Execute Live Call</button>
        </div>
        <pre id="mcp-out">Click "Execute Live Call" to test JSON-RPC 2.0 MCP or Anchor IDL response...</pre>
      </div>
    </section>

    <div class="foot">
      <div>Built by <strong>TrustLens Labs</strong> · Solana Foundation Perps &amp; Prediction Markets Hackathon (2026) · PerpPredict Edge v6.0 APEX</div>
      <div>Live Telemetry: Solana Mainnet RPC (Jupiter Perps) · Polymarket CLOB + Gamma · Hyperliquid · OKX · Kraken · Kalshi · Delphi</div>
    </div>
  </div>

<script>
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const fmtUsd = (n) => {
  const v = Number(n || 0);
  const abs = Math.abs(v);
  const sign = v < 0 ? "-" : "";
  if (abs >= 1e9) return sign + "$" + (abs / 1e9).toFixed(2) + "B";
  if (abs >= 1e6) return sign + "$" + (abs / 1e6).toFixed(2) + "M";
  if (abs >= 1e3) return sign + "$" + (abs / 1e3).toFixed(1) + "K";
  return sign + "$" + abs.toFixed(2);
};

let SNAP = null;
let LAST_HEDGE = null;
let WALLET_PUBKEY = null;

document.querySelectorAll(".tab").forEach((b) => {
  b.addEventListener("click", () => {
    document.querySelectorAll(".tab").forEach((x) => x.classList.remove("active"));
    b.classList.add("active");
    ["hedge", "pmamm", "backtest", "perps", "preds", "mcp"].forEach((t) => $("panel-" + t).classList.toggle("hidden", t !== b.dataset.tab));
    if (b.dataset.tab === "pmamm") { runPmAmm(); loadClobBenchmark(); }
    if (b.dataset.tab === "backtest") runBacktest();
  });
});

function applyPreset(sym, side, coll, lev, prob, adv, shock, cov, label) {
  $("h-sym").value = sym;
  $("h-side").value = side;
  $("h-coll").value = coll;
  $("h-lev").value = lev;
  $("h-prob").value = prob;
  $("h-adv").value = adv;
  $("h-shock").value = shock;
  $("h-cov").value = cov;
  $("h-label").value = label;
  runHedge();
}
$("pre-fomc").addEventListener("click", () => applyPreset("SOL", "LONG", 2500, 5, 0.18, "YES", 22, 80, "FOMC Surprise Hawkish Hike (Polymarket / Kalshi / Delphi)"));
$("pre-cpi").addEventListener("click", () => applyPreset("BTC", "LONG", 5000, 8, 0.22, "YES", 15, 75, "US CPI Hot Print > 3.2% Tail Risk Hedge"));
$("pre-warn").addEventListener("click", () => applyPreset("ETH", "LONG", 1000, 6, 0.42, "NO", 18, 80, "Overpriced 58c Binary Hedge (Demonstrates Honest De-Lever Guard)"));

function getWalletProvider() {
  if (window.phantom?.solana?.isPhantom) return window.phantom.solana;
  if (window.solflare?.isSolflare) return window.solflare;
  if (window.solana) return window.solana;
  return null;
}

async function connectSolanaWallet() {
  const provider = getWalletProvider();
  if (!provider) {
    alert("No Solana wallet (Phantom / Solflare) detected. Use 'Simulate Blink TX' to run a live Solana Devnet simulateTransaction verification!");
    return null;
  }
  const resp = await provider.connect();
  WALLET_PUBKEY = resp.publicKey.toString();
  $("btn-wallet").textContent = "Wallet: " + WALLET_PUBKEY.slice(0, 4) + "…" + WALLET_PUBKEY.slice(-4);
  return { provider, pubkey: WALLET_PUBKEY };
}
$("btn-wallet").addEventListener("click", () => connectSolanaWallet().catch((e) => alert("Wallet cancelled: " + String(e.message || e))));

function loadBlotter() {
  try { return JSON.parse(localStorage.getItem("perppredict_blotter_v5") || "[]"); } catch { return []; }
}
function saveBlotter(rows) {
  localStorage.setItem("perppredict_blotter_v5", JSON.stringify(rows.slice(0, 15)));
  renderBlotter();
}
function renderBlotter() {
  const rows = loadBlotter();
  if (!rows.length) {
    $("blotter-body").innerHTML = '<tr><td colspan="7" style="color:var(--muted)">Click "Stage in Blotter" to record a hedged position ticket.</td></tr>';
    return;
  }
  $("blotter-body").innerHTML = rows.map((r) =>
    "<tr>" +
      "<td class='mono'>" + esc(r.time) + "</td>" +
      "<td><b>" + esc(r.perp) + "</b></td>" +
      "<td class='mono'>" + esc(r.liq) + "</td>" +
      "<td><span class='up'>" + esc(r.hedge) + "</span></td>" +
      "<td class='mono'>" + esc(r.pmPx) + "</td>" +
      "<td><b class='up'>-" + esc(r.cut) + "% loss</b></td>" +
      "<td><span class='tag OK'>" + esc(r.status) + "</span></td>" +
    "</tr>"
  ).join("");
}

$("btn-clear-blotter").addEventListener("click", () => saveBlotter([]));
$("btn-exec-blotter").addEventListener("click", () => {
  if (!LAST_HEDGE) return;
  const rows = loadBlotter();
  rows.unshift({
    time: new Date().toLocaleTimeString(),
    perp: LAST_HEDGE.perp.side + " " + LAST_HEDGE.perp.symbol + " " + LAST_HEDGE.perp.leverage + "x (" + fmtUsd(LAST_HEDGE.perp.notionalUsd) + ")",
    liq: fmtUsd(LAST_HEDGE.perp.liquidationPriceUsd) + " (" + LAST_HEDGE.perp.liqBufferPct + "%)",
    hedge: LAST_HEDGE.hedgePlan.hedgeShares + " " + LAST_HEDGE.hedgePlan.buyOutcome + " (" + fmtUsd(LAST_HEDGE.hedgePlan.hedgeCostUsd) + ")",
    pmPx: LAST_HEDGE.pmAmmExecution ? (LAST_HEDGE.pmAmmExecution.avgExecutionPrice * 100).toFixed(2) + "¢" : "—",
    cut: LAST_HEDGE.hedgePlan.lossReductionPct,
    status: WALLET_PUBKEY ? "WALLET READY" : "STAGED",
  });
  saveBlotter(rows);
});

$("btn-wallet-sign").addEventListener("click", async () => {
  try {
    const conn = await connectSolanaWallet();
    if (!conn) return;
    const q = new URLSearchParams({
      symbol: $("h-sym").value, side: $("h-side").value,
      collateralUsd: $("h-coll").value, leverage: $("h-lev").value, eventYesProb: $("h-prob").value,
    });
    $("blink-sim-out").innerHTML = "<pre>Building Solana Actions v2.1.3 Blink TX for " + esc(conn.pubkey) + "...</pre>";
    const res = await fetch("/api/actions/hedge?" + q.toString(), {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ account: conn.pubkey }),
    });
    const j = await res.json();
    if (!j.transaction) throw new Error(j.message || "Failed to build TX");
    const raw = Uint8Array.from(atob(j.transaction), (c) => c.charCodeAt(0));
    if (conn.provider.signAndSendTransaction) {
      try {
        const web3 = await import("https://esm.sh/@solana/web3.js@1.95.8");
        const tx = web3.Transaction.from(raw);
        const sent = await conn.provider.signAndSendTransaction(tx);
        const sig = sent?.signature || String(sent);
        $("blink-sim-out").innerHTML = '<pre>CONFIRMED BROADCAST ON SOLANA DEVNET!\\nSignature: ' + esc(sig) + '\\nExplorer: https://explorer.solana.com/tx/' + esc(sig) + '?cluster=devnet</pre>';
        return;
      } catch (signErr) {
        $("blink-sim-out").innerHTML = "<pre>Wallet sign prompt returned: " + esc(String(signErr?.message || signErr)) + "\\nUnsigned TX ready (" + raw.length + " bytes)</pre>";
        return;
      }
    }
    $("blink-sim-out").innerHTML = "<pre>" + esc(JSON.stringify({ signer: conn.pubkey, txBytes: raw.length, message: j.message }, null, 2)) + "</pre>";
  } catch (e) {
    $("blink-sim-out").innerHTML = "<pre>Wallet flow: " + esc(String(e.message || e)) + "</pre>";
  }
});

async function loadSnapshot() {
  const r = await fetch("/api/snapshot");
  SNAP = await r.json();

  const j = SNAP.jupiterPerps;
  const mkts = SNAP.perps?.markets || [];
  const tickerItems = [
    '<span class="ticker-item"><span class="live-dot"></span> <strong>MAINNET SLOT #' + esc(j?.slot || "LIVE") + '</strong></span>',
    ...mkts.slice(0, 4).map((m) =>
      '<span class="ticker-item"><strong>' + esc(m.symbol) + '-PERP</strong> ' + fmtUsd(m.markPriceUsd) + ' <span class="' + (m.fundingSpreadAprPct >= 2 ? 'up' : '') + '">(' + m.fundingSpreadAprPct + '% carry)</span></span>'
    ),
    '<span class="ticker-item"><strong>JUP PERPS TVL</strong> <span class="up">' + fmtUsd(j?.trackedVaultTvlUsd || 0) + '</span></span>',
  ];
  $("ticker-strip").innerHTML = tickerItems.join("");

  if (j && !j.degraded && j.trackedVaultTvlUsd > 0) {
    $("jup-bar").innerHTML =
      '<div class="jcard"><div class="k">Jupiter Perps Vaults (Slot #' + esc(j.slot) + ')</div><div class="v up">' + fmtUsd(j.trackedVaultTvlUsd) + '</div><div class="sub">PERPHjGB…qQJu Mainnet RPC</div></div>' +
      '<div class="jcard"><div class="k">JLP On-Chain Supply</div><div class="v">' + Number(j.jlpSupply).toLocaleString("en-US", { maximumFractionDigits: 2 }) + '</div><div class="sub">Verified Solana Mainnet</div></div>' +
      j.vaults.slice(0, 3).map((v) => '<div class="jcard"><div class="k">Jupiter ' + esc(v.asset) + ' Custody</div><div class="v">' + fmtUsd(v.valueUsd) + '</div><div class="sub">' + Number(v.amount).toLocaleString("en-US", { maximumFractionDigits: 1 }) + ' ' + esc(v.asset) + '</div></div>').join("");
  } else if (j) {
    $("jup-bar").innerHTML =
      '<div class="jcard"><div class="k">Jupiter Perps Program</div><div class="v up">PERPHjGB…qQJu</div><div class="sub">Live Solana Mainnet</div></div>' +
      '<div class="jcard"><div class="k">Live Perp Markets</div><div class="v">' + (SNAP.perps?.count || 0) + ' Assets</div><div class="sub">Hyperliquid · OKX · Kraken</div></div>' +
      '<div class="jcard"><div class="k">Prediction Venues</div><div class="v">' + (SNAP.predictions?.count || 0) + ' Live</div><div class="sub">Polymarket · Kalshi · Delphi</div></div>';
  }

  $("perps-body").innerHTML = mkts.map((m) =>
    "<tr>" +
      "<td><b>" + esc(m.symbol) + "-PERP</b><br/><span class='mono' style='color:var(--muted)'>Max " + m.maxLeverage + "x</span></td>" +
      "<td><b>" + fmtUsd(m.markPriceUsd) + "</b><br/><span class='mono' style='color:var(--muted)'>Oracle " + fmtUsd(m.oraclePriceUsd) + "</span></td>" +
      "<td class='mono'>" + (m.basisBps >= 0 ? "+" : "") + m.basisBps + " bps</td>" +
      "<td>Vol " + fmtUsd(m.volume24hUsd) + "<br/><span class='mono' style='color:var(--muted)'>OI " + fmtUsd(m.openInterestUsd) + "</span></td>" +
      "<td>" + m.venues.map((v) => "<span class='mono'>" + esc(v.venue) + ": <b>" + v.aprPct + "%</b></span>").join("<br/>") + "</td>" +
      "<td><b class='" + (m.fundingSpreadAprPct >= 2 ? "up" : "") + "'>" + m.fundingSpreadAprPct + "%</b></td>" +
      "<td style='color:var(--muted);font-size:12px'>" + esc(m.carryStrategy) + "</td>" +
    "</tr>"
  ).join("");

  $("preds-body").innerHTML = (SNAP.predictions?.markets || []).map((p) => {
    const cls = p.venue === "Polymarket" ? "Poly" : p.venue === "Kalshi" ? "Kalshi" : "Delphi";
    return "<tr>" +
      "<td><span class='tag " + cls + "'>" + esc(p.venue) + "</span></td>" +
      "<td><a href='" + esc(p.url) + "' target='_blank' rel='noopener'>" + esc(p.question) + "</a></td>" +
      "<td class='mono'><b class='up'>YES " + Math.round(p.yesPrice * 100) + "¢</b> / <span class='down'>NO " + Math.round(p.noPrice * 100) + "¢</span></td>" +
      "<td>Vol " + fmtUsd(p.volume24hUsd) + "<br/><span class='mono' style='color:var(--muted)'>Liq " + fmtUsd(p.liquidityUsd) + "</span></td>" +
      "<td><button class='chip' onclick='loadCatalyst(" + JSON.stringify(p.question.slice(0, 72)) + "," + p.yesPrice + ")'>Load Into Desk</button></td>" +
    "</tr>";
  }).join("");

  renderBlotter();
  runHedge();
  loadPortfolioHedge();
}

async function loadPortfolioHedge() {
  try {
    const q = new URLSearchParams({
      leverage: $("h-lev").value || "5",
      eventYesProb: $("h-prob").value || "0.18",
      adverseOutcome: $("h-adv").value || "YES",
      hedgeCoveragePct: $("h-cov").value || "80",
    });
    const d = await (await fetch("/api/portfolio-hedge?" + q.toString())).json();
    const s = d.portfolioSummary;
    $("portfolio-summary").innerHTML =
      '<div class="jcard"><div class="k">Combined Basket Exposure</div><div class="v">' + fmtUsd(s.totalNotionalUsd) + ' (' + s.effectivePortfolioLeverage + 'x)</div><div class="sub">Collateral ' + fmtUsd(s.totalCollateralUsd) + ' · ' + s.liquidatedLegsCount + '/' + d.legsCount + ' legs hit LIQ on shock</div></div>' +
      '<div class="jcard" style="border-color:rgba(0,229,160,0.35)"><div class="k">Single Unified Binary Hedge</div><div class="v up">' + s.unifiedHedgeShares.toLocaleString("en-US", { maximumFractionDigits: 0 }) + ' ' + esc(s.unifiedBuyOutcome) + ' @ ' + Math.round(s.sharePriceUsd * 100) + '¢</div><div class="sub">Total Cost <b class="up">' + fmtUsd(s.unifiedHedgeCostUsd) + '</b> (' + s.costPctOfNotional + '% of basket notional)</div></div>' +
      '<div class="jcard"><div class="k">Portfolio Tail Capital Rescued</div><div class="v up">+' + fmtUsd(s.unifiedNetGainIfHitUsd) + ' (-' + s.lossReductionPct + '%)</div><div class="sub">Unhedged -' + fmtUsd(s.totalUnhedgedShockLossUsd) + ' → Hedged ' + fmtUsd(s.hedgedPortfolioShockPnlUsd) + '</div></div>';
    $("portfolio-body").innerHTML = (d.legs || []).map((l) =>
      "<tr>" +
        "<td><b>" + esc(l.side) + " " + esc(l.symbol) + "-PERP (" + l.leverage + "x)</b></td>" +
        "<td class='mono'>" + l.betaToBtc.toFixed(2) + "x</td>" +
        "<td class='mono'>" + fmtUsd(l.collateralUsd) + " / " + fmtUsd(l.notionalUsd) + "</td>" +
        "<td class='mono'>" + l.liqBufferPct + "% (" + fmtUsd(l.liquidationPriceUsd) + ")</td>" +
        "<td class='mono down'>-" + l.betaAdjustedShockPct + "%</td>" +
        "<td class='mono down'>-" + fmtUsd(l.unhedgedShockLossUsd) + "</td>" +
        "<td><span class='tag " + (l.isLiquidatedOnShock ? "DANGER" : "WARN") + "'>" + (l.isLiquidatedOnShock ? "LIQUIDATED" : "DRAWDOWN") + "</span></td>" +
      "</tr>"
    ).join("");
  } catch (e) {
    $("portfolio-body").innerHTML = '<tr><td colspan="7">Portfolio hedge error: ' + esc(String(e)) + '</td></tr>';
  }
}

async function loadClobBenchmark() {
  $("clob-meta").textContent = "Fetching live Polymarket CLOB orderbook from clob.polymarket.com/book...";
  try {
    const q = new URLSearchParams({
      liquidityL0: $("pm-l0").value || "25000",
      hoursToExpiry: $("pm-hrs").value || "72",
    });
    const d = await (await fetch("/api/clob-benchmark?" + q.toString())).json();
    if (d.error) throw new Error(d.error);
    const m = d.market;
    $("clob-meta").innerHTML =
      '<b>Live Market:</b> <a href="' + esc(m.url) + '" target="_blank" rel="noopener">' + esc(m.question) + '</a> · Best Bid/Ask: <span class="mono"><b>' + (m.bestBid * 100).toFixed(1) + '¢ / ' + (m.bestAsk * 100).toFixed(1) + '¢</b> (' + m.bidAskSpreadBps + ' bps spread · ' + m.askLevelsCount + ' ask levels · ' + fmtUsd(m.totalAskDepthUsd) + ' ask depth)</span><div style="margin-top:4px;color:#00e5a0">' + esc(d.architectureInsight) + '</div>';
    $("clob-body").innerHTML = (d.ladder || []).map((row) =>
      "<tr>" +
        "<td class='mono'><b>" + fmtUsd(row.orderUsd) + "</b></td>" +
        "<td class='mono'>" + (row.clob.avgExecutionPrice * 100).toFixed(2) + "¢</td>" +
        "<td class='mono'>" + row.clob.slippageVsMidBps + " bps" + (row.clob.fullyFilled ? "" : " (PARTIAL)") + "</td>" +
        "<td class='mono'>" + row.clob.levelsConsumed + " lvls</td>" +
        "<td class='mono up'><b>" + (row.pmAmm.avgExecutionPrice * 100).toFixed(2) + "¢ (" + row.pmAmm.slippageBps + " bps)</b></td>" +
        "<td class='mono down'>" + row.cpmm.slippageBps + " bps</td>" +
        "<td><span class='tag " + (row.winner.startsWith("Dynamic") ? "OK" : "Poly") + "'>" + esc(row.winner) + "</span></td>" +
      "</tr>"
    ).join("");
  } catch (e) {
    $("clob-meta").textContent = "CLOB benchmark unavailable: " + String(e.message || e);
  }
}

window.loadCatalyst = function(q, yesProb) {
  $("h-label").value = q;
  $("h-prob").value = Number(yesProb).toFixed(2);
  $("pm-p").value = Number(yesProb).toFixed(2);
  $("h-adv").value = yesProb <= 0.5 ? "YES" : "NO";
  document.querySelector('.tab[data-tab="hedge"]').click();
  runHedge();
};

function renderDualSvg(title, legA, legB, pts, keyA, keyB, xFmt, yPrefix = "$") {
  const W = 760, H = 228, PL = 62, PR = 24, PT = 18, PB = 34;
  const vals = pts.flatMap((c) => [c[keyA], c[keyB], 0]);
  const minY = Math.min(...vals), maxY = Math.max(...vals);
  const spanY = Math.max(10, maxY - minY);
  const xOf = (i) => PL + (i / Math.max(1, pts.length - 1)) * (W - PL - PR);
  const yOf = (v) => H - PB - ((v - minY) / spanY) * (H - PT - PB);
  const zeroY = yOf(0);
  const lineA = pts.map((c, i) => xOf(i).toFixed(1) + "," + yOf(c[keyA]).toFixed(1)).join(" ");
  const lineB = pts.map((c, i) => xOf(i).toFixed(1) + "," + yOf(c[keyB]).toFixed(1)).join(" ");
  const step = Math.max(1, Math.floor(pts.length / 8));
  const xLabels = pts.map((c, i) => (i % step === 0 || i === pts.length - 1)
    ? '<text x="' + xOf(i).toFixed(1) + '" y="' + (H - 10) + '" text-anchor="middle" fill="#8b9bb4" font-family="ui-monospace,monospace" font-size="10.5">' + esc(xFmt(c)) + '</text>'
    : ''
  ).join("");
  const yTicks = [maxY, (maxY + minY) / 2, minY].map((yv) => {
    const yy = yOf(yv);
    const lbl = yPrefix === "$" ? fmtUsd(yv) : Math.round(yv) + " bps";
    return '<line x1="' + PL + '" y1="' + yy.toFixed(1) + '" x2="' + (W - PR) + '" y2="' + yy.toFixed(1) + '" stroke="#172030"/>' +
      '<text x="' + (PL - 8) + '" y="' + (yy + 3.5).toFixed(1) + '" text-anchor="end" fill="#8b9bb4" font-family="ui-monospace,monospace" font-size="10">' + esc(lbl) + '</text>';
  }).join("");

  return '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;flex-wrap:wrap;gap:6px">' +
    '<strong style="font-size:12.5px">' + esc(title) + '</strong>' +
    '<span class="mono" style="font-size:11px;color:var(--muted)"><span style="color:#00e5a0">━━ ' + esc(legA) + '</span> &nbsp; <span style="color:#ff4d6d">╌╌ ' + esc(legB) + '</span></span></div>' +
    '<svg viewBox="0 0 ' + W + ' ' + H + '" style="width:100%;height:auto;display:block">' +
    yTicks +
    '<line x1="' + PL + '" y1="' + zeroY.toFixed(1) + '" x2="' + (W - PR) + '" y2="' + zeroY.toFixed(1) + '" stroke="#3b4d6b" stroke-dasharray="4 4"/>' +
    '<polyline fill="none" stroke="#ff4d6d" stroke-width="2.2" stroke-dasharray="6 4" points="' + lineB + '"/>' +
    '<polyline fill="none" stroke="#00e5a0" stroke-width="2.8" points="' + lineA + '"/>' +
    xLabels + '</svg>';
}

async function runHedge() {
  const q = new URLSearchParams({
    symbol: $("h-sym").value, side: $("h-side").value, collateralUsd: $("h-coll").value,
    leverage: $("h-lev").value, eventYesProb: $("h-prob").value, adverseOutcome: $("h-adv").value,
    expectedAdverseMovePct: $("h-shock").value, hedgeCoveragePct: $("h-cov").value, catalystLabel: $("h-label").value,
  });
  const d = await (await fetch("/api/hedge?" + q.toString())).json();
  LAST_HEDGE = d;
  const p = d.perp, c = d.catalyst, h = d.hedgePlan, pm = d.pmAmmExecution;
  const isOk = h.recommendation === "OPTIMAL_TAIL_HEDGE" || h.recommendation === "DEPLOY_EVENT_HEDGE";
  const badgeCls = isOk ? "OK" : h.recommendation === "REDUCE_LEVERAGE_INSTEAD" ? "WARN" : "DANGER";
  const verdictCopy = h.recommendation === "OPTIMAL_TAIL_HEDGE"
    ? "Paying " + fmtUsd(h.hedgeCostUsd) + " (" + h.hedgeCostAsPctOfNotional + "% of notional) neutralizes a -" + fmtUsd(c.unhedgedShockLossUsd) + " liquidation wipeout — saving +" + fmtUsd(h.hedgeNetGainIfHitUsd) + " net!"
    : h.recommendation === "REDUCE_LEVERAGE_INSTEAD"
      ? "Binary cost (" + fmtUsd(h.hedgeCostUsd) + ") exceeds 45% of collateral — deleveraging the perp leg is more capital-efficient than buying an expensive binary."
      : "Event hedge cuts adverse catalyst drawdown by " + h.lossReductionPct + "% (" + fmtUsd(h.hedgeCostAsPctOfNotional) + "% notional cost).";

  $("hedge-verdict").innerHTML =
    '<div class="verdict-banner ' + badgeCls + '">' +
      '<div><span class="tag ' + badgeCls + '">' + esc(h.recommendation) + '</span> <span style="font-size:12.5px;margin-left:8px;color:#e2e8f0">' + esc(verdictCopy) + '</span></div>' +
      '<a class="chip" href="' + esc(d.solanaBlink?.dialToPreview) + '" target="_blank" rel="noopener">Open dial.to Blink ↗</a>' +
    '</div>';

  $("hedge-results").innerHTML =
    '<div class="jcard">' +
      '<div class="k">Solana Perp Leg &amp; Liquidation Risk</div>' +
      '<div class="v">' + esc(p.side) + ' ' + esc(p.symbol) + ' · ' + fmtUsd(p.notionalUsd) + ' (' + p.leverage + 'x)</div>' +
      '<div class="sub">Entry <b>' + fmtUsd(p.entryPriceUsd) + '</b> · Liq <b class="down">' + fmtUsd(p.liquidationPriceUsd) + '</b> (' + p.liqBufferPct + '% buffer)</div>' +
      '<div class="sub">3d Carry: <b>' + fmtUsd(p.fundingCostUsd) + '</b> (' + p.fundingAprPct + '% APR) · Shock Loss: <b class="down">-' + fmtUsd(c.unhedgedShockLossUsd) + '</b> ' + (c.isLiquidatedOnShock ? '<span class="tag DANGER">LIQ</span>' : '') + '</div>' +
    '</div>' +
    '<div class="jcard" style="border-color:rgba(0,229,160,0.3)">' +
      '<div class="k">Binary Hedge Leg + Dynamic pm-AMM Quote</div>' +
      '<div class="v">Buy <span class="up">' + h.hedgeShares + ' ' + esc(h.buyOutcome) + '</span> @ ' + Math.round(h.sharePriceUsd * 100) + '¢</div>' +
      '<div class="sub">Hedge Cost: <b class="up">' + fmtUsd(h.hedgeCostUsd) + '</b> · pm-AMM Fill: <b>' + (pm ? (pm.avgExecutionPrice * 100).toFixed(2) + '¢ (' + pm.slippageBps + ' bps)' : '—') + '</b></div>' +
      '<div class="sub">Shock Loss Cut: <b class="up">-' + h.lossReductionPct + '%</b> → Hedged Shock PnL: <b>' + fmtUsd(h.hedgedShockNetPnlUsd) + '</b></div>' +
    '</div>';

  $("hedge-chart").innerHTML = renderDualSvg(
    "Payoff Curve: Hedged vs Unhedged PnL Across ±30% Catalyst Shock",
    "Event-Hedged PnL ($)",
    "Unhedged Perp PnL ($)",
    d.payoffCurve || [],
    "hedgedPnlUsd",
    "unhedgedPnlUsd",
    (pt) => (pt.priceMovePct >= 0 ? "+" : "") + pt.priceMovePct + "%",
    "$"
  );
}

async function runPmAmm() {
  const q = new URLSearchParams({
    initialYesProb: $("pm-p").value, buySide: $("pm-side").value, orderUsd: $("pm-usd").value,
    liquidityL0: $("pm-l0").value, hoursToExpiry: $("pm-hrs").value, feeBps: $("pm-fee").value,
  });
  const d = await (await fetch("/api/pm-amm?" + q.toString())).json();
  $("pmamm-cards").innerHTML =
    '<div class="jcard" style="border-color:rgba(0,229,160,0.35)"><div class="k">Dynamic pm-AMM Execution</div><div class="v up">' + (d.pmAmm.avgExecutionPrice * 100).toFixed(2) + '¢ (' + d.pmAmm.slippageBps + ' bps)</div><div class="sub">' + d.pmAmm.sharesReceived + ' shares · L(t)=' + d.inputs.effectiveL + ' · Uniform LVR ' + d.pmAmm.uniformDailyLvrPct + '%/d</div></div>' +
    '<div class="jcard"><div class="k">Static CPMM (x·y=k)</div><div class="v down">' + (d.benchmarks.cpmm.avgExecutionPrice * 100).toFixed(2) + '¢ (' + d.benchmarks.cpmm.slippageBps + ' bps)</div><div class="sub">pm-AMM saves <b class="up">' + d.benchmarks.slippageSavedVsCpmmBps + ' bps</b> slippage</div></div>' +
    '<div class="jcard"><div class="k">LMSR Benchmark</div><div class="v">' + (d.benchmarks.lmsr.avgExecutionPrice * 100).toFixed(2) + '¢ (' + d.benchmarks.lmsr.slippageBps + ' bps)</div><div class="sub">Post YES Prob: ' + (d.pmAmm.postTradeYesProb * 100).toFixed(2) + '%</div></div>';
  const reqVolDaily = d.pmAmm.poolValueUsd * (d.pmAmm.uniformDailyLvrPct / 100) / Math.max(0.0005, d.inputs.feeBps / 10000);
  $("pmamm-lp-box").innerHTML =
    '<div class="k">LP Uniform-LVR Breakeven Economics (Anchor Program: <code>programs/pm-amm-hedge/src/lib.rs</code>)</div>' +
    '<div class="sub" style="margin-top:5px;white-space:normal">Pool Value V(p,t): <b>' + fmtUsd(d.pmAmm.poolValueUsd) + '</b> · Uniform Daily LVR: <b class="down">' + d.pmAmm.uniformDailyLvrPct + '%/day</b> (' + fmtUsd(d.pmAmm.poolValueUsd * d.pmAmm.uniformDailyLvrPct / 100) + '/day) · At <b>' + d.inputs.feeBps + ' bps</b> fee, LP breaks even at <b class="up">' + fmtUsd(reqVolDaily) + '/day</b> turnover (<b>' + (reqVolDaily / Math.max(1, d.pmAmm.poolValueUsd)).toFixed(1) + 'x</b> daily TVL).</div>';
  $("pmamm-chart").innerHTML = renderDualSvg("Execution Slippage (bps) Across Trade Sizes ($250 – $15K)", "Dynamic pm-AMM (Lower = Better)", "Static CPMM", d.depthCurve || [], "pmAmmSlippageBps", "cpmmSlippageBps", (pt) => "$" + (pt.orderUsd >= 1000 ? (pt.orderUsd / 1000) + "K" : pt.orderUsd), "bps");
}

async function runBacktest() {
  const q = new URLSearchParams({
    symbol: $("h-sym").value, collateralUsd: $("h-coll").value, leverage: $("h-lev").value,
    eventYesProb: $("h-prob").value, hedgeCoveragePct: $("h-cov").value,
  });
  const d = await (await fetch("/api/backtest?" + q.toString())).json();
  $("bt-cards").innerHTML =
    '<div class="jcard" style="border-color:rgba(0,229,160,0.35)"><div class="k">Event-Hedged (30 Catalysts)</div><div class="v up">' + fmtUsd(d.hedged.endingEquityUsd) + '</div><div class="sub">Sharpe <b>' + d.hedged.sharpe + '</b> · Max DD <b class="up">' + d.hedged.maxDrawdownPct + '%</b> · Liqs <b class="up">' + d.hedged.liquidations + '</b></div></div>' +
    '<div class="jcard"><div class="k">Unhedged ' + d.leverage + 'x Baseline</div><div class="v down">' + fmtUsd(d.unhedged.endingEquityUsd) + '</div><div class="sub">Sharpe <b>' + d.unhedged.sharpe + '</b> · Max DD <b class="down">' + d.unhedged.maxDrawdownPct + '%</b> · Liqs <b class="down">' + d.unhedged.liquidations + '</b></div></div>' +
    '<div class="jcard"><div class="k">Risk Reduction Impact</div><div class="v up">-' + d.drawdownReductionPct + '% Max DD</div><div class="sub">' + Math.max(0, d.unhedged.liquidations - d.hedged.liquidations) + ' liquidations prevented · Buffer ' + d.liqBufferPct + '%</div></div>';
  $("bt-chart").innerHTML = renderDualSvg("30-Catalyst Cumulative Equity Curve (Hedged vs Unhedged)", "Event-Hedged Equity ($)", "Unhedged Perp Equity ($)", d.equityCurve || [], "hedgedUsd", "unhedgedUsd", (pt) => "E" + pt.step, "$");
}

async function simBlink() {
  const q = new URLSearchParams({
    symbol: $("h-sym").value, side: $("h-side").value, collateralUsd: $("h-coll").value,
    leverage: $("h-lev").value, eventYesProb: $("h-prob").value,
  });
  $("blink-sim-out").innerHTML = '<pre>Building SPL Memo v2 Solana Blink TX and running live Devnet simulateTransaction...</pre>';
  const d = await (await fetch("/api/actions/simulate?" + q.toString())).json();
  $("blink-sim-out").innerHTML = '<pre>' + esc(JSON.stringify(d, null, 2)) + '</pre>';
}

async function runMcp() {
  const sel = $("mcp-sel").value;
  if (sel === "idl") {
    $("mcp-out").textContent = "GET /api/anchor/idl...";
    const d = await (await fetch("/api/anchor/idl")).json();
    $("mcp-out").textContent = JSON.stringify(d, null, 2);
    return;
  }
  let body;
  if (sel === "list") body = { jsonrpc: "2.0", id: 1, method: "tools/list", params: {} };
  else if (sel === "jup") body = { jsonrpc: "2.0", id: 2, method: "tools/call", params: { name: "get_jupiter_perps_onchain_tvl", arguments: {} } };
  else if (sel === "pmamm") body = { jsonrpc: "2.0", id: 4, method: "tools/call", params: { name: "simulate_pm_amm_trade", arguments: { initialYesProb: 0.18, buySide: "YES", orderUsd: 2500, liquidityL0: 25000, hoursToExpiry: 72 } } };
  else body = { jsonrpc: "2.0", id: 3, method: "tools/call", params: { name: "compute_perp_event_hedge", arguments: { symbol: "SOL", side: "LONG", collateralUsd: 2500, leverage: 5, eventYesProb: 0.18, adverseOutcome: "YES", expectedAdverseMovePct: 22 } } };
  $("mcp-out").textContent = "POST /mcp " + JSON.stringify(body) + "\\n\\nLoading...";
  const d = await (await fetch("/mcp", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) })).json();
  $("mcp-out").textContent = JSON.stringify(d, null, 2);
}

$("btn-hedge").addEventListener("click", () => { runHedge(); loadPortfolioHedge(); });
$("btn-portfolio").addEventListener("click", loadPortfolioHedge);
$("btn-pmamm").addEventListener("click", () => { runPmAmm(); loadClobBenchmark(); });
$("btn-clob").addEventListener("click", loadClobBenchmark);
$("btn-bt").addEventListener("click", runBacktest);
$("btn-sim-blink").addEventListener("click", simBlink);
$("btn-mcp").addEventListener("click", runMcp);

const initTab = new URLSearchParams(location.search).get("tab");
if (initTab && ["hedge", "pmamm", "backtest", "perps", "preds", "mcp"].includes(initTab)) {
  const tb = document.querySelector('.tab[data-tab="' + initTab + '"]');
  if (tb) tb.click();
}
loadSnapshot();
</script>
</body>
</html>`;
}
