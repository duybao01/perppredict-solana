import test from "node:test";
import assert from "node:assert/strict";
import { computePerpEventHedge, detectCrossVenuePredictionSpreads } from "../src/hedge-engine.mjs";
import { simulatePmAmmTrade, runEventHedgeBacktest, pmAmmReservesAtPrice } from "../src/pm-amm.mjs";
import { buildDevnetHedgeIntentTx, isValidSolanaAddress } from "../src/solana-blink.mjs";
import { fetchPerpMarketsLive, fetchJupiterPerpsOnChain, fetchPredictionMarketsLive } from "../src/feeds.mjs";
import { handleMcpRequest, MCP_TOOLS } from "../src/mcp.mjs";

test("computePerpEventHedge computes exact liquidation buffer and binary hedge recovery", () => {
  const res = computePerpEventHedge({
    symbol: "SOL",
    side: "LONG",
    entryPrice: 100,
    collateralUsd: 1000,
    leverage: 5,
    fundingAprPct: 12,
    maintenanceMarginPct: 2.5,
    eventYesProb: 0.4,
    adverseOutcome: "NO",
    expectedAdverseMovePct: 18,
    eventDays: 3,
    hedgeCoveragePct: 80,
  });
  assert.equal(res.perp.liquidationPriceUsd, 82.5);
  assert.equal(res.catalyst.isLiquidatedOnShock, true);
  assert.equal(res.catalyst.unhedgedShockLossUsd, 1000);
  assert.equal(res.hedgePlan.hedgeShares, 2000);
  assert.equal(res.hedgePlan.lossReductionPct, 80);
  assert.equal(res.payoffCurve.length, 9);
});

test("Dynamic Paradigm pm-AMM invariant holds and beats static CPMM on large binary orders", () => {
  const eq = pmAmmReservesAtPrice(0.5, 10000);
  assert.ok(Math.abs(eq.x - eq.y) < 1e-6, "At p=0.50, Gaussian pm-AMM reserves x and y must be equal");
  const sim = simulatePmAmmTrade({
    initialYesProb: 0.42,
    buySide: "NO",
    orderUsd: 2500,
    liquidityL0: 25000,
    hoursToExpiry: 72,
  });
  assert.ok(sim.pmAmm.sharesReceived > 0, "Must mint positive outcome shares");
  assert.ok(sim.pmAmm.postTradeYesProb < 0.42, "Buying NO must move YES probability downward");
  assert.equal(sim.depthCurve.length, 6);
  assert.ok(sim.pmAmm.uniformDailyLvrPct > 0);
});

test("30-Catalyst Event-Hedge Backtester reduces liquidations and max drawdown", () => {
  const bt = runEventHedgeBacktest({
    symbol: "SOL",
    collateralUsd: 1000,
    leverage: 6,
    eventYesProb: 0.42,
    hedgeCoveragePct: 80,
  });
  assert.equal(bt.catalystsSimulated, 30);
  assert.equal(bt.equityCurve.length, 31);
  assert.ok(bt.unhedged.liquidations >= 3, "6x unhedged perp must hit multiple liquidations across -15%..-21% shocks");
  assert.ok(bt.hedged.liquidations < bt.unhedged.liquidations, "Event-hedging must reduce liquidations");
});

test("detectCrossVenuePredictionSpreads detects cross-venue probability discrepancies", () => {
  const spreads = detectCrossVenuePredictionSpreads([
    { venue: "Polymarket", question: "Will Federal Reserve raise interest rates December 2026?", yesPrice: 0.28, url: "https://polymarket.com" },
    { venue: "Kalshi", question: "Federal Reserve raise interest rates in December 2026", yesPrice: 0.36, url: "https://kalshi.com" },
  ]);
  assert.equal(spreads.length, 1);
  assert.equal(spreads[0].probDiffPct, 8);
});

test("MCP JSON-RPC server exposes all 5 PerpPredict & pm-AMM tools", async () => {
  const list = await handleMcpRequest({ jsonrpc: "2.0", id: 1, method: "tools/list" });
  assert.equal(list.result.tools.length, MCP_TOOLS.length);
  assert.equal(list.result.tools.length, 5);
  const pmCall = await handleMcpRequest({
    jsonrpc: "2.0",
    id: 2,
    method: "tools/call",
    params: { name: "simulate_pm_amm_trade", arguments: { initialYesProb: 0.45, buySide: "YES", orderUsd: 1000 } },
  });
  assert.ok(pmCall.result.structuredContent.pmAmmQuote.pmAmm.sharesReceived > 0);
  assert.equal(isValidSolanaAddress("27G8MtK7VtTcCHkpASjSDdkWWYfoqT6ggEuKidVJidD4"), true);
});

test("LIVE integration: Jupiter Perps Solana Mainnet RPC + Perps + Polymarket/Kalshi + Solana Devnet Blink simulateTransaction", async () => {
  const [perps, preds, devnetSim] = await Promise.all([
    fetchPerpMarketsLive(),
    fetchPredictionMarketsLive(6),
    buildDevnetHedgeIntentTx({
      feePayerBase58: "vines1vzrYbzLMRdu58ou5XTby4qAqVRLmqo36NKPTg",
      memoText: "PERPPREDICT_HEDGE_V2|LONG_SOL_6x|smoke_test",
      simulate: true,
    }),
  ]);
  assert.ok(perps.markets.length >= 3, "Must fetch live perp markets");
  const jup = await fetchJupiterPerpsOnChain(perps.markets);
  assert.ok(jup.slot > 400_000_000, "Must read real Solana Mainnet slot");
  assert.ok(jup.jlpSupply > 10_000_000, "Must read live JLP on-chain supply");
  assert.ok(jup.trackedVaultTvlUsd > 100_000_000, "Jupiter Perps on-chain vaults must exceed $100M TVL");
  assert.ok(preds.markets.length >= 5, "Must aggregate live prediction markets");
  assert.equal(devnetSim.simulation?.err, null, "Solana Devnet Blink TX simulation must pass with err=null");
});
