/**
 * Quant Terminal Web UI for PerpPredict Edge v2.0 (Solana Perps x Prediction Markets).
 * Features:
 *  - Live Solana Mainnet Jupiter Perps custody vaults & JLP supply via RPC
 *  - Real Phantom / Solflare / Backpack Browser Wallet Connect + On-Chain Blink Sign & Send
 *  - Interactive Perp x Prediction Event-Hedge Engine + SVG Payoff Curve + Paper/Live Trade Blotter
 *  - Dynamic Paradigm pm-AMM Pricing, Slippage & Uniform-LVR Benchmark (vs CPMM & LMSR)
 *  - 30-Catalyst Historical Stress Backtester with SVG Equity Curve (Sharpe & Max Drawdown)
 *  - Multi-venue Perp Funding Carry, Triple Prediction Aggregator & 5-Tool Remote MCP Server
 */

export function renderTerminalHtml(origin = "") {
  const safeOrigin = String(origin || "").replace(/\/$/, "");
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>PerpPredict Edge v2.0 — Solana Perps × Prediction Markets &amp; Dynamic pm-AMM Terminal</title>
  <style>
    :root {
      --bg: #050811;
      --panel: #0d1425;
      --panel2: #121c33;
      --border: #1d2a44;
      --text: #e2e8f0;
      --muted: #94a3b8;
      --green: #14f195;
      --purple: #9945ff;
      --cyan: #38bdf8;
      --amber: #f59e0b;
      --red: #f87171;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      font-family: Inter, ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, sans-serif;
      background: radial-gradient(circle at 20% -10%, #17133a 0%, var(--bg) 52%);
      color: var(--text);
      line-height: 1.5;
    }
    a { color: var(--cyan); text-decoration: none; }
    a:hover { text-decoration: underline; }
    .wrap { max-width: 1280px; margin: 0 auto; padding: 18px 16px 56px; }
    .head {
      display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 12px;
      border-bottom: 1px solid var(--border); padding-bottom: 14px; margin-bottom: 16px;
    }
    .brand { display: flex; align-items: center; gap: 12px; }
    .badge-logo {
      width: 44px; height: 44px; border-radius: 12px;
      background: linear-gradient(135deg, #14f195 0%, #9945ff 100%);
      display: grid; place-items: center; font-weight: 900; color: #050811; font-size: 16px;
    }
    h1 { margin: 0; font-size: 21px; letter-spacing: -0.02em; }
    .sub { color: var(--muted); font-size: 13px; }
    .pills { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
    .pill {
      font-size: 12px; font-weight: 700; padding: 5px 10px; border-radius: 999px;
      background: rgba(255,255,255,0.04); border: 1px solid var(--border);
    }
    .pill.sol { border-color: rgba(20,241,149,0.45); color: #5ef8ba; background: rgba(20,241,149,0.08); }
    .pill.pur { border-color: rgba(153,69,255,0.45); color: #d8b4fe; background: rgba(153,69,255,0.1); }
    .jup-bar {
      display: grid; grid-template-columns: repeat(auto-fit, minmax(190px, 1fr)); gap: 10px; margin-bottom: 16px;
    }
    .jcard {
      background: var(--panel); border: 1px solid var(--border); border-radius: 12px; padding: 12px 14px;
    }
    .jcard .k { font-size: 11px; text-transform: uppercase; color: var(--muted); font-weight: 700; letter-spacing: 0.04em; }
    .jcard .v { font-size: 20px; font-weight: 800; margin-top: 4px; }
    .tabs { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 14px; }
    .tab {
      background: var(--panel); color: var(--muted); border: 1px solid var(--border);
      padding: 9px 13px; border-radius: 10px; font-weight: 700; font-size: 13px; cursor: pointer;
    }
    .tab.active {
      background: linear-gradient(135deg, rgba(20,241,149,0.16), rgba(153,69,255,0.22));
      color: #fff; border-color: rgba(20,241,149,0.55);
    }
    .card { background: var(--panel); border: 1px solid var(--border); border-radius: 14px; padding: 18px; margin-bottom: 14px; }
    .grid2 { display: grid; grid-template-columns: repeat(auto-fit, minmax(340px, 1fr)); gap: 14px; }
    .grid3 { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 12px; }
    .form-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(145px, 1fr)); gap: 10px; margin-bottom: 12px; }
    label { display: block; font-size: 11px; text-transform: uppercase; color: var(--muted); font-weight: 700; margin-bottom: 4px; }
    input, select {
      width: 100%; background: #070d1d; color: var(--text); border: 1px solid #263554;
      border-radius: 8px; padding: 8px 10px; font-size: 13px;
    }
    button.btn {
      background: linear-gradient(135deg, #14f195, #38bdf8); color: #041016; font-weight: 800;
      border: 0; border-radius: 9px; padding: 9px 15px; font-size: 13px; cursor: pointer;
    }
    button.btn.sec { background: #182544; color: var(--text); border: 1px solid #2c3f6b; }
    button.btn.pur { background: linear-gradient(135deg, #9945ff, #38bdf8); color: #fff; }
    table { width: 100%; border-collapse: collapse; font-size: 13px; }
    th, td { text-align: left; padding: 9px 8px; border-bottom: 1px solid var(--border); vertical-align: top; }
    th { font-size: 11px; text-transform: uppercase; color: var(--muted); }
    .tag { display: inline-block; padding: 2px 7px; border-radius: 6px; font-size: 11px; font-weight: 800; }
    .Poly { background: rgba(56,189,248,0.16); color: #38bdf8; border: 1px solid rgba(56,189,248,0.4); }
    .Kalshi { background: rgba(20,241,149,0.14); color: #4ade80; border: 1px solid rgba(20,241,149,0.4); }
    .Delphi { background: rgba(153,69,255,0.18); color: #d8b4fe; border: 1px solid rgba(153,69,255,0.45); }
    .OK { background: rgba(20,241,149,0.15); color: #4ade80; border: 1px solid rgba(20,241,149,0.4); }
    .WARN { background: rgba(245,158,11,0.16); color: #fbbf24; border: 1px solid rgba(245,158,11,0.4); }
    .DANGER { background: rgba(248,113,113,0.16); color: #f87171; border: 1px solid rgba(248,113,113,0.4); }
    .mono { font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; font-size: 12px; }
    .hidden { display: none; }
    pre { background: #040710; border: 1px solid var(--border); border-radius: 10px; padding: 12px; overflow-x: auto; font-size: 12px; max-height: 360px; color: #cbd5e1; }
    .chart-box { background: #070d1c; border: 1px solid var(--border); border-radius: 12px; padding: 12px; margin-top: 10px; }
    .chip { background: #14213e; border: 1px solid #2b3f6b; color: #cbd5e1; padding: 4px 8px; border-radius: 6px; font-size: 11px; cursor: pointer; }
    .chip:hover { border-color: var(--green); color: #fff; }
    .up { color: var(--green); }
    .down { color: var(--red); }
    .foot { margin-top: 28px; padding-top: 14px; border-top: 1px solid var(--border); display: flex; justify-content: space-between; flex-wrap: wrap; gap: 10px; font-size: 12px; color: var(--muted); }
  </style>
</head>
<body>
  <div class="wrap">
    <div class="head">
      <div class="brand">
        <div class="badge-logo">P×P</div>
        <div>
          <h1>PerpPredict Edge <span class="tag OK">v2.0</span></h1>
          <div class="sub">Solana Perpetuals × Prediction Markets Hedge Engine, Dynamic Paradigm pm-AMM &amp; Stress Backtester</div>
        </div>
      </div>
      <div class="pills">
        <span class="pill sol">Jupiter Perps Mainnet RPC</span>
        <span class="pill pur">Paradigm Dynamic pm-AMM</span>
        <button id="btn-wallet" class="btn pur">Connect Phantom / Solflare</button>
      </div>
    </div>

    <div id="jup-bar" class="jup-bar">
      <div class="jcard"><div class="k">Loading Solana Mainnet RPC...</div><div class="v">—</div></div>
    </div>

    <div class="tabs">
      <button class="tab active" data-tab="hedge">1. Perp × Prediction Hedge &amp; Execution</button>
      <button class="tab" data-tab="pmamm">2. Dynamic pm-AMM &amp; LVR Engine</button>
      <button class="tab" data-tab="backtest">3. 30-Catalyst Backtester</button>
      <button class="tab" data-tab="perps">4. Multi-Venue Perp Carry</button>
      <button class="tab" data-tab="preds">5. Live Prediction Markets (3 Venues)</button>
      <button class="tab" data-tab="mcp">6. Solana Blink &amp; 5-Tool MCP</button>
    </div>

    <!-- TAB 1: EVENT HEDGE + LIVE WALLET EXECUTION + TRADE BLOTTER -->
    <section id="panel-hedge" class="card">
      <div class="sub" style="margin-bottom:12px">
        Protect a leveraged Solana perpetual position against an upcoming macro or crypto binary catalyst by computing exact <b>YES/NO binary hedge sizing</b>, pricing execution impact through <b>Dynamic pm-AMM</b>, and committing the hedge intent directly via <b>Phantom/Solflare</b> or <b>Solana Blinks v2.1.3</b>.
      </div>
      <div class="form-grid">
        <div><label>Perp Asset</label><select id="h-sym"><option value="SOL">SOL-PERP</option><option value="BTC">BTC-PERP</option><option value="ETH">ETH-PERP</option><option value="JUP">JUP-PERP</option></select></div>
        <div><label>Side</label><select id="h-side"><option value="LONG">LONG</option><option value="SHORT">SHORT</option></select></div>
        <div><label>Collateral (USD)</label><input id="h-coll" type="number" value="1000" min="50" step="100" /></div>
        <div><label>Leverage (x)</label><input id="h-lev" type="number" value="6" min="1" max="50" /></div>
        <div><label>Catalyst YES Prob (0-1)</label><input id="h-prob" type="number" value="0.42" min="0.05" max="0.95" step="0.01" /></div>
        <div><label>Adverse Outcome</label><select id="h-adv"><option value="NO">NO hurts my perp</option><option value="YES">YES hurts my perp</option></select></div>
        <div><label>Expected Shock (%)</label><input id="h-shock" type="number" value="18" min="3" max="60" /></div>
        <div><label>Hedge Coverage (%)</label><input id="h-cov" type="number" value="80" min="10" max="100" /></div>
      </div>
      <div style="display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin-bottom:14px">
        <input id="h-label" style="flex:1;min-width:250px" value="Dec 2026 Macro Catalyst (Polymarket / Kalshi / Delphi)" />
        <button id="btn-hedge" class="btn">Compute Optimal Hedge</button>
        <button id="btn-exec-blotter" class="btn pur">Stage in Execution Blotter</button>
        <button id="btn-wallet-sign" class="btn sec">Sign &amp; Send Devnet Blink (Wallet)</button>
        <button id="btn-sim-blink" class="btn sec">Simulate Blink TX (No Wallet)</button>
      </div>
      <div id="hedge-results" class="grid2"></div>
      <div id="hedge-chart" class="chart-box"></div>
      <div id="blink-sim-out" style="margin-top:12px"></div>
      <div class="jcard" style="margin-top:14px">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
          <div class="k">Active Hedged Position Blotter (Local Persistent Ledger)</div>
          <button id="btn-clear-blotter" class="chip">Clear Blotter</button>
        </div>
        <div style="overflow-x:auto">
          <table>
            <thead><tr><th>Time</th><th>Perp Leg</th><th>Liq Buffer</th><th>Prediction Hedge Leg</th><th>pm-AMM Avg Px</th><th>Shock Protection</th><th>Status</th></tr></thead>
            <tbody id="blotter-body"><tr><td colspan="7" class="sub">No staged hedged trades yet — click "Stage in Execution Blotter" above.</td></tr></tbody>
          </table>
        </div>
      </div>
    </section>

    <!-- TAB 2: DYNAMIC PARADIGM pm-AMM -->
    <section id="panel-pmamm" class="card hidden">
      <div class="sub" style="margin-bottom:12px">
        Exact <b>Paradigm Dynamic pm-AMM</b> invariant <code>(y - x)·Φ((y - x)/L) + L·φ((y - x)/L) - y = 0</code> with square-root time-decay liquidity <code>L(t) = L₀·√(T - t)</code> for uniform Loss-Versus-Rebalancing (LVR) across outcome probabilities — benchmarked head-to-head against <b>CPMM (x·y=k)</b> and <b>LMSR</b>.
      </div>
      <div class="form-grid">
        <div><label>Initial YES Prob (p₀)</label><input id="pm-p" type="number" value="0.42" min="0.05" max="0.95" step="0.01" /></div>
        <div><label>Buy Outcome</label><select id="pm-side"><option value="NO">Buy NO Shares</option><option value="YES">Buy YES Shares</option></select></div>
        <div><label>Order Size (USD)</label><input id="pm-usd" type="number" value="2500" min="50" step="250" /></div>
        <div><label>Pool Liquidity (L₀)</label><input id="pm-l0" type="number" value="25000" min="1000" step="2500" /></div>
        <div><label>Hours to Expiry</label><input id="pm-hrs" type="number" value="72" min="2" max="168" /></div>
        <div><label>Swap Fee (bps)</label><input id="pm-fee" type="number" value="30" min="0" max="200" /></div>
      </div>
      <button id="btn-pmamm" class="btn">Simulate Dynamic pm-AMM Execution</button>
      <div id="pmamm-cards" class="grid3" style="margin-top:14px"></div>
      <div id="pmamm-lp-box" class="jcard" style="margin-top:12px"></div>
      <div id="pmamm-chart" class="chart-box"></div>
    </section>

    <!-- TAB 3: 30-CATALYST STRESS BACKTESTER -->
    <section id="panel-backtest" class="card hidden">
      <div class="sub" style="margin-bottom:12px">
        Deterministic <b>30-Catalyst Event-Hedge Backtester</b> replaying historical crypto volatility shocks (CPI, FOMC, NFP, unlocks) to quantify <b>Liquidation Elimination</b>, <b>Max Drawdown Reduction</b>, and <b>Sharpe Lift</b>.
      </div>
      <div style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:12px">
        <button id="btn-bt" class="btn">Run 30-Catalyst Backtest (Using Tab 1 Params)</button>
      </div>
      <div id="bt-cards" class="grid3"></div>
      <div id="bt-chart" class="chart-box"></div>
    </section>

    <!-- TAB 4: PERP FUNDING CARRY -->
    <section id="panel-perps" class="card hidden">
      <div class="sub" style="margin-bottom:10px">Live perpetual mark vs oracle basis and annualized funding spreads across <b>Hyperliquid</b>, <b>OKX</b>, and <b>Kraken Futures</b>.</div>
      <div style="overflow-x:auto">
        <table>
          <thead><tr><th>Asset</th><th>Mark / Oracle</th><th>Basis</th><th>24h Vol &amp; OI</th><th>Annualized Funding Across Venues</th><th>Spread APR</th><th>Carry Signal</th></tr></thead>
          <tbody id="perps-body"><tr><td colspan="7" class="sub">Loading live perp venues...</td></tr></tbody>
        </table>
      </div>
    </section>

    <!-- TAB 5: PREDICTION MARKETS -->
    <section id="panel-preds" class="card hidden">
      <div class="sub" style="margin-bottom:10px">Live binary markets across <b>Polymarket</b>, <b>Kalshi</b>, and <b>Delphi</b>. Click <b>Hedge Perp With This</b> to load its live implied probability into both the Event-Hedge Engine and pm-AMM Simulator.</div>
      <div style="overflow-x:auto">
        <table>
          <thead><tr><th>Venue</th><th>Market Question</th><th>YES / NO</th><th>24h Vol / Liq</th><th>Action</th></tr></thead>
          <tbody id="preds-body"><tr><td colspan="5" class="sub">Loading live prediction markets...</td></tr></tbody>
        </table>
      </div>
    </section>

    <!-- TAB 6: BLINKS & MCP -->
    <section id="panel-mcp" class="card hidden">
      <div class="sub" style="margin-bottom:10px">
        MCP Endpoint: <code class="mono">${safeOrigin}/mcp</code> · Server Card: <a href="/.well-known/mcp/server-card.json" target="_blank">/.well-known/mcp/server-card.json</a> · Solana Actions Manifest: <a href="/actions.json" target="_blank">/actions.json</a>
      </div>
      <div style="display:flex;flex-wrap:wrap;gap:10px;margin-bottom:10px">
        <select id="mcp-sel" style="max-width:440px">
          <option value="list">tools/list — Discover 5 Perp × Prediction &amp; pm-AMM MCP Tools</option>
          <option value="jup">tools/call — get_jupiter_perps_onchain_tvl (Live Solana RPC)</option>
          <option value="hedge">tools/call — compute_perp_event_hedge (SOL 6x LONG)</option>
          <option value="pmamm">tools/call — simulate_pm_amm_trade (Dynamic Gaussian pm-AMM)</option>
        </select>
        <button id="btn-mcp" class="btn">Execute Live MCP Call</button>
      </div>
      <pre id="mcp-out">Click "Execute Live MCP Call" to test JSON-RPC 2.0 response...</pre>
    </section>

    <div class="foot">
      <div>Built by <strong>TrustLens Labs</strong> · Solana Foundation Perps &amp; Prediction Markets Hackathon (2026)</div>
      <div>Live Data Attribution: Solana Mainnet RPC (Jupiter Perps) · Hyperliquid · OKX · Kraken · Polymarket · Kalshi · Delphi · <a href="https://www.coingecko.com" target="_blank" rel="noreferrer">CoinGecko</a></div>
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
    if (b.dataset.tab === "pmamm") runPmAmm();
    if (b.dataset.tab === "backtest") runBacktest();
  });
});

function getWalletProvider() {
  if (window.phantom?.solana?.isPhantom) return window.phantom.solana;
  if (window.solflare?.isSolflare) return window.solflare;
  if (window.solana) return window.solana;
  return null;
}

async function connectSolanaWallet() {
  const provider = getWalletProvider();
  if (!provider) {
    alert("No Solana wallet (Phantom / Solflare) detected. You can still use 'Simulate Blink TX (No Wallet)' to test live Devnet execution!");
    return null;
  }
  const resp = await provider.connect();
  WALLET_PUBKEY = resp.publicKey.toString();
  $("btn-wallet").textContent = "Wallet: " + WALLET_PUBKEY.slice(0, 4) + "..." + WALLET_PUBKEY.slice(-4);
  return { provider, pubkey: WALLET_PUBKEY };
}

$("btn-wallet").addEventListener("click", () => {
  connectSolanaWallet().catch((e) => alert("Wallet connection cancelled: " + String(e.message || e)));
});

function loadBlotter() {
  try { return JSON.parse(localStorage.getItem("perppredict_blotter_v2") || "[]"); } catch { return []; }
}
function saveBlotter(rows) {
  localStorage.setItem("perppredict_blotter_v2", JSON.stringify(rows.slice(0, 15)));
  renderBlotter();
}
function renderBlotter() {
  const rows = loadBlotter();
  if (!rows.length) {
    $("blotter-body").innerHTML = '<tr><td colspan="7" class="sub">No staged hedged trades yet — click "Stage in Execution Blotter" above.</td></tr>';
    return;
  }
  $("blotter-body").innerHTML = rows.map((r) =>
    "<tr>" +
      "<td class='mono'>" + esc(r.time) + "</td>" +
      "<td><b>" + esc(r.perp) + "</b></td>" +
      "<td>" + esc(r.liq) + "</td>" +
      "<td><span class='up'>" + esc(r.hedge) + "</span></td>" +
      "<td class='mono'>" + esc(r.pmPx) + "</td>" +
      "<td><b>-" + esc(r.cut) + "% loss</b></td>" +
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
      symbol: $("h-sym").value,
      side: $("h-side").value,
      collateralUsd: $("h-coll").value,
      leverage: $("h-lev").value,
      eventYesProb: $("h-prob").value,
    });
    $("blink-sim-out").innerHTML = "<pre>Requesting unsigned Solana Actions v2.1.3 Blink TX for " + esc(conn.pubkey) + "...</pre>";
    const res = await fetch("/api/actions/hedge?" + q.toString(), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ account: conn.pubkey }),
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
        $("blink-sim-out").innerHTML = "<pre>Wallet sign prompt returned: " + esc(String(signErr?.message || signErr)) + "\\nUnsigned TX ready (" + raw.length + " bytes, base64 prefix: " + esc(j.transaction.slice(0, 48)) + "...)</pre>";
        return;
      }
    }
    $("blink-sim-out").innerHTML = "<pre>Built base64 Solana Memo TX (" + raw.length + " bytes). Preview via dial.to:\\n" + esc(JSON.stringify({ signer: conn.pubkey, txBytes: raw.length, message: j.message }, null, 2)) + "</pre>";
  } catch (e) {
    $("blink-sim-out").innerHTML = "<pre>Wallet sign flow: " + esc(String(e.message || e)) + "</pre>";
  }
});

async function loadSnapshot() {
  const r = await fetch("/api/snapshot");
  SNAP = await r.json();

  const j = SNAP.jupiterPerps;
  if (j && !j.degraded && j.trackedVaultTvlUsd > 0) {
    $("jup-bar").innerHTML =
      '<div class="jcard"><div class="k">Jupiter Perps Tracked Vaults (Slot #' + esc(j.slot) + ')</div><div class="v up">' + fmtUsd(j.trackedVaultTvlUsd) + '</div><div class="sub">Program: <span class="mono">PERPHjGB...qQJu</span></div></div>' +
      '<div class="jcard"><div class="k">JLP Live On-Chain Supply</div><div class="v">' + Number(j.jlpSupply).toLocaleString() + ' JLP</div><div class="sub">Verified via Solana Mainnet RPC</div></div>' +
      j.vaults.map((v) => '<div class="jcard"><div class="k">Jupiter ' + esc(v.asset) + ' Custody Vault</div><div class="v">' + fmtUsd(v.valueUsd) + '</div><div class="sub">' + Number(v.amount).toLocaleString() + ' ' + esc(v.asset) + '</div></div>').join("");
  } else if (j) {
    $("jup-bar").innerHTML =
      '<div class="jcard"><div class="k">Jupiter Perps Program</div><div class="v up">PERPHjGB...qQJu</div><div class="sub">Live Solana Mainnet integration</div></div>' +
      '<div class="jcard"><div class="k">Live Perp Markets</div><div class="v">' + (SNAP.perps?.count || 0) + ' Assets</div><div class="sub">Hyperliquid · OKX · Kraken</div></div>' +
      '<div class="jcard"><div class="k">Live Prediction Markets</div><div class="v">' + (SNAP.predictions?.count || 0) + ' Active</div><div class="sub">Polymarket · Kalshi · Delphi</div></div>';
  }

  $("perps-body").innerHTML = (SNAP.perps?.markets || []).map((m) =>
    "<tr>" +
      "<td><b>" + esc(m.symbol) + "-PERP</b><br/><span class='sub'>Max " + m.maxLeverage + "x</span></td>" +
      "<td><b>" + fmtUsd(m.markPriceUsd) + "</b><br/><span class='sub'>Oracle: " + fmtUsd(m.oraclePriceUsd) + "</span></td>" +
      "<td>" + (m.basisBps >= 0 ? "+" : "") + m.basisBps + " bps</td>" +
      "<td>Vol: " + fmtUsd(m.volume24hUsd) + "<br/><span class='sub'>OI: " + fmtUsd(m.openInterestUsd) + "</span></td>" +
      "<td>" + m.venues.map((v) => "<span class='mono'>" + esc(v.venue) + ": <b>" + v.aprPct + "%</b></span>").join("<br/>") + "</td>" +
      "<td><b class='" + (m.fundingSpreadAprPct >= 2 ? "up" : "") + "'>" + m.fundingSpreadAprPct + "%</b></td>" +
      "<td class='sub'>" + esc(m.carryStrategy) + "</td>" +
    "</tr>"
  ).join("");

  $("preds-body").innerHTML = (SNAP.predictions?.markets || []).map((p) => {
    const cls = p.venue === "Polymarket" ? "Poly" : p.venue === "Kalshi" ? "Kalshi" : "Delphi";
    return "<tr>" +
      "<td><span class='tag " + cls + "'>" + esc(p.venue) + "</span></td>" +
      "<td><a href='" + esc(p.url) + "' target='_blank' rel='noopener'>" + esc(p.question) + "</a></td>" +
      "<td><b class='up'>YES " + Math.round(p.yesPrice * 100) + "¢</b> / <span class='down'>NO " + Math.round(p.noPrice * 100) + "¢</span></td>" +
      "<td>Vol: " + fmtUsd(p.volume24hUsd) + "<br/><span class='sub'>Liq: " + fmtUsd(p.liquidityUsd) + "</span></td>" +
      "<td><button class='chip' onclick='loadCatalyst(" + JSON.stringify(p.question.slice(0, 72)) + "," + p.yesPrice + ")'>Hedge Perp With This</button></td>" +
    "</tr>";
  }).join("");

  renderBlotter();
  runHedge();
}

window.loadCatalyst = function(q, yesProb) {
  $("h-label").value = q;
  $("h-prob").value = Number(yesProb).toFixed(2);
  $("pm-p").value = Number(yesProb).toFixed(2);
  document.querySelector('.tab[data-tab="hedge"]').click();
  runHedge();
};

function renderDualSvg(title, legA, legB, pts, keyA, keyB, xFmt) {
  const W = 760, H = 220, P = 42;
  const vals = pts.flatMap((c) => [c[keyA], c[keyB], 0]);
  const minY = Math.min(...vals), maxY = Math.max(...vals);
  const spanY = Math.max(10, maxY - minY);
  const xOf = (i) => P + (i / Math.max(1, pts.length - 1)) * (W - 2 * P);
  const yOf = (v) => H - P - ((v - minY) / spanY) * (H - 2 * P);
  const zeroY = yOf(0);
  const lineA = pts.map((c, i) => xOf(i).toFixed(1) + "," + yOf(c[keyA]).toFixed(1)).join(" ");
  const lineB = pts.map((c, i) => xOf(i).toFixed(1) + "," + yOf(c[keyB]).toFixed(1)).join(" ");
  const step = Math.max(1, Math.floor(pts.length / 8));
  const labels = pts.map((c, i) => (i % step === 0 || i === pts.length - 1) ? '<text x="' + xOf(i).toFixed(1) + '" y="' + (H - 12) + '" text-anchor="middle" fill="#94a3b8" font-size="11">' + esc(xFmt(c)) + '</text>' : '').join("");
  return '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;flex-wrap:wrap;gap:6px"><b style="font-size:13px">' + esc(title) + '</b><span class="sub"><span style="color:#14f195">━━ ' + esc(legA) + '</span> &nbsp; <span style="color:#f87171">╌╌ ' + esc(legB) + '</span></span></div>' +
    '<svg viewBox="0 0 ' + W + ' ' + H + '" style="width:100%;height:auto;display:block">' +
    '<line x1="' + P + '" y1="' + zeroY.toFixed(1) + '" x2="' + (W - P) + '" y2="' + zeroY.toFixed(1) + '" stroke="#334155" stroke-dasharray="4 4"/>' +
    '<polyline fill="none" stroke="#f87171" stroke-width="2.5" stroke-dasharray="6 4" points="' + lineB + '"/>' +
    '<polyline fill="none" stroke="#14f195" stroke-width="3" points="' + lineA + '"/>' +
    labels + '</svg>';
}

async function runHedge() {
  const q = new URLSearchParams({
    symbol: $("h-sym").value,
    side: $("h-side").value,
    collateralUsd: $("h-coll").value,
    leverage: $("h-lev").value,
    eventYesProb: $("h-prob").value,
    adverseOutcome: $("h-adv").value,
    expectedAdverseMovePct: $("h-shock").value,
    hedgeCoveragePct: $("h-cov").value,
    catalystLabel: $("h-label").value,
  });
  const d = await (await fetch("/api/hedge?" + q.toString())).json();
  LAST_HEDGE = d;
  const p = d.perp, c = d.catalyst, h = d.hedgePlan, pm = d.pmAmmExecution;
  const badgeCls = h.recommendation === "DEPLOY_EVENT_HEDGE" ? "OK" : h.recommendation === "REDUCE_LEVERAGE_INSTEAD" ? "WARN" : "DANGER";
  $("hedge-results").innerHTML =
    '<div class="jcard">' +
      '<div class="k">Solana Perp Position &amp; Liquidation Risk</div>' +
      '<div class="v">' + esc(p.side) + ' ' + esc(p.symbol) + ' · ' + fmtUsd(p.notionalUsd) + ' (' + p.leverage + 'x)</div>' +
      '<div class="sub">Entry: <b>' + fmtUsd(p.entryPriceUsd) + '</b> · Liq Price: <b class="down">' + fmtUsd(p.liquidationPriceUsd) + '</b> (Buffer: <b>' + p.liqBufferPct + '%</b>)</div>' +
      '<div class="sub">3d Funding Carry: <b>' + fmtUsd(p.fundingCostUsd) + '</b> (' + p.fundingAprPct + '% APR)</div>' +
      '<div class="sub" style="margin-top:6px">If -' + c.expectedAdverseMovePct + '% Shock Hits: <b class="down">-' + fmtUsd(c.unhedgedShockLossUsd) + '</b> ' + (c.isLiquidatedOnShock ? '<span class="tag DANGER">LIQUIDATED!</span>' : '') + '</div>' +
    '</div>' +
    '<div class="jcard">' +
      '<div class="k">Optimal Binary Hedge Plan + Dynamic pm-AMM Fill</div>' +
      '<div class="v">Buy <span class="up">' + h.hedgeShares + ' ' + esc(h.buyOutcome) + '</span> @ ' + Math.round(h.sharePriceUsd * 100) + '¢</div>' +
      '<div class="sub">Hedge Cost: <b>' + fmtUsd(h.hedgeCostUsd) + '</b> · pm-AMM Avg Fill: <b>' + (pm ? (pm.avgExecutionPrice * 100).toFixed(2) + '¢ (' + pm.slippageBps + ' bps)' : '—') + '</b></div>' +
      '<div class="sub">Net Shock Loss Cut by <b class="up">' + h.lossReductionPct + '%</b> → Hedged Shock PnL: <b>' + fmtUsd(h.hedgedShockNetPnlUsd) + '</b></div>' +
      '<div style="margin-top:8px"><span class="tag ' + badgeCls + '">' + esc(h.recommendation) + '</span> &nbsp; <a href="' + esc(d.solanaBlink?.dialToPreview) + '" target="_blank" rel="noopener">Open Hedge Blink →</a></div>' +
    '</div>';
  $("hedge-chart").innerHTML = renderDualSvg("Payoff Curve: Hedged vs Unhedged PnL Across ±30% Shock", "Hedged PnL", "Unhedged Perp PnL", d.payoffCurve || [], "hedgedPnlUsd", "unhedgedPnlUsd", (pt) => (pt.priceMovePct >= 0 ? "+" : "") + pt.priceMovePct + "%");
}

async function runPmAmm() {
  const q = new URLSearchParams({
    initialYesProb: $("pm-p").value,
    buySide: $("pm-side").value,
    orderUsd: $("pm-usd").value,
    liquidityL0: $("pm-l0").value,
    hoursToExpiry: $("pm-hrs").value,
    feeBps: $("pm-fee").value,
  });
  const d = await (await fetch("/api/pm-amm?" + q.toString())).json();
  $("pmamm-cards").innerHTML =
    '<div class="jcard"><div class="k">Dynamic pm-AMM Execution</div><div class="v up">' + (d.pmAmm.avgExecutionPrice * 100).toFixed(2) + '¢ (' + d.pmAmm.slippageBps + ' bps)</div><div class="sub">' + d.pmAmm.sharesReceived + ' shares · Effective L(t)=' + d.inputs.effectiveL + ' · Uniform LVR ' + d.pmAmm.uniformDailyLvrPct + '%/day</div></div>' +
    '<div class="jcard"><div class="k">CPMM (x·y=k) Benchmark</div><div class="v down">' + (d.benchmarks.cpmm.avgExecutionPrice * 100).toFixed(2) + '¢ (' + d.benchmarks.cpmm.slippageBps + ' bps)</div><div class="sub">' + d.benchmarks.cpmm.sharesReceived + ' shares · pm-AMM saves <b class="up">' + d.benchmarks.slippageSavedVsCpmmBps + ' bps</b></div></div>' +
    '<div class="jcard"><div class="k">LMSR Benchmark</div><div class="v">' + (d.benchmarks.lmsr.avgExecutionPrice * 100).toFixed(2) + '¢ (' + d.benchmarks.lmsr.slippageBps + ' bps)</div><div class="sub">' + d.benchmarks.lmsr.sharesReceived + ' shares · Post YES Prob: ' + (d.pmAmm.postTradeYesProb * 100).toFixed(2) + '%</div></div>';
  const reqVolDaily = d.pmAmm.poolValueUsd * (d.pmAmm.uniformDailyLvrPct / 100) / Math.max(0.0005, d.inputs.feeBps / 10000);
  $("pmamm-lp-box").innerHTML =
    '<div class="k">Dynamic pm-AMM LP Uniform-LVR Breakeven Analysis (Solana Anchor Reference: <code>programs/pm-amm-hedge/src/lib.rs</code>)</div>' +
    '<div class="sub" style="margin-top:6px">Pool Value V(p,t): <b>' + fmtUsd(d.pmAmm.poolValueUsd) + '</b> · Uniform Daily LVR Cost: <b class="down">' + d.pmAmm.uniformDailyLvrPct + '%/day</b> (' + fmtUsd(d.pmAmm.poolValueUsd * d.pmAmm.uniformDailyLvrPct / 100) + '/day) · At <b>' + d.inputs.feeBps + ' bps</b> fee tier, LP breaks even at <b class="up">' + fmtUsd(reqVolDaily) + '/day</b> turnover (only <b>' + (reqVolDaily / Math.max(1, d.pmAmm.poolValueUsd)).toFixed(1) + 'x</b> daily TVL turnover!).</div>';
  $("pmamm-chart").innerHTML = renderDualSvg("Slippage Comparison (bps) Across Trade Sizes ($250 – $15K)", "Dynamic pm-AMM (Lower = Better)", "Static CPMM", d.depthCurve || [], "pmAmmSlippageBps", "cpmmSlippageBps", (pt) => "$" + (pt.orderUsd >= 1000 ? (pt.orderUsd / 1000) + "K" : pt.orderUsd));
}

async function runBacktest() {
  const q = new URLSearchParams({
    symbol: $("h-sym").value,
    collateralUsd: $("h-coll").value,
    leverage: $("h-lev").value,
    eventYesProb: $("h-prob").value,
    hedgeCoveragePct: $("h-cov").value,
  });
  const d = await (await fetch("/api/backtest?" + q.toString())).json();
  $("bt-cards").innerHTML =
    '<div class="jcard"><div class="k">Event-Hedged Portfolio (30 Catalysts)</div><div class="v up">' + fmtUsd(d.hedged.endingEquityUsd) + '</div><div class="sub">Sharpe: <b>' + d.hedged.sharpe + '</b> · Max DD: <b class="up">' + d.hedged.maxDrawdownPct + '%</b> · Liquidations: <b class="up">' + d.hedged.liquidations + '</b></div></div>' +
    '<div class="jcard"><div class="k">Unhedged ' + d.leverage + 'x Perp Baseline</div><div class="v down">' + fmtUsd(d.unhedged.endingEquityUsd) + '</div><div class="sub">Sharpe: <b>' + d.unhedged.sharpe + '</b> · Max DD: <b class="down">' + d.unhedged.maxDrawdownPct + '%</b> · Liquidations: <b class="down">' + d.unhedged.liquidations + '</b></div></div>' +
    '<div class="jcard"><div class="k">Hedge Risk Reduction</div><div class="v up">-' + d.drawdownReductionPct + '% Max DD</div><div class="sub">Liq Buffer: ' + d.liqBufferPct + '% · ' + (d.unhedged.liquidations - d.hedged.liquidations) + ' liquidations prevented</div></div>';
  $("bt-chart").innerHTML = renderDualSvg("30-Catalyst Cumulative Equity Curve (Hedged vs Unhedged)", "Event-Hedged Equity ($)", "Unhedged Perp Equity ($)", d.equityCurve || [], "hedgedUsd", "unhedgedUsd", (pt) => "E" + pt.step);
}

async function simBlink() {
  const q = new URLSearchParams({
    symbol: $("h-sym").value,
    side: $("h-side").value,
    collateralUsd: $("h-coll").value,
    leverage: $("h-lev").value,
    eventYesProb: $("h-prob").value,
  });
  $("blink-sim-out").innerHTML = '<pre>Building SPL Memo v2 Solana Blink TX and running live Devnet simulateTransaction...</pre>';
  const d = await (await fetch("/api/actions/simulate?" + q.toString())).json();
  $("blink-sim-out").innerHTML = '<pre>' + esc(JSON.stringify(d, null, 2)) + '</pre>';
}

async function runMcp() {
  const sel = $("mcp-sel").value;
  let body;
  if (sel === "list") body = { jsonrpc: "2.0", id: 1, method: "tools/list", params: {} };
  else if (sel === "jup") body = { jsonrpc: "2.0", id: 2, method: "tools/call", params: { name: "get_jupiter_perps_onchain_tvl", arguments: {} } };
  else if (sel === "pmamm") body = { jsonrpc: "2.0", id: 4, method: "tools/call", params: { name: "simulate_pm_amm_trade", arguments: { initialYesProb: 0.42, buySide: "NO", orderUsd: 2500, liquidityL0: 25000, hoursToExpiry: 72 } } };
  else body = { jsonrpc: "2.0", id: 3, method: "tools/call", params: { name: "compute_perp_event_hedge", arguments: { symbol: "SOL", side: "LONG", collateralUsd: 1000, leverage: 6, eventYesProb: 0.42 } } };
  $("mcp-out").textContent = "POST /mcp " + JSON.stringify(body) + "\\n\\nLoading...";
  const d = await (await fetch("/mcp", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) })).json();
  $("mcp-out").textContent = JSON.stringify(d, null, 2);
}

$("btn-hedge").addEventListener("click", runHedge);
$("btn-pmamm").addEventListener("click", runPmAmm);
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
