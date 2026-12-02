import test from "node:test";
import assert from "node:assert/strict";
import { computePerpEventHedge, detectCrossVenuePredictionSpreads } from "../src/hedge-engine.mjs";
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
  // 1/5 - 0.025 = 0.175 => liq price = 82.5, buffer = 17.5% -> 18% shock triggers liquidation!
  assert.equal(res.perp.liquidationPriceUsd, 82.5);
  assert.equal(res.catalyst.isLiquidatedOnShock, true);
  assert.equal(res.catalyst.unhedgedShockLossUsd, 1000);
  // Buying NO @ 0.60 pays net 0.40/share -> 80% of $1000 = $800 recovery => 2000 shares
  assert.equal(res.hedgePlan.hedgeShares, 2000);
  assert.equal(res.hedgePlan.lossReductionPct, 80);
  assert.equal(res.payoffCurve.length, 9);
});

test("detectCrossVenuePredictionSpreads detects cross-venue probability discrepancies", () => {
  const spreads = detectCrossVenuePredictionSpreads([
    { venue: "Polymarket", question: "Will Federal Reserve raise interest rates December 2026?", yesPrice: 0.28, url: "https://polymarket.com" },
    { venue: "Kalshi", question: "Federal Reserve raise interest rates in December 2026", yesPrice: 0.36, url: "https://kalshi.com" },
  ]);
  assert.equal(spreads.length, 1);
  assert.equal(spreads[0].probDiffPct, 8);
});

test("MCP JSON-RPC server exposes all 4 PerpPredict tools", async () => {
  const list = await handleMcpRequest({ jsonrpc: "2.0", id: 1, method: "tools/list" });
  assert.equal(list.result.tools.length, MCP_TOOLS.length);
  assert.equal(list.result.tools.length, 4);
  assert.equal(isValidSolanaAddress("27G8MtK7VtTcCHkpASjSDdkWWYfoqT6ggEuKidVJidD4"), true);
});

test("LIVE integration: Jupiter Perps Solana Mainnet RPC + Perps + Polymarket/Kalshi + Solana Devnet Blink simulateTransaction", async () => {
  const [perps, preds, devnetSim] = await Promise.all([
    fetchPerpMarketsLive(),
    fetchPredictionMarketsLive(6),
    buildDevnetHedgeIntentTx({
      feePayerBase58: "vines1vzrYbzLMRdu58ou5XTby4qAqVRLmqo36NKPTg",
      memoText: "PERPPREDICT_HEDGE_V1|LONG_SOL_6x|smoke_test",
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
