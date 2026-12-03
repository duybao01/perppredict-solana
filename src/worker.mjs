/**
 * PerpPredict Edge v6.0 APEX — Cloudflare Worker Entrypoint.
 * Live Solana Perps (Jupiter Mainnet RPC + Multi-Venue Funding) x Prediction Markets (Polymarket + Kalshi + Delphi)
 * + Dynamic Paradigm pm-AMM Pricing & LVR Engine + 30-Catalyst Backtester
 * + Executable Solana Actions / Blinks v2.1.3 + Live Phantom/Solflare Wallet Sign & Send + Remote MCP Server (/mcp).
 */

import {
  fetchPerpMarketsLive,
  fetchJupiterPerpsOnChain,
  fetchPredictionMarketsLive,
  fetchLiveClobVsPmAmmBenchmark,
  fetchAnchorDevnetStatus,
} from "./feeds.mjs";
import {
  computePerpEventHedge,
  computeMultiLegPortfolioHedge,
  detectCrossVenuePredictionSpreads,
} from "./hedge-engine.mjs";
import { simulatePmAmmTrade, runEventHedgeBacktest } from "./pm-amm.mjs";
import { buildDevnetHedgeIntentTx, isValidSolanaAddress } from "./solana-blink.mjs";
import { MCP_PROTOCOL_VERSION, MCP_TOOLS, handleMcpRequest } from "./mcp.mjs";
import { renderTerminalHtml } from "./ui.mjs";

const ACTIONS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, Content-Encoding, Accept-Encoding, X-Accept-Action-Version, X-Accept-Blockchain-Ids",
  "X-Action-Version": "2.1.3",
  "X-Blockchain-Ids": "solana:5eykt4UsFv8P8NJdTREpY1vzqKqZKvdp",
};

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
};

function json(data, status = 200, extra = {}) {
  return new Response(JSON.stringify(data, null, 2), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", ...CORS, ...extra },
  });
}

const SAMPLE_SIM_SIGNER = "vines1vzrYbzLMRdu58ou5XTby4qAqVRLmqo36NKPTg";

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const origin = url.origin;
    const path = url.pathname;

    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: ACTIONS_HEADERS });
    }

    try {
      if (path === "/" && request.method === "GET") {
        return new Response(renderTerminalHtml(origin), {
          headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" },
        });
      }

      if (path === "/health") {
        return json({
          ok: true,
          service: "perppredict-solana",
          version: "6.0.0",
          mcpProtocol: MCP_PROTOCOL_VERSION,
          toolsCount: MCP_TOOLS.length,
          features: [
            "jupiter-perps-rpc",
            "cross-venue-funding",
            "triple-prediction-aggregator",
            "paradigm-pm-amm",
            "live-polymarket-clob-vs-pm-amm-benchmark",
            "multi-leg-correlated-portfolio-hedge",
            "anchor-rust-pm-amm-program",
            "anchor-idl-endpoint",
            "30-catalyst-backtester",
            "solana-blinks-v2.1.3",
            "phantom-sign-and-send",
          ],
          ts: new Date().toISOString(),
        });
      }

      if (path === "/api/anchor/devnet-status" && request.method === "GET") {
        return json(await fetchAnchorDevnetStatus(env));
      }

      if (path === "/api/clob-benchmark" && request.method === "GET") {
        const liquidityL0 = Number(url.searchParams.get("liquidityL0") || 25000);
        const hoursToExpiry = Number(url.searchParams.get("hoursToExpiry") || 72);
        return json(await fetchLiveClobVsPmAmmBenchmark(simulatePmAmmTrade, { liquidityL0, hoursToExpiry }));
      }

      if (path === "/api/portfolio-hedge" && request.method === "GET") {
        const perps = await fetchPerpMarketsLive();
        const marketPrices = Object.fromEntries(perps.markets.map((m) => [m.symbol, m.markPriceUsd]));
        const solColl = Number(url.searchParams.get("solCollateral") || 2500);
        const btcColl = Number(url.searchParams.get("btcCollateral") || 3000);
        const ethColl = Number(url.searchParams.get("ethCollateral") || 1500);
        const lev = Number(url.searchParams.get("leverage") || 5);
        return json(
          computeMultiLegPortfolioHedge({
            legs: [
              { symbol: "SOL", side: "LONG", collateralUsd: solColl, leverage: lev },
              { symbol: "BTC", side: "LONG", collateralUsd: btcColl, leverage: Math.min(20, lev + 1) },
              { symbol: "ETH", side: "LONG", collateralUsd: ethColl, leverage: lev },
            ],
            marketPrices,
            baseBtcShockPct: Number(url.searchParams.get("baseBtcShockPct") || 14),
            eventYesProb: Number(url.searchParams.get("eventYesProb") || 0.18),
            adverseOutcome: url.searchParams.get("adverseOutcome") || "YES",
            hedgeCoveragePct: Number(url.searchParams.get("hedgeCoveragePct") || 80),
          })
        );
      }

      if (path === "/api/anchor/idl" && request.method === "GET") {
        return json({
          address: "PrPd2pmAMMHedge1111111111111111111111111111",
          metadata: { name: "pm_amm_hedge", version: "5.0.0", spec: "0.1.0" },
          pdaSeeds: {
            pool: ["pm-amm-pool", "market_seed[32]"],
            commitment: ["hedge-commit", "trader_pubkey", "pool_pubkey"],
          },
          instructions: ["initialize_pm_amm_pool", "commit_event_hedge"],
          accounts: ["PmAmmPool", "HedgeCommitment"],
          events: ["PmAmmPoolInitialized", "EventHedgeCommitted"],
          sourceFile: "https://github.com/duybao01/perppredict-solana/blob/main/programs/pm-amm-hedge/src/lib.rs",
          idlFile: "https://github.com/duybao01/perppredict-solana/blob/main/programs/pm-amm-hedge/idl/pm_amm_hedge.json",
        });
      }

      if (path === "/actions.json") {
        return json(
          { rules: [{ pathPattern: "/api/actions/hedge", apiPath: "/api/actions/hedge" }] },
          200,
          ACTIONS_HEADERS
        );
      }

      if (path === "/icon.svg") {
        const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="0 0 256 256"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#14f195"/><stop offset="100%" stop-color="#9945ff"/></linearGradient></defs><rect width="256" height="256" rx="48" fill="#050811"/><rect x="14" y="14" width="228" height="228" rx="38" fill="none" stroke="url(#g)" stroke-width="10"/><text x="128" y="145" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-weight="900" font-size="72" fill="url(#g)">P×P</text><text x="128" y="205" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-weight="700" font-size="18" fill="#cbd5e1">PERPPREDICT EDGE</text></svg>`;
        return new Response(svg, { headers: { "Content-Type": "image/svg+xml", ...ACTIONS_HEADERS } });
      }

      if (path === "/.well-known/mcp/server-card.json") {
        return json({
          name: "PerpPredict Edge MCP Server",
          version: "5.0.0",
          protocolVersion: MCP_PROTOCOL_VERSION,
          endpoint: `${origin}/mcp`,
          transport: "http-jsonrpc",
          tools: MCP_TOOLS,
        });
      }

      if (path === "/mcp") {
        if (request.method === "GET") {
          return json({ server: "perppredict-edge-mcp", version: "5.0.0", protocolVersion: MCP_PROTOCOL_VERSION, tools: MCP_TOOLS });
        }
        if (request.method === "POST") {
          const body = await request.json().catch(() => null);
          if (!body) return json({ jsonrpc: "2.0", id: null, error: { code: -32700, message: "Invalid JSON" } }, 400);
          return json(await handleMcpRequest(body, env));
        }
      }

      if (path === "/api/snapshot" && request.method === "GET") {
        const [perps, predictions] = await Promise.all([
          fetchPerpMarketsLive(),
          fetchPredictionMarketsLive(10),
        ]);
        const jupiterPerps = await fetchJupiterPerpsOnChain(perps.markets, env);
        const crossVenueSpreads = detectCrossVenuePredictionSpreads(predictions.markets);
        return json({
          version: "5.0.0",
          checkedAt: new Date().toISOString(),
          jupiterPerps,
          perps,
          predictions: { ...predictions, crossVenueSpreads },
        });
      }

      if (path === "/api/perps" && request.method === "GET") {
        const perps = await fetchPerpMarketsLive();
        const jupiterPerps = await fetchJupiterPerpsOnChain(perps.markets, env);
        return json({ jupiterPerps, perps });
      }

      if (path === "/api/predictions" && request.method === "GET") {
        const predictions = await fetchPredictionMarketsLive(12);
        return json({ ...predictions, crossVenueSpreads: detectCrossVenuePredictionSpreads(predictions.markets) });
      }

      if (path === "/api/pm-amm" && request.method === "GET") {
        const hoursRaw = url.searchParams.get("hoursToExpiry");
        const daysRaw = url.searchParams.get("daysToExpiry");
        const hoursToExpiry = hoursRaw !== null ? Number(hoursRaw) : daysRaw !== null ? Number(daysRaw) * 24 : 72;
        return json(
          simulatePmAmmTrade({
            initialYesProb: Number(url.searchParams.get("initialYesProb") ?? url.searchParams.get("yesProb") ?? 0.45),
            buySide: url.searchParams.get("buySide") || "YES",
            orderUsd: Number(url.searchParams.get("orderUsd") ?? url.searchParams.get("tradeSizeUsdc") ?? 2500),
            liquidityL0: Number(url.searchParams.get("liquidityL0") ?? url.searchParams.get("liquidityL") ?? 25000),
            hoursToExpiry,
            feeBps: Number(url.searchParams.get("feeBps") || 30),
          })
        );
      }

      if (path === "/api/backtest" && request.method === "GET") {
        return json(
          runEventHedgeBacktest({
            symbol: String(url.searchParams.get("symbol") || "SOL").toUpperCase(),
            collateralUsd: Number(url.searchParams.get("collateralUsd") || 1000),
            leverage: Number(url.searchParams.get("leverage") || 6),
            fundingAprPct: Number(url.searchParams.get("fundingAprPct") || 10),
            eventYesProb: Number(url.searchParams.get("eventYesProb") || 0.42),
            hedgeCoveragePct: Number(url.searchParams.get("hedgeCoveragePct") || 80),
          })
        );
      }

      if (path === "/api/hedge" && request.method === "GET") {
        const sym = String(url.searchParams.get("symbol") || "SOL").toUpperCase();
        const perps = await fetchPerpMarketsLive();
        const mkt = perps.markets.find((m) => m.symbol === sym);
        const plan = computePerpEventHedge({
          symbol: sym,
          side: url.searchParams.get("side") || "LONG",
          entryPrice: Number(url.searchParams.get("entryPrice")) || mkt?.markPriceUsd || 72.5,
          collateralUsd: Number(url.searchParams.get("collateralUsd") || 2500),
          leverage: Number(url.searchParams.get("leverage") || 5),
          fundingAprPct: mkt?.venues?.[0]?.aprPct ?? 10,
          catalystLabel: url.searchParams.get("catalystLabel") || "FOMC Hawkish Surprise Tail Hedge",
          eventYesProb: Number(url.searchParams.get("eventYesProb") || 0.18),
          adverseOutcome: url.searchParams.get("adverseOutcome") || "YES",
          expectedAdverseMovePct: Number(url.searchParams.get("expectedAdverseMovePct") || 22),
          eventDays: Number(url.searchParams.get("eventDays") || 3),
          hedgeCoveragePct: Number(url.searchParams.get("hedgeCoveragePct") || 80),
        });
        const pmAmmExecution = simulatePmAmmTrade({
          initialYesProb: plan.catalyst.eventYesProb,
          buySide: plan.hedgePlan.buyOutcome,
          orderUsd: plan.hedgePlan.hedgeCostUsd,
          liquidityL0: 25000,
          hoursToExpiry: plan.perp.eventDays * 24,
        });
        const actionUrl = `${origin}/api/actions/hedge?symbol=${encodeURIComponent(sym)}&side=${encodeURIComponent(plan.perp.side)}&collateralUsd=${plan.perp.collateralUsd}&leverage=${plan.perp.leverage}&eventYesProb=${plan.catalyst.eventYesProb}`;
        return json({
          ...plan,
          pmAmmExecution: pmAmmExecution.pmAmm,
          solanaBlink: {
            actionUrl,
            dialToPreview: `https://dial.to/?action=solana-action:${encodeURIComponent(actionUrl)}`,
          },
        });
      }

      if (path === "/api/actions/hedge") {
        const sym = String(url.searchParams.get("symbol") || "SOL").toUpperCase();
        const perps = await fetchPerpMarketsLive();
        const mkt = perps.markets.find((m) => m.symbol === sym);
        const plan = computePerpEventHedge({
          symbol: sym,
          side: url.searchParams.get("side") || "LONG",
          entryPrice: mkt?.markPriceUsd || 72.5,
          collateralUsd: Number(url.searchParams.get("collateralUsd") || 1000),
          leverage: Number(url.searchParams.get("leverage") || 6),
          fundingAprPct: mkt?.venues?.[0]?.aprPct ?? 10,
          eventYesProb: Number(url.searchParams.get("eventYesProb") || 0.42),
        });

        if (request.method === "GET") {
          return json(
            {
              type: "action",
              icon: `${origin}/icon.svg`,
              title: `PerpPredict Hedge: ${plan.perp.side} ${sym} ${plan.perp.leverage}x`,
              description: `Liq: $${plan.perp.liquidationPriceUsd} (${plan.perp.liqBufferPct}% buffer). Hedge Plan: Buy ${plan.hedgePlan.hedgeShares} ${plan.hedgePlan.buyOutcome} shares @ ${(plan.hedgePlan.sharePriceUsd * 100).toFixed(0)}c ($${plan.hedgePlan.hedgeCostUsd}) to cut shock drawdown by ${plan.hedgePlan.lossReductionPct}%. Sign zero-value Devnet Memo commitment.`,
              label: `Commit ${sym} Hedge Intent`,
              links: {
                actions: [
                  {
                    label: `Commit ${plan.hedgePlan.buyOutcome} Hedge ($${plan.hedgePlan.hedgeCostUsd})`,
                    href: `${origin}/api/actions/hedge?symbol=${encodeURIComponent(sym)}&side=${plan.perp.side}&collateralUsd=${plan.perp.collateralUsd}&leverage=${plan.perp.leverage}&eventYesProb=${plan.catalyst.eventYesProb}`,
                  },
                ],
              },
            },
            200,
            ACTIONS_HEADERS
          );
        }

        if (request.method === "POST") {
          const body = await request.json().catch(() => ({}));
          const account = String(body?.account || "").trim();
          if (!isValidSolanaAddress(account)) {
            return json({ message: "Invalid Solana account in POST body" }, 400, ACTIONS_HEADERS);
          }
          const memoText = `PERPPREDICT_HEDGE_V2|${plan.perp.side}_${sym}_${plan.perp.leverage}x|liq=${plan.perp.liquidationPriceUsd}|buy=${plan.hedgePlan.hedgeShares}_${plan.hedgePlan.buyOutcome}|costUsd=${plan.hedgePlan.hedgeCostUsd}|rec=${plan.hedgePlan.recommendation}`;
          const built = await buildDevnetHedgeIntentTx({ feePayerBase58: account, memoText, simulate: false, env });
          return json(
            {
              transaction: built.transactionBase64,
              message: `Zero-value Solana Devnet SPL Memo commitment for ${plan.perp.side} ${sym} ${plan.perp.leverage}x event hedge.`,
            },
            200,
            ACTIONS_HEADERS
          );
        }
      }

      if (path === "/api/actions/simulate" && request.method === "GET") {
        const sym = String(url.searchParams.get("symbol") || "SOL").toUpperCase();
        const perps = await fetchPerpMarketsLive();
        const mkt = perps.markets.find((m) => m.symbol === sym);
        const plan = computePerpEventHedge({
          symbol: sym,
          side: url.searchParams.get("side") || "LONG",
          entryPrice: mkt?.markPriceUsd || 72.5,
          collateralUsd: Number(url.searchParams.get("collateralUsd") || 1000),
          leverage: Number(url.searchParams.get("leverage") || 6),
          fundingAprPct: mkt?.venues?.[0]?.aprPct ?? 10,
          eventYesProb: Number(url.searchParams.get("eventYesProb") || 0.42),
        });
        const memoText = `PERPPREDICT_HEDGE_V2|${plan.perp.side}_${sym}_${plan.perp.leverage}x|liq=${plan.perp.liquidationPriceUsd}|buy=${plan.hedgePlan.hedgeShares}_${plan.hedgePlan.buyOutcome}|costUsd=${plan.hedgePlan.hedgeCostUsd}`;
        const built = await buildDevnetHedgeIntentTx({
          feePayerBase58: SAMPLE_SIM_SIGNER,
          memoText,
          simulate: true,
          env,
        });
        return json({
          ok: built.simulation?.err === null,
          hedgeSummary: plan.hedgePlan,
          devnetTransaction: built,
        });
      }

      return json({ error: "Not found" }, 404);
    } catch (err) {
      return json({ error: String(err?.message || err) }, 500);
    }
  },
};
