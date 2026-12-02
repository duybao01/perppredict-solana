/**
 * Remote MCP JSON-RPC 2.0 Server (2024-11-05) for PerpPredict Edge v2.0.
 * Lets Solana AI trading agents query live Jupiter Perps on-chain vault TVL,
 * cross-venue perp funding carry, live prediction market odds, optimal event-hedge plans,
 * and Dynamic Paradigm pm-AMM slippage / LVR pricing.
 */

import { fetchPerpMarketsLive, fetchJupiterPerpsOnChain, fetchPredictionMarketsLive } from "./feeds.mjs";
import { computePerpEventHedge, detectCrossVenuePredictionSpreads } from "./hedge-engine.mjs";
import { simulatePmAmmTrade, runEventHedgeBacktest } from "./pm-amm.mjs";

export const MCP_PROTOCOL_VERSION = "2024-11-05";

export const MCP_TOOLS = [
  {
    name: "get_jupiter_perps_onchain_tvl",
    description:
      "Reads live Solana Mainnet RPC state for Jupiter Perps (PERPHjGB...) custody vaults (SOL, ETH, USDC) and JLP token supply at the latest Solana slot.",
    inputSchema: { type: "object", properties: {} },
  },
  {
    name: "scan_perp_funding_carry",
    description:
      "Fetches live perpetual mark/oracle prices, basis (bps), open interest, and multi-venue annualized funding rates across Hyperliquid, OKX, and Kraken to surface delta-neutral carry spreads.",
    inputSchema: { type: "object", properties: {} },
  },
  {
    name: "scan_prediction_markets",
    description:
      "Aggregates active prediction markets across Polymarket, Kalshi, and Delphi with live YES/NO probabilities, volume, liquidity, and cross-venue spread alerts.",
    inputSchema: {
      type: "object",
      properties: {
        limitPerVenue: { type: "number", minimum: 3, maximum: 15, default: 10 },
      },
    },
  },
  {
    name: "compute_perp_event_hedge",
    description:
      "Calculates exact perpetual liquidation buffer, funding burn, and binary prediction-market hedge share sizing to protect a leveraged Solana perpetual position against an upcoming macro or crypto catalyst.",
    inputSchema: {
      type: "object",
      required: ["symbol", "collateralUsd", "leverage", "eventYesProb"],
      properties: {
        symbol: { type: "string", default: "SOL" },
        side: { type: "string", enum: ["LONG", "SHORT"], default: "LONG" },
        collateralUsd: { type: "number", default: 1000 },
        leverage: { type: "number", default: 5 },
        eventYesProb: { type: "number", default: 0.45 },
        adverseOutcome: { type: "string", enum: ["YES", "NO"], default: "NO" },
        expectedAdverseMovePct: { type: "number", default: 18 },
        eventDays: { type: "number", default: 3 },
        hedgeCoveragePct: { type: "number", default: 80 },
      },
    },
  },
  {
    name: "simulate_pm_amm_trade",
    description:
      "Simulates a binary outcome trade on Paradigm's Dynamic Gaussian pm-AMM (uniform LVR) vs CPMM and LMSR, returning execution price, slippage savings (bps), and LVR metrics.",
    inputSchema: {
      type: "object",
      properties: {
        initialYesProb: { type: "number", default: 0.45 },
        buySide: { type: "string", enum: ["YES", "NO"], default: "YES" },
        orderUsd: { type: "number", default: 2500 },
        liquidityL0: { type: "number", default: 25000 },
        hoursToExpiry: { type: "number", default: 72 },
      },
    },
  },
];

export async function handleMcpRequest(body, env = {}) {
  const id = body?.id ?? null;
  const method = body?.method;
  const params = body?.params || {};

  if (method === "initialize") {
    return {
      jsonrpc: "2.0",
      id,
      result: {
        protocolVersion: MCP_PROTOCOL_VERSION,
        capabilities: { tools: {} },
        serverInfo: { name: "perppredict-edge-mcp", version: "2.0.0" },
      },
    };
  }
  if (method === "notifications/initialized") {
    return { jsonrpc: "2.0", id, result: {} };
  }
  if (method === "tools/list") {
    return { jsonrpc: "2.0", id, result: { tools: MCP_TOOLS } };
  }
  if (method === "tools/call") {
    const name = params.name;
    const args = params.arguments || {};
    try {
      let data;
      if (name === "get_jupiter_perps_onchain_tvl") {
        const perps = await fetchPerpMarketsLive();
        data = await fetchJupiterPerpsOnChain(perps.markets, env);
      } else if (name === "scan_perp_funding_carry") {
        data = await fetchPerpMarketsLive();
      } else if (name === "scan_prediction_markets") {
        const preds = await fetchPredictionMarketsLive(args.limitPerVenue || 10);
        data = { ...preds, crossVenueSpreads: detectCrossVenuePredictionSpreads(preds.markets) };
      } else if (name === "compute_perp_event_hedge") {
        const perps = await fetchPerpMarketsLive();
        const sym = String(args.symbol || "SOL").toUpperCase();
        const mkt = perps.markets.find((m) => m.symbol === sym);
        data = computePerpEventHedge({
          symbol: sym,
          side: args.side || "LONG",
          entryPrice: mkt?.markPriceUsd || args.entryPrice || 72.5,
          collateralUsd: args.collateralUsd ?? 1000,
          leverage: args.leverage ?? 5,
          fundingAprPct: mkt?.venues?.[0]?.aprPct ?? 10,
          eventYesProb: args.eventYesProb ?? 0.45,
          adverseOutcome: args.adverseOutcome || "NO",
          expectedAdverseMovePct: args.expectedAdverseMovePct ?? 18,
          eventDays: args.eventDays ?? 3,
          hedgeCoveragePct: args.hedgeCoveragePct ?? 80,
        });
      } else if (name === "simulate_pm_amm_trade") {
        data = {
          pmAmmQuote: simulatePmAmmTrade(args),
          backtestSummary: runEventHedgeBacktest({ eventYesProb: args.initialYesProb ?? 0.45 }),
        };
      } else {
        return { jsonrpc: "2.0", id, error: { code: -32601, message: `Unknown tool: ${name}` } };
      }
      return {
        jsonrpc: "2.0",
        id,
        result: {
          content: [{ type: "text", text: JSON.stringify(data, null, 2) }],
          structuredContent: data,
        },
      };
    } catch (err) {
      return {
        jsonrpc: "2.0",
        id,
        result: { isError: true, content: [{ type: "text", text: `Error (${name}): ${err.message}` }] },
      };
    }
  }
  return { jsonrpc: "2.0", id, error: { code: -32601, message: `Unsupported method: ${method}` } };
}
