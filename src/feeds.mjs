/**
 * Live Zero-Key Market Data Feeds for PerpPredict Edge:
 *  1) Jupiter Perps On-Chain Solana Mainnet Custody Vaults & JLP Supply (single getMultipleAccounts RPC call)
 *  2) Cross-Venue Perpetual Funding Rates, Mark Prices & Open Interest (Hyperliquid + OKX + Kraken)
 *  3) Triple Prediction Market Feeds (Polymarket Gamma + Kalshi + Delphi Competition)
 */

const UA = "PerpPredictEdge/1.0 (+https://github.com/duybao01/perppredict-solana)";
const SOLANA_MAINNET_FALLBACK = "https://api.mainnet-beta.solana.com";
const memCache = new Map();

export const JUPITER_PERPS_PROGRAM = "PERPHjGBqRHArX4DySjwM6UJHiR3sWAatqfdBS2qQJu";
export const JUPITER_ONCHAIN_ACCOUNTS = {
  jlpMint: "27G8MtK7VtTcCHkpASjSDdkWWYfoqT6ggEuKidVJidD4",
  solVault: "BUvduFTd2sWFagCunBPLupG8fBTJqweLw9DuhruNFSCm",
  ethVault: "Bgarxg65CEjN3kosjCW5Du3wEqvV3dpCGDR3a2HRQsYJ",
  usdcVault: "WzWUoCmtVv7eqAbU3BfKPU3fhLP6CXR8NCJH78UK9VS",
};

function getCached(key) {
  const hit = memCache.get(key);
  if (!hit) return null;
  if (Date.now() > hit.exp) {
    memCache.delete(key);
    return null;
  }
  return hit.val;
}

function setCached(key, val, ttlMs = 30_000) {
  if (memCache.size > 100) memCache.delete(memCache.keys().next().value);
  memCache.set(key, { val, exp: Date.now() + ttlMs });
}

async function fetchJson(url, opts = {}, ttlMs = 30_000) {
  const cacheKey = `${url}|${opts.body || ""}`;
  const hit = getCached(cacheKey);
  if (hit) return hit;

  const res = await fetch(url, {
    ...opts,
    headers: { Accept: "application/json", "User-Agent": UA, ...(opts.headers || {}) },
    signal: AbortSignal.timeout(8_500),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status} from ${url}`);
  const data = await res.json();
  setCached(cacheKey, data, ttlMs);
  return data;
}

let lastGoodJupiter = null;

async function solanaRpc(method, params, env = {}) {
  const urls = [
    env.SOLANA_MAINNET_RPC || "https://solana-rpc.publicnode.com",
    "https://solana-mainnet.rpc.extrnode.com",
    SOLANA_MAINNET_FALLBACK,
  ];
  let lastErr;
  for (const url of urls) {
    try {
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json", "User-Agent": UA },
        body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }),
        signal: AbortSignal.timeout(7_000),
      });
      if (!res.ok) throw new Error(`Solana RPC HTTP ${res.status}`);
      const d = await res.json();
      if (d.error) throw new Error(d.error.message || "RPC error");
      return d.result;
    } catch (err) {
      lastErr = err;
    }
  }
  throw lastErr || new Error("Solana RPC failed");
}

/**
 * 1) Live Perpetual Futures Mark Prices, Open Interest & Multi-Venue Funding Rates
 *    (Hyperliquid + OKX + Kraken Futures -> 100% live zero-key JSON APIs)
 */
export async function fetchPerpMarketsLive() {
  const targets = ["SOL", "BTC", "ETH", "JUP", "WIF", "BONK", "JTO", "PYTH"];

  const [hlRes, okxSol, okxBtc, okxEth, krakenRes] = await Promise.all([
    fetchJson(
      "https://api.hyperliquid.xyz/info",
      { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ type: "metaAndAssetCtxs" }) },
      25_000
    ).catch(() => null),
    fetchJson("https://www.okx.com/api/v5/public/funding-rate?instId=SOL-USDT-SWAP", {}, 30_000).catch(() => null),
    fetchJson("https://www.okx.com/api/v5/public/funding-rate?instId=BTC-USDT-SWAP", {}, 30_000).catch(() => null),
    fetchJson("https://www.okx.com/api/v5/public/funding-rate?instId=ETH-USDT-SWAP", {}, 30_000).catch(() => null),
    fetchJson("https://futures.kraken.com/derivatives/api/v3/tickers", {}, 30_000).catch(() => null),
  ]);

  // Index Hyperliquid (1h funding rate -> multiply by 24 * 365 for APR%)
  const hlMap = new Map();
  if (Array.isArray(hlRes) && hlRes.length >= 2) {
    const universe = hlRes[0]?.universe || [];
    const ctxs = hlRes[1] || [];
    for (let i = 0; i < universe.length; i++) {
      const sym = String(universe[i]?.name || "").toUpperCase();
      const c = ctxs[i] || {};
      const markPx = Number(c.markPx || c.midPx || 0);
      const oraclePx = Number(c.oraclePx || markPx);
      const funding1h = Number(c.funding || 0);
      const oiCoins = Number(c.openInterest || 0);
      hlMap.set(sym, {
        markPx,
        oraclePx,
        basisBps: oraclePx > 0 ? Number((((markPx - oraclePx) / oraclePx) * 10_000).toFixed(2)) : 0,
        funding1h,
        fundingAprPct: Number((funding1h * 24 * 365 * 100).toFixed(2)),
        openInterestUsd: Number((oiCoins * markPx).toFixed(0)),
        volume24hUsd: Number(Number(c.dayNtlVlm || 0).toFixed(0)),
        maxLeverage: Number(universe[i]?.maxLeverage || 20),
      });
    }
  }

  // Index OKX 8h funding rate -> multiply by 3 * 365 for APR%
  const okxMap = new Map();
  for (const [sym, obj] of [["SOL", okxSol], ["BTC", okxBtc], ["ETH", okxEth]]) {
    const row = obj?.data?.[0];
    if (row) {
      const rate8h = Number(row.fundingRate || 0);
      okxMap.set(sym, {
        funding8h: rate8h,
        fundingAprPct: Number((rate8h * 3 * 365 * 100).toFixed(2)),
      });
    }
  }

  // Index Kraken Futures perpetuals (PF_SOLUSD, PF_XBTUSD, PF_ETHUSD)
  const krakenMap = new Map();
  const krakenTickers = krakenRes?.tickers || [];
  const krakenSyms = { SOL: "PF_SOLUSD", BTC: "PF_XBTUSD", ETH: "PF_ETHUSD" };
  for (const [sym, kSym] of Object.entries(krakenSyms)) {
    const t = krakenTickers.find((x) => x.symbol === kSym);
    if (t) {
      const mark = Number(t.markPrice || t.last || 0);
      // Kraken PF_* linear perps report fundingRate in USD/contract/hour; divide by mark for exact relative hourly rate
      const hourlyRate =
        t.fundingRateRelative != null
          ? Number(t.fundingRateRelative)
          : mark > 0
            ? Number(t.fundingRate || 0) / mark
            : 0;
      krakenMap.set(sym, {
        markPx: mark,
        fundingAprPct: Number((hourlyRate * 24 * 365 * 100).toFixed(2)),
        openInterestUsd: Number((Number(t.openInterest || 0) * mark).toFixed(0)),
      });
    }
  }

  const markets = [];
  for (const sym of targets) {
    const hl = hlMap.get(sym);
    if (!hl || hl.markPx <= 0) continue;
    const okx = okxMap.get(sym) || null;
    const kraken = krakenMap.get(sym) || null;

    const venueRates = [
      { venue: "Hyperliquid", aprPct: hl.fundingAprPct },
      ...(okx ? [{ venue: "OKX Perps", aprPct: okx.fundingAprPct }] : []),
      ...(kraken ? [{ venue: "Kraken Perps", aprPct: kraken.fundingAprPct }] : []),
    ].sort((a, b) => a.aprPct - b.aprPct);

    const lowest = venueRates[0];
    const highest = venueRates[venueRates.length - 1];
    const spreadAprPct = Number((highest.aprPct - lowest.aprPct).toFixed(2));

    markets.push({
      symbol: sym,
      markPriceUsd: hl.markPx,
      oraclePriceUsd: hl.oraclePx,
      basisBps: hl.basisBps,
      maxLeverage: hl.maxLeverage,
      openInterestUsd: hl.openInterestUsd,
      volume24hUsd: hl.volume24hUsd,
      venues: venueRates,
      fundingSpreadAprPct: spreadAprPct,
      carryStrategy:
        venueRates.length >= 2 && spreadAprPct >= 1.5
          ? `Long ${sym} on ${lowest.venue} (${lowest.aprPct}% APR) / Short on ${highest.venue} (${highest.aprPct}% APR)`
          : `Monitor basis (${hl.basisBps} bps) · HL funding ${hl.fundingAprPct}% APR`,
    });
  }

  return {
    checkedAt: new Date().toISOString(),
    count: markets.length,
    markets,
  };
}

/**
 * 2) Live Jupiter Perps On-Chain Custody Vault Telemetry directly from Solana Mainnet RPC
 */
export async function fetchJupiterPerpsOnChain(perpMarkets = [], env = {}) {
  const solPx = perpMarkets.find((m) => m.symbol === "SOL")?.markPriceUsd || 0;
  const ethPx = perpMarkets.find((m) => m.symbol === "ETH")?.markPriceUsd || 0;

  const cached = getCached("jupiter-onchain-tvl");
  if (cached) return cached;

  const keys = [
    JUPITER_ONCHAIN_ACCOUNTS.jlpMint,
    JUPITER_ONCHAIN_ACCOUNTS.solVault,
    JUPITER_ONCHAIN_ACCOUNTS.ethVault,
    JUPITER_ONCHAIN_ACCOUNTS.usdcVault,
  ];
  let res;
  try {
    res = await solanaRpc("getMultipleAccounts", [keys, { encoding: "jsonParsed" }], env);
  } catch (err) {
    if (lastGoodJupiter) return { ...lastGoodJupiter, stale: true, rpcNote: err.message };
    // Fallback gracefully: read single lightweight getTokenAccountBalance calls or return degraded metadata without crashing /api/snapshot!
    return {
      checkedAt: new Date().toISOString(),
      programId: JUPITER_PERPS_PROGRAM,
      slot: null,
      jlpSupply: 0,
      trackedVaultTvlUsd: 0,
      degraded: true,
      rpcError: err.message,
      vaults: [
        { asset: "SOL", account: JUPITER_ONCHAIN_ACCOUNTS.solVault, amount: 0, priceUsd: solPx, valueUsd: 0 },
        { asset: "ETH", account: JUPITER_ONCHAIN_ACCOUNTS.ethVault, amount: 0, priceUsd: ethPx, valueUsd: 0 },
        { asset: "USDC", account: JUPITER_ONCHAIN_ACCOUNTS.usdcVault, amount: 0, priceUsd: 1, valueUsd: 0 },
      ],
    };
  }
  const vals = res?.value || [];

  const jlpSupplyRaw = Number(vals[0]?.data?.parsed?.info?.supply || 0);
  const jlpDecimals = Number(vals[0]?.data?.parsed?.info?.decimals || 6);
  const jlpSupply = Number((jlpSupplyRaw / 10 ** jlpDecimals).toFixed(2));

  const solAmt = Number(vals[1]?.data?.parsed?.info?.tokenAmount?.uiAmount || 0);
  const ethAmt = Number(vals[2]?.data?.parsed?.info?.tokenAmount?.uiAmount || 0);
  const usdcAmt = Number(vals[3]?.data?.parsed?.info?.tokenAmount?.uiAmount || 0);

  const solUsd = Number((solAmt * solPx).toFixed(0));
  const ethUsd = Number((ethAmt * ethPx).toFixed(0));
  const usdcUsd = Number(usdcAmt.toFixed(0));
  const trackedVaultTvlUsd = solUsd + ethUsd + usdcUsd;

  const out = {
    checkedAt: new Date().toISOString(),
    programId: JUPITER_PERPS_PROGRAM,
    slot: res?.context?.slot ?? null,
    jlpSupply,
    trackedVaultTvlUsd,
    vaults: [
      { asset: "SOL", account: JUPITER_ONCHAIN_ACCOUNTS.solVault, amount: Number(solAmt.toFixed(2)), priceUsd: solPx, valueUsd: solUsd },
      { asset: "ETH", account: JUPITER_ONCHAIN_ACCOUNTS.ethVault, amount: Number(ethAmt.toFixed(2)), priceUsd: ethPx, valueUsd: ethUsd },
      { asset: "USDC", account: JUPITER_ONCHAIN_ACCOUNTS.usdcVault, amount: Number(usdcAmt.toFixed(2)), priceUsd: 1, valueUsd: usdcUsd },
    ],
  };
  setCached("jupiter-onchain-tvl", out, 180_000);
  lastGoodJupiter = out;
  return out;
}

/**
 * 3) Triple Prediction Market Aggregator: Polymarket Gamma + Kalshi + Delphi
 */
export async function fetchPredictionMarketsLive(limitPerVenue = 12) {
  const [polyRaw, kalshiRaw, delphiRaw] = await Promise.all([
    fetchJson(
      `https://gamma-api.polymarket.com/markets?active=true&closed=false&limit=${limitPerVenue}&order=volume24hr&ascending=false`,
      {},
      30_000
    ).catch(() => []),
    fetchJson(
      `https://api.elections.kalshi.com/trade-api/v2/markets?status=open&limit=${Math.min(25, limitPerVenue * 2)}`,
      {},
      30_000
    ).catch(() => ({ markets: [] })),
    fetchJson("https://competition.delphi.fyi/markets.json", {}, 45_000).catch(() => []),
  ]);

  const normalized = [];

  // Polymarket
  for (const m of Array.isArray(polyRaw) ? polyRaw : []) {
    let prices = [];
    try {
      prices = typeof m.outcomePrices === "string" ? JSON.parse(m.outcomePrices) : (m.outcomePrices || []);
    } catch {
      prices = [];
    }
    const yesProb = Number(prices[0] || 0);
    const noProb = Number(prices[1] || (yesProb > 0 ? 1 - yesProb : 0));
    if (yesProb <= 0.01 || yesProb >= 0.99) continue;
    const vol24h = Number(m.volume24hr || 0);
    const liq = Number(m.liquidityNum || m.liquidity || 0);
    normalized.push({
      id: `poly-${m.id}`,
      venue: "Polymarket",
      question: String(m.question || "Unknown Market"),
      yesPrice: Number(yesProb.toFixed(4)),
      noPrice: Number(noProb.toFixed(4)),
      vigBps: Number(Math.max(0, (yesProb + noProb - 1) * 10_000).toFixed(0)),
      volume24hUsd: Number(vol24h.toFixed(0)),
      liquidityUsd: Number(liq.toFixed(0)),
      endDate: m.endDateIso || m.endDate || null,
      url: m.slug ? `https://polymarket.com/event/${m.slug}` : "https://polymarket.com",
    });
  }

  // Kalshi (filter out zero-liquidity sports combos if any; prioritize real priced markets)
  for (const m of kalshiRaw?.markets || []) {
    const yesBid = Number(m.yes_bid_dollars ?? (m.yes_bid ? m.yes_bid / 100 : 0));
    const yesAsk = Number(m.yes_ask_dollars ?? (m.yes_ask ? m.yes_ask / 100 : 0));
    const last = Number(m.last_price_dollars ?? (m.last_price ? m.last_price / 100 : 0));
    const yesPrice = yesAsk > 0 && yesBid > 0 ? (yesBid + yesAsk) / 2 : (last || yesAsk || yesBid);
    if (yesPrice <= 0.02 || yesPrice >= 0.98) continue;
    const noPrice = Math.max(0.01, Number((1 - yesPrice).toFixed(4)));
    const spreadBps = yesAsk > 0 && yesBid > 0 ? Math.round((yesAsk - yesBid) * 10_000) : 0;
    normalized.push({
      id: `kalshi-${m.ticker}`,
      venue: "Kalshi",
      question: String(m.title || m.subtitle || m.ticker),
      yesPrice: Number(yesPrice.toFixed(4)),
      noPrice,
      vigBps: spreadBps,
      volume24hUsd: Number(m.volume_24h || m.volume || 0),
      liquidityUsd: Number(m.liquidity_dollars || m.open_interest || 0),
      endDate: m.close_time || m.expiration_time || null,
      url: `https://kalshi.com/markets/${encodeURIComponent(String(m.series_ticker || m.ticker || "").toLowerCase())}`,
    });
  }

  // Delphi Live Macro/Tech Competition Markets
  const now = Date.now();
  const openDelphi = (Array.isArray(delphiRaw) ? delphiRaw : [])
    .filter((m) => m.evidenceOpen && Date.parse(m.closesAt || "") > now)
    .slice(0, limitPerVenue);
  for (const m of openDelphi) {
    const yesPct = Number(m.odds?.yes ?? m.yesPct ?? 50);
    const yesPrice = yesPct > 1 ? yesPct / 100 : yesPct;
    if (yesPrice <= 0.02 || yesPrice >= 0.98) continue;
    normalized.push({
      id: `delphi-${String(m.address || "").slice(0, 10)}`,
      venue: "Delphi",
      question: String(m.question || "Delphi Market"),
      yesPrice: Number(yesPrice.toFixed(4)),
      noPrice: Number((1 - yesPrice).toFixed(4)),
      vigBps: 0,
      volume24hUsd: 0,
      liquidityUsd: Number(((Number(m.potsRemaining?.settlement || 0) + Number(m.potsRemaining?.judgement || 0)) / 1e6).toFixed(0)),
      endDate: m.closesAt || null,
      url: m.delphiUrl || "https://delphi.fyi",
    });
  }

  normalized.sort((a, b) => (b.volume24hUsd + b.liquidityUsd) - (a.volume24hUsd + a.liquidityUsd));

  return {
    checkedAt: new Date().toISOString(),
    venues: ["Polymarket", "Kalshi", "Delphi"],
    count: normalized.length,
    markets: normalized.slice(0, 30),
  };
}
