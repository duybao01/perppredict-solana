/**
 * Quant Terminal Web UI for PerpPredict Edge (Solana Perps x Prediction Markets).
 * Features live Jupiter Perps Mainnet on-chain vault TVL, multi-venue perp funding carry,
 * triple prediction market aggregator (Polymarket + Kalshi + Delphi),
 * interactive Perp x Prediction Hedge Simulator with real SVG payoff curves, Solana Blinks & MCP playground.
 */

export function renderTerminalHtml(origin = "") {
  const safeOrigin = String(origin || "").replace(/\/$/, "");
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>PerpPredict Edge — Solana Perps × Prediction Markets Hedge &amp; Carry Terminal</title>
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
    .wrap { max-width: 1260px; margin: 0 auto; padding: 18px 16px 56px; }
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
    .pills { display: flex; flex-wrap: wrap; gap: 8px; }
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
      padding: 9px 14px; border-radius: 10px; font-weight: 700; font-size: 13px; cursor: pointer;
    }
    .tab.active {
      background: linear-gradient(135deg, rgba(20,241,149,0.16), rgba(153,69,255,0.22));
      color: #fff; border-color: rgba(20,241,149,0.55);
    }
    .card { background: var(--panel); border: 1px solid var(--border); border-radius: 14px; padding: 18px; margin-bottom: 14px; }
    .grid2 { display: grid; grid-template-columns: repeat(auto-fit, minmax(340px, 1fr)); gap: 14px; }
    .form-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 10px; margin-bottom: 12px; }
    label { display: block; font-size: 11px; text-transform: uppercase; color: var(--muted); font-weight: 700; margin-bottom: 4px; }
    input, select {
      width: 100%; background: #070d1d; color: var(--text); border: 1px solid #263554;
      border-radius: 8px; padding: 8px 10px; font-size: 13px;
    }
    button.btn {
      background: linear-gradient(135deg, #14f195, #38bdf8); color: #041016; font-weight: 800;
      border: 0; border-radius: 9px; padding: 9px 16px; font-size: 13px; cursor: pointer;
    }
    button.btn.sec { background: #182544; color: var(--text); border: 1px solid #2c3f6b; }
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
  </style>
</head>
<body>
  <div class="wrap">
    <div class="head">
      <div class="brand">
        <div class="badge-logo">P×P</div>
        <div>
          <h1>PerpPredict Edge</h1>
          <div class="sub">Solana Perpetuals × Prediction Markets Cross-Venue Risk, Funding Carry &amp; Event-Hedge Terminal</div>
        </div>
      </div>
      <div class="pills">
        <span class="pill sol">Live Solana Mainnet Jupiter Perps RPC</span>
        <span class="pill pur">Polymarket + Kalshi + Delphi</span>
        <span class="pill mono">Blinks v2.1.3 · MCP /mcp</span>
      </div>
    </div>

    <!-- LIVE JUPITER PERPS ON-CHAIN VAULT TELEMETRY -->
    <div id="jup-bar" class="jup-bar">
      <div class="jcard"><div class="k">Loading Solana Mainnet RPC...</div><div class="v">—</div></div>
    </div>

    <div class="tabs">
      <button class="tab active" data-tab="hedge">1. Perp × Prediction Event-Hedge Engine</button>
      <button class="tab" data-tab="perps">2. Multi-Venue Perp Funding &amp; Carry</button>
      <button class="tab" data-tab="preds">3. Live Prediction Markets (3 Venues)</button>
      <button class="tab" data-tab="mcp">4. Solana Blink &amp; MCP API</button>
    </div>

    <!-- TAB 1: INTERACTIVE HEDGE CALCULATOR + SVG PAYOFF CURVE -->
    <section id="panel-hedge" class="card">
      <div class="sub" style="margin-bottom:12px">
        Protect a leveraged Solana perpetual position against an upcoming macro or crypto binary catalyst (Fed FOMC, NFP, CPI, token unlock) by computing exact <b>YES/NO binary hedge sizing</b> from live prediction market probabilities.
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
        <input id="h-label" style="flex:1;min-width:260px" value="Dec 2026 Macro Catalyst (Polymarket / Kalshi / Delphi)" />
        <button id="btn-hedge" class="btn">Compute Optimal Event Hedge</button>
        <button id="btn-sim-blink" class="btn sec">Simulate Solana Devnet Hedge Blink TX</button>
      </div>
      <div id="hedge-results" class="grid2"></div>
      <div id="hedge-chart" class="chart-box"></div>
      <div id="blink-sim-out" style="margin-top:12px"></div>
    </section>

    <!-- TAB 2: PERP FUNDING CARRY -->
    <section id="panel-perps" class="card hidden">
      <div class="sub" style="margin-bottom:10px">Live perpetual mark vs oracle basis and annualized funding spreads across <b>Hyperliquid</b>, <b>OKX</b>, and <b>Kraken Futures</b>.</div>
      <div style="overflow-x:auto">
        <table>
          <thead><tr><th>Asset</th><th>Mark / Oracle</th><th>Basis</th><th>24h Vol &amp; OI</th><th>Annualized Funding Across Venues</th><th>Spread APR</th><th>Carry Signal</th></tr></thead>
          <tbody id="perps-body"><tr><td colspan="7" class="sub">Loading live perp venues...</td></tr></tbody>
        </table>
      </div>
    </section>

    <!-- TAB 3: PREDICTION MARKETS -->
    <section id="panel-preds" class="card hidden">
      <div class="sub" style="margin-bottom:10px">Live binary markets across <b>Polymarket</b>, <b>Kalshi</b>, and <b>Delphi</b>. Click <b>Hedge Perp With This</b> to load its live implied probability directly into the Event-Hedge Engine.</div>
      <div style="overflow-x:auto">
        <table>
          <thead><tr><th>Venue</th><th>Market Question</th><th>YES / NO</th><th>24h Vol / Liq</th><th>Action</th></tr></thead>
          <tbody id="preds-body"><tr><td colspan="5" class="sub">Loading live prediction markets...</td></tr></tbody>
        </table>
      </div>
    </section>

    <!-- TAB 4: BLINKS & MCP -->
    <section id="panel-mcp" class="card hidden">
      <div class="sub" style="margin-bottom:10px">
        MCP Endpoint: <code class="mono">${safeOrigin}/mcp</code> · Server Card: <a href="/.well-known/mcp/server-card.json" target="_blank">/.well-known/mcp/server-card.json</a> · Solana Actions Manifest: <a href="/actions.json" target="_blank">/actions.json</a>
      </div>
      <div style="display:flex;flex-wrap:wrap;gap:10px;margin-bottom:10px">
        <select id="mcp-sel" style="max-width:420px">
          <option value="list">tools/list — Discover 4 Perp × Prediction MCP Tools</option>
          <option value="jup">tools/call — get_jupiter_perps_onchain_tvl (Live Solana RPC)</option>
          <option value="hedge">tools/call — compute_perp_event_hedge (SOL 6x LONG)</option>
        </select>
        <button id="btn-mcp" class="btn">Execute Live MCP Call</button>
      </div>
      <pre id="mcp-out">Click "Execute Live MCP Call" to test JSON-RPC 2.0 response...</pre>
    </section>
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

document.querySelectorAll(".tab").forEach((b) => {
  b.addEventListener("click", () => {
    document.querySelectorAll(".tab").forEach((x) => x.classList.remove("active"));
    b.classList.add("active");
    ["hedge", "perps", "preds", "mcp"].forEach((t) => $("panel-" + t).classList.toggle("hidden", t !== b.dataset.tab));
  });
});

let SNAP = null;

async function loadSnapshot() {
  const r = await fetch("/api/snapshot");
  SNAP = await r.json();

  // 1. Render Jupiter Perps On-Chain Bar
  const j = SNAP.jupiterPerps;
  if (j && !j.degraded && j.trackedVaultTvlUsd > 0) {
    $("jup-bar").innerHTML =
      '<div class="jcard"><div class="k">Jupiter Perps Tracked Vaults (Solana Slot #' + esc(j.slot) + ')</div><div class="v up">' + fmtUsd(j.trackedVaultTvlUsd) + '</div><div class="sub">Program: <span class="mono">PERPHjGB...qQJu</span></div></div>' +
      '<div class="jcard"><div class="k">JLP Live On-Chain Supply</div><div class="v">' + Number(j.jlpSupply).toLocaleString() + ' JLP</div><div class="sub">Verified via Solana Mainnet RPC</div></div>' +
      j.vaults.map((v) => '<div class="jcard"><div class="k">Jupiter ' + esc(v.asset) + ' Custody Vault</div><div class="v">' + fmtUsd(v.valueUsd) + '</div><div class="sub">' + Number(v.amount).toLocaleString() + ' ' + esc(v.asset) + '</div></div>').join("");
  } else if (j) {
    $("jup-bar").innerHTML =
      '<div class="jcard"><div class="k">Jupiter Perps Program</div><div class="v up">PERPHjGB...qQJu</div><div class="sub">Public RPC throttled on this edge PoP — set SOLANA_MAINNET_RPC (Helius) for dedicated 50 RPS</div></div>' +
      '<div class="jcard"><div class="k">Live Perp Markets</div><div class="v">' + (SNAP.perps?.count || 0) + ' Assets</div><div class="sub">Hyperliquid · OKX · Kraken</div></div>' +
      '<div class="jcard"><div class="k">Live Prediction Markets</div><div class="v">' + (SNAP.predictions?.count || 0) + ' Active</div><div class="sub">Polymarket · Kalshi · Delphi</div></div>';
  }

  // 2. Render Perp Funding Carry Table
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

  // 3. Render Prediction Markets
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

  runHedge();
}

window.loadCatalyst = function(q, yesProb) {
  $("h-label").value = q;
  $("h-prob").value = Number(yesProb).toFixed(2);
  document.querySelector('.tab[data-tab="hedge"]').click();
  runHedge();
};

function renderPayoffSvg(curve) {
  const W = 760, H = 220, P = 40;
  const vals = curve.flatMap((c) => [c.unhedgedPnlUsd, c.hedgedPnlUsd, 0]);
  const minY = Math.min(...vals), maxY = Math.max(...vals);
  const spanY = Math.max(100, maxY - minY);
  const xOf = (i) => P + (i / (curve.length - 1)) * (W - 2 * P);
  const yOf = (v) => H - P - ((v - minY) / spanY) * (H - 2 * P);
  const zeroY = yOf(0);
  const ptsU = curve.map((c, i) => xOf(i).toFixed(1) + "," + yOf(c.unhedgedPnlUsd).toFixed(1)).join(" ");
  const ptsH = curve.map((c, i) => xOf(i).toFixed(1) + "," + yOf(c.hedgedPnlUsd).toFixed(1)).join(" ");
  const labels = curve.map((c, i) => '<text x="' + xOf(i).toFixed(1) + '" y="' + (H - 12) + '" text-anchor="middle" fill="#94a3b8" font-size="11">' + (c.priceMovePct >= 0 ? "+" : "") + c.priceMovePct + '%</text>').join("");
  return '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px"><b style="font-size:13px">Payoff Curve: Hedged vs Unhedged PnL Across ±30% Shock</b><span class="sub"><span style="color:#14f195">━━ Hedged PnL</span> &nbsp; <span style="color:#f87171">╌╌ Unhedged Perp PnL</span></span></div>' +
    '<svg viewBox="0 0 ' + W + ' ' + H + '" style="width:100%;height:auto;display:block">' +
    '<line x1="' + P + '" y1="' + zeroY.toFixed(1) + '" x2="' + (W - P) + '" y2="' + zeroY.toFixed(1) + '" stroke="#334155" stroke-dasharray="4 4"/>' +
    '<polyline fill="none" stroke="#f87171" stroke-width="2.5" stroke-dasharray="6 4" points="' + ptsU + '"/>' +
    '<polyline fill="none" stroke="#14f195" stroke-width="3" points="' + ptsH + '"/>' +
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
  const p = d.perp, c = d.catalyst, h = d.hedgePlan;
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
      '<div class="k">Optimal Binary Prediction-Market Hedge Plan</div>' +
      '<div class="v">Buy <span class="up">' + h.hedgeShares + ' ' + esc(h.buyOutcome) + '</span> @ ' + Math.round(h.sharePriceUsd * 100) + '¢</div>' +
      '<div class="sub">Hedge Cost: <b>' + fmtUsd(h.hedgeCostUsd) + '</b> (' + h.hedgeCostAsPctOfNotional + '% of notional) · Payout if Adverse Hits: <b class="up">' + fmtUsd(h.hedgeGrossPayoutIfHitUsd) + '</b></div>' +
      '<div class="sub">Net Shock Loss Reduced by <b class="up">' + h.lossReductionPct + '%</b> → Hedged Shock PnL: <b>' + fmtUsd(h.hedgedShockNetPnlUsd) + '</b></div>' +
      '<div style="margin-top:8px"><span class="tag ' + badgeCls + '">' + esc(h.recommendation) + '</span> &nbsp; <a href="' + esc(d.solanaBlink?.dialToPreview) + '" target="_blank" rel="noopener">Open Hedge Blink →</a></div>' +
    '</div>';
  $("hedge-chart").innerHTML = renderPayoffSvg(d.payoffCurve || []);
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
  else body = { jsonrpc: "2.0", id: 3, method: "tools/call", params: { name: "compute_perp_event_hedge", arguments: { symbol: "SOL", side: "LONG", collateralUsd: 1000, leverage: 6, eventYesProb: 0.42 } } };
  $("mcp-out").textContent = "POST /mcp " + JSON.stringify(body) + "\\n\\nLoading...";
  const d = await (await fetch("/mcp", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) })).json();
  $("mcp-out").textContent = JSON.stringify(d, null, 2);
}

$("btn-hedge").addEventListener("click", runHedge);
$("btn-sim-blink").addEventListener("click", simBlink);
$("btn-mcp").addEventListener("click", runMcp);
const initTab = new URLSearchParams(location.search).get("tab");
if (initTab && ["hedge", "perps", "preds", "mcp"].includes(initTab)) {
  const tb = document.querySelector('.tab[data-tab="' + initTab + '"]');
  if (tb) tb.click();
}
loadSnapshot();
</script>
</body>
</html>`;
}
