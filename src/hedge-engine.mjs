/**
 * Quant Risk & Cross-Market Event-Hedge Engine for Solana Perpetuals x Prediction Markets.
 * Computes exact perpetual liquidation math, funding burn over an event window,
 * binary prediction-market hedge sizing, and hedged vs unhedged payoff curves.
 */

export function computePerpEventHedge({
  symbol = "SOL",
  side = "LONG",
  entryPrice = 72.5,
  collateralUsd = 1000,
  leverage = 5,
  fundingAprPct = 10.0,
  maintenanceMarginPct = 2.5,
  catalystLabel = "Macro / Crypto Binary Catalyst",
  eventYesProb = 0.45,
  adverseOutcome = "NO",
  expectedAdverseMovePct = 18.0,
  eventDays = 3,
  hedgeCoveragePct = 80,
}) {
  const dir = String(side || "LONG").toUpperCase() === "SHORT" ? "SHORT" : "LONG";
  const px = Math.max(0.0001, Number(entryPrice || 72.5));
  const coll = Math.max(10, Number(collateralUsd || 1000));
  const lev = Math.max(1, Math.min(50, Number(leverage || 5)));
  const notionalUsd = Number((coll * lev).toFixed(2));
  const sizeCoins = Number((notionalUsd / px).toFixed(4));
  const mmRate = Math.max(0.005, Math.min(0.2, Number(maintenanceMarginPct || 2.5) / 100));

  // Exact liquidation move distance = (1 / leverage) - maintenanceMarginRate
  const liqDistanceFrac = Math.max(0.005, 1 / lev - mmRate);
  const liquidationPrice = Number(
    (dir === "LONG" ? px * (1 - liqDistanceFrac) : px * (1 + liqDistanceFrac)).toFixed(4)
  );
  const liqBufferPct = Number((liqDistanceFrac * 100).toFixed(2));

  // Funding carry cost over the catalyst window (LONG pays positive funding; SHORT receives positive funding)
  const dailyRate = Number(fundingAprPct || 0) / 100 / 365;
  const rawFundingCostUsd = notionalUsd * dailyRate * Math.max(0.25, Number(eventDays || 3));
  const fundingCostUsd = Number((dir === "LONG" ? rawFundingCostUsd : -rawFundingCostUsd).toFixed(2));

  // Adverse shock simulation on the unhedged perp position
  const shockPct = Math.max(1, Math.min(80, Number(expectedAdverseMovePct || 18)));
  const shockPrice = Number(
    (dir === "LONG" ? px * (1 - shockPct / 100) : px * (1 + shockPct / 100)).toFixed(4)
  );
  const isLiquidatedOnShock = shockPct >= liqBufferPct;
  const unhedgedShockLossUsd = isLiquidatedOnShock
    ? coll
    : Number(Math.min(coll, notionalUsd * (shockPct / 100) + Math.max(0, fundingCostUsd)).toFixed(2));

  // Binary Prediction Market Hedge Sizing:
  // Buying the adverse outcome share at price p_adv pays $1.00 if the adverse event occurs (net profit = 1 - p_adv per share).
  // To recover targetCoverage * unhedgedShockLossUsd net of hedge cost:
  //   shares * (1 - p_adv) = targetRecovery  =>  shares = targetRecovery / (1 - p_adv)
  //   hedgeCostUsd = shares * p_adv
  const pYes = Math.max(0.05, Math.min(0.95, Number(eventYesProb || 0.45)));
  const hedgeSide = String(adverseOutcome || "NO").toUpperCase() === "YES" ? "YES" : "NO";
  const hedgeSharePrice = Number((hedgeSide === "YES" ? pYes : 1 - pYes).toFixed(4));
  const netPayoutPerShare = Math.max(0.05, 1 - hedgeSharePrice);
  const coverage = Math.max(0.1, Math.min(1.0, Number(hedgeCoveragePct || 80) / 100));

  const targetRecoveryUsd = Number((unhedgedShockLossUsd * coverage).toFixed(2));
  const hedgeShares = Number((targetRecoveryUsd / netPayoutPerShare).toFixed(2));
  const hedgeCostUsd = Number((hedgeShares * hedgeSharePrice).toFixed(2));
  const hedgeGrossPayoutIfHitUsd = Number(hedgeShares.toFixed(2));
  const hedgeNetGainIfHitUsd = Number((hedgeGrossPayoutIfHitUsd - hedgeCostUsd).toFixed(2));
  const hedgedShockNetPnlUsd = Number((-unhedgedShockLossUsd + hedgeNetGainIfHitUsd).toFixed(2));
  const hedgeCostAsPctOfNotional = Number(((hedgeCostUsd / notionalUsd) * 100).toFixed(2));

  // Build 9-point price-shock curve for clean SVG chart visualization (from -30% to +30% price move)
  const curveMoves = [-30, -22, -15, -8, 0, 8, 15, 22, 30];
  const payoffCurve = curveMoves.map((movePct) => {
    const signedMove = dir === "LONG" ? movePct : -movePct;
    const rawPerpPnl = notionalUsd * (signedMove / 100) - fundingCostUsd;
    const unhedgedPnl = Number(Math.max(-coll, rawPerpPnl).toFixed(2));
    // Assume adverse binary event triggers when adverse price move >= shockPct * 0.65
    const adverseTriggers = signedMove <= -shockPct * 0.65;
    const hedgedPnl = Number(
      (unhedgedPnl + (adverseTriggers ? hedgeNetGainIfHitUsd : -hedgeCostUsd)).toFixed(2)
    );
    return {
      priceMovePct: movePct,
      priceUsd: Number((px * (1 + movePct / 100)).toFixed(3)),
      unhedgedPnlUsd: unhedgedPnl,
      hedgedPnlUsd: hedgedPnl,
    };
  });

  // Efficiency verdict (honest institutional risk logic)
  let recommendation = "DEPLOY_EVENT_HEDGE";
  if (hedgeCostUsd > coll * 0.45) {
    recommendation = "REDUCE_LEVERAGE_INSTEAD";
  } else if (isLiquidatedOnShock && hedgeCostUsd <= coll * 0.35) {
    recommendation = "OPTIMAL_TAIL_HEDGE";
  } else if (isLiquidatedOnShock) {
    recommendation = "CRITICAL_LIQ_RISK_HEDGE_OR_DELEVER";
  }

  return {
    perp: {
      symbol,
      side: dir,
      entryPriceUsd: px,
      collateralUsd: coll,
      leverage: lev,
      notionalUsd,
      sizeCoins,
      liquidationPriceUsd: liquidationPrice,
      liqBufferPct,
      fundingAprPct: Number(fundingAprPct),
      eventDays,
      fundingCostUsd,
    },
    catalyst: {
      label: catalystLabel,
      eventYesProb: pYes,
      adverseOutcome: hedgeSide,
      expectedAdverseMovePct: shockPct,
      shockPriceUsd: shockPrice,
      isLiquidatedOnShock,
      unhedgedShockLossUsd,
    },
    hedgePlan: {
      buyOutcome: hedgeSide,
      sharePriceUsd: hedgeSharePrice,
      hedgeShares,
      hedgeCostUsd,
      hedgeGrossPayoutIfHitUsd,
      hedgeNetGainIfHitUsd,
      hedgedShockNetPnlUsd,
      lossReductionPct: unhedgedShockLossUsd > 0 ? Number(((hedgeNetGainIfHitUsd / unhedgedShockLossUsd) * 100).toFixed(1)) : 0,
      hedgeCostAsPctOfNotional,
      recommendation,
    },
    payoffCurve,
  };
}

/**
 * Scan cross-venue prediction markets for keyword-matched probability discrepancies (e.g., Polymarket vs Kalshi vs Delphi)
 */
export function detectCrossVenuePredictionSpreads(markets = []) {
  const stop = new Set(["will", "the", "for", "and", "from", "with", "that", "this", "have", "2026", "before", "after", "above", "below", "than", "into", "over", "under"]);
  const tokenize = (q) =>
    new Set(
      String(q || "")
        .toLowerCase()
        .replace(/[^a-z0-9\s]/g, " ")
        .split(/\s+/)
        .filter((w) => w.length >= 4 && !stop.has(w))
    );

  const enriched = markets.map((m) => ({ ...m, tokens: tokenize(m.question) }));
  const pairs = [];

  for (let i = 0; i < enriched.length; i++) {
    for (let j = i + 1; j < enriched.length; j++) {
      const a = enriched[i];
      const b = enriched[j];
      if (a.venue === b.venue) continue;
      const shared = [...a.tokens].filter((t) => b.tokens.has(t));
      if (shared.length < 2) continue;
      const probDiffPct = Number((Math.abs(a.yesPrice - b.yesPrice) * 100).toFixed(2));
      if (probDiffPct < 2.0) continue;
      pairs.push({
        sharedKeywords: shared.slice(0, 5),
        probDiffPct,
        marketA: { venue: a.venue, question: a.question, yesPrice: a.yesPrice, url: a.url },
        marketB: { venue: b.venue, question: b.question, yesPrice: b.yesPrice, url: b.url },
      });
    }
  }

  pairs.sort((x, y) => y.probDiffPct - x.probDiffPct);
  return pairs.slice(0, 8);
}

const ASSET_BETA_MAP = {
  BTC: 1.0,
  ETH: 1.25,
  SOL: 1.55,
  JUP: 1.85,
  WIF: 2.2,
  BONK: 2.1,
  JTO: 1.75,
  PYTH: 1.7,
};

/**
 * Multi-Leg Portfolio Tail-Risk Hedge Engine:
 * Hedges an entire correlated Solana perpetual basket (e.g. SOL + BTC + ETH)
 * against a single macro binary catalyst using empirical beta-adjusted shock propagation.
 */
export function computeMultiLegPortfolioHedge({
  legs = [
    { symbol: "SOL", side: "LONG", collateralUsd: 2500, leverage: 5 },
    { symbol: "BTC", side: "LONG", collateralUsd: 3000, leverage: 6 },
    { symbol: "ETH", side: "LONG", collateralUsd: 1500, leverage: 5 },
  ],
  marketPrices = {},
  catalystLabel = "FOMC Hawkish Rate Surprise (Macro Tail Shield)",
  baseBtcShockPct = 14.0,
  eventYesProb = 0.18,
  adverseOutcome = "YES",
  hedgeCoveragePct = 80,
}) {
  const baseShock = Math.max(2, Math.min(45, Number(baseBtcShockPct || 14)));
  const pYes = Math.max(0.05, Math.min(0.95, Number(eventYesProb || 0.18)));
  const hedgeSide = String(adverseOutcome || "YES").toUpperCase() === "NO" ? "NO" : "YES";
  const sharePrice = Number((hedgeSide === "YES" ? pYes : 1 - pYes).toFixed(4));
  const netPayoutPerShare = Math.max(0.05, 1 - sharePrice);
  const coverage = Math.max(0.1, Math.min(1.0, Number(hedgeCoveragePct || 80) / 100));

  const analyzedLegs = (Array.isArray(legs) && legs.length ? legs : []).map((leg) => {
    const sym = String(leg.symbol || "SOL").toUpperCase();
    const beta = ASSET_BETA_MAP[sym] ?? 1.4;
    const assetShockPct = Number(Math.min(75, baseShock * beta).toFixed(2));
    const entryPrice = Number(leg.entryPrice || marketPrices[sym] || (sym === "BTC" ? 90000 : sym === "ETH" ? 2800 : 120));
    const single = computePerpEventHedge({
      symbol: sym,
      side: leg.side || "LONG",
      entryPrice,
      collateralUsd: Number(leg.collateralUsd || 1000),
      leverage: Number(leg.leverage || 5),
      fundingAprPct: Number(leg.fundingAprPct ?? 8),
      catalystLabel,
      eventYesProb: pYes,
      adverseOutcome: hedgeSide,
      expectedAdverseMovePct: assetShockPct,
      eventDays: 3,
      hedgeCoveragePct,
    });
    return {
      symbol: sym,
      side: single.perp.side,
      betaToBtc: beta,
      entryPriceUsd: single.perp.entryPriceUsd,
      collateralUsd: single.perp.collateralUsd,
      leverage: single.perp.leverage,
      notionalUsd: single.perp.notionalUsd,
      liquidationPriceUsd: single.perp.liquidationPriceUsd,
      liqBufferPct: single.perp.liqBufferPct,
      betaAdjustedShockPct: assetShockPct,
      isLiquidatedOnShock: single.catalyst.isLiquidatedOnShock,
      unhedgedShockLossUsd: single.catalyst.unhedgedShockLossUsd,
    };
  });

  const totalCollateralUsd = Number(analyzedLegs.reduce((a, l) => a + l.collateralUsd, 0).toFixed(2));
  const totalNotionalUsd = Number(analyzedLegs.reduce((a, l) => a + l.notionalUsd, 0).toFixed(2));
  const totalUnhedgedShockLossUsd = Number(analyzedLegs.reduce((a, l) => a + l.unhedgedShockLossUsd, 0).toFixed(2));
  const liquidatedLegsCount = analyzedLegs.filter((l) => l.isLiquidatedOnShock).length;

  const targetRecoveryUsd = Number((totalUnhedgedShockLossUsd * coverage).toFixed(2));
  const unifiedHedgeShares = Number((targetRecoveryUsd / netPayoutPerShare).toFixed(2));
  const unifiedHedgeCostUsd = Number((unifiedHedgeShares * sharePrice).toFixed(2));
  const unifiedNetGainIfHitUsd = Number((unifiedHedgeShares - unifiedHedgeCostUsd).toFixed(2));
  const hedgedPortfolioShockPnlUsd = Number((-totalUnhedgedShockLossUsd + unifiedNetGainIfHitUsd).toFixed(2));
  const costPctOfNotional = totalNotionalUsd > 0 ? Number(((unifiedHedgeCostUsd / totalNotionalUsd) * 100).toFixed(2)) : 0;

  return {
    catalystLabel,
    baseBtcShockPct: baseShock,
    eventYesProb: pYes,
    legsCount: analyzedLegs.length,
    legs: analyzedLegs,
    portfolioSummary: {
      totalCollateralUsd,
      totalNotionalUsd,
      effectivePortfolioLeverage: totalCollateralUsd > 0 ? Number((totalNotionalUsd / totalCollateralUsd).toFixed(2)) : 0,
      liquidatedLegsCount,
      totalUnhedgedShockLossUsd,
      unifiedBuyOutcome: hedgeSide,
      sharePriceUsd: sharePrice,
      unifiedHedgeShares,
      unifiedHedgeCostUsd,
      costPctOfNotional,
      unifiedNetGainIfHitUsd,
      hedgedPortfolioShockPnlUsd,
      lossReductionPct: totalUnhedgedShockLossUsd > 0 ? Number(((unifiedNetGainIfHitUsd / totalUnhedgedShockLossUsd) * 100).toFixed(1)) : 0,
      recommendation:
        unifiedHedgeCostUsd <= totalCollateralUsd * 0.35
          ? "OPTIMAL_PORTFOLIO_TAIL_SHIELD"
          : "TRIM_CORRELATED_EXPOSURE",
    },
  };
}
