/**
 * Pure-JS Solana Actions / Blinks v2.1.3 & Solana Devnet SPL Memo v2 Transaction Builder.
 * Zero native dependencies: builds unsigned Solana wire transactions for Hedge-Plan commitments
 * and verifies execution directly via live Solana Devnet `simulateTransaction`.
 */

export const SPL_MEMO_PROGRAM_V2 = "MemoSq4gqABAXKb96qnH8TysNcWxMyWCqXgDLGmfcHr";
export const SOLANA_BLINK_RPC = "https://solana-rpc.publicnode.com";
export const SOLANA_DEVNET_RPC = "https://api.devnet.solana.com";

const B58 = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";
const B58_MAP = new Map([...B58].map((ch, idx) => [ch, idx]));

export function decodeBase58(str) {
  const s = String(str || "").trim();
  if (!s) throw new Error("Empty Base58 input");
  const bytes = [];
  for (const ch of s) {
    const val = B58_MAP.get(ch);
    if (val === undefined) throw new Error(`Invalid Base58 char: ${ch}`);
    let carry = val;
    for (let j = 0; j < bytes.length; j++) {
      carry += bytes[j] * 58;
      bytes[j] = carry & 0xff;
      carry >>= 8;
    }
    while (carry > 0) {
      bytes.push(carry & 0xff);
      carry >>= 8;
    }
  }
  for (let k = 0; k < s.length && s[k] === "1"; k++) bytes.push(0);
  return new Uint8Array(bytes.reverse());
}

export function isValidSolanaAddress(addr) {
  const s = String(addr || "").trim();
  if (s.length < 32 || s.length > 44) return false;
  try {
    return decodeBase58(s).length === 32;
  } catch {
    return false;
  }
}

function encodeCompactU16(val) {
  const out = [];
  let rem = val;
  for (;;) {
    const elem = rem & 0x7f;
    rem >>= 7;
    if (rem === 0) {
      out.push(elem);
      break;
    }
    out.push(elem | 0x80);
  }
  return out;
}

function toBase64(bytes) {
  let bin = "";
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin);
}

export function buildUnsignedMemoTransaction({ feePayerBase58, recentBlockhashBase58, memoText }) {
  const feePayer = decodeBase58(feePayerBase58);
  const memoProg = decodeBase58(SPL_MEMO_PROGRAM_V2);
  const blockhash = decodeBase58(recentBlockhashBase58);
  if (feePayer.length !== 32 || memoProg.length !== 32 || blockhash.length !== 32) {
    throw new Error("Invalid 32-byte key or blockhash");
  }
  const memoBytes = new TextEncoder().encode(String(memoText || "").slice(0, 480));
  const parts = [
    ...encodeCompactU16(1),
    ...new Uint8Array(64),
    1, 0, 1,
    ...encodeCompactU16(2),
    ...feePayer,
    ...memoProg,
    ...blockhash,
    ...encodeCompactU16(1),
    1,
    ...encodeCompactU16(1),
    0,
    ...encodeCompactU16(memoBytes.length),
    ...memoBytes,
  ];
  const txBytes = new Uint8Array(parts);
  return {
    transactionBase64: toBase64(txBytes),
    byteLength: txBytes.length,
    memoProgram: SPL_MEMO_PROGRAM_V2,
    memoText: new TextDecoder("utf-8").decode(memoBytes),
  };
}

export async function buildDevnetHedgeIntentTx({ feePayerBase58, memoText, simulate = false, env = {} }) {
  const endpoints = [env.SOLANA_MAINNET_RPC || SOLANA_BLINK_RPC, env.SOLANA_DEVNET_RPC || SOLANA_DEVNET_RPC];
  let rpcUrl = endpoints[0];
  let recentBlockhash = null;
  for (const u of endpoints) {
    try {
      const r = await fetch(u, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "getLatestBlockhash", params: [{ commitment: "finalized" }] }),
        signal: AbortSignal.timeout(8_000),
      });
      if (!r.ok) continue;
      const d = await r.json();
      if (d?.result?.value?.blockhash) {
        rpcUrl = u;
        recentBlockhash = d.result.value.blockhash;
        break;
      }
    } catch {
      // Advance to the next configured Solana RPC endpoint on failure
    }
  }
  if (!recentBlockhash) throw new Error("Failed to fetch Solana recent blockhash");

  const tx = buildUnsignedMemoTransaction({
    feePayerBase58,
    recentBlockhashBase58: recentBlockhash,
    memoText,
  });

  let simulation = null;
  if (simulate) {
    const simRes = await fetch(rpcUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        jsonrpc: "2.0",
        id: 2,
        method: "simulateTransaction",
        params: [tx.transactionBase64, { encoding: "base64", sigVerify: false, replaceRecentBlockhash: true }],
      }),
      signal: AbortSignal.timeout(8_000),
    }).then((r) => r.json());
    simulation = {
      err: simRes?.result?.value?.err ?? null,
      unitsConsumed: simRes?.result?.value?.unitsConsumed ?? null,
      logs: simRes?.result?.value?.logs ?? [],
    };
  }

  return {
    network: rpcUrl.includes("devnet") ? "solana-devnet" : "solana-mainnet-beta",
    recentBlockhash,
    ...tx,
    simulation,
  };
}
