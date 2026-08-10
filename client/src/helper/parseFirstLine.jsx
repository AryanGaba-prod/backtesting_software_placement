// utils/parseFirstLine.js
export function parseFirstLine(firstline) {
  if (!firstline) return null;

  // "Time : Thu 28-Oct-2021 10:40 | Expiry : 28OCT2021 | Futures Price: 509.2 | Lot Size: 1500 | IV: 50.42"
  const parts = firstline.split("|").map((p) => p.trim());

  const result = {
    time: null,
    expiry: null,
    futuresPrice: null,
    lotSize: null,
    iv: null,
  };

  for (const part of parts) {
    const [rawKey, rawValue] = part.split(":").map((s) => s?.trim());
    if (!rawKey || rawValue === undefined) continue;

    const key = rawKey.toLowerCase();

    if (key === "time") {
      result.time = part.substring(part.indexOf(":") + 1).trim();
    } else if (key === "expiry") {
      result.expiry = rawValue;
    } else if (key === "futures price") {
      result.futuresPrice = Number(rawValue);
    } else if (key === "lot size") {
      result.lotSize = Number(rawValue);
    } else if (key === "iv") {
      result.iv = Number(rawValue);
    }
  }

  return result;
}