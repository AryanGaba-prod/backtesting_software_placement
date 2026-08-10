// -----------------------------------------------------------------------
// helper/OptionsCalc.js
// Single source of truth for ALL options-strategy math.
// -----------------------------------------------------------------------

export const DEFAULT_LOT_SIZE = 750;

export const fmt = (n, decimals = 2) => {
  if (n === Infinity || n === -Infinity) return "Unlimited";
  if (n === null || n === undefined || Number.isNaN(n)) return "0.00";
  return Number(n).toFixed(decimals);
};

export const fmtSigned = (n, decimals = 2) => {
  if (n === Infinity || n === -Infinity) return "Unlimited";
  const v = Number(n) || 0;
  const s = v >= 0 ? "+" : "";
  return `${s}${v.toFixed(decimals)}`;
};

export const dirSign = (type) => (type === "SELL" ? -1 : 1);

export const legLTP = (leg) =>
  leg.option === "CE" ? Number(leg.data.CallLTP) : Number(leg.data.PutLTP);

export const legIV = (leg) =>
  leg.option === "CE" ? Number(leg.data.CallIV) : Number(leg.data.PutIV);

export const legQty = (leg) =>
  (leg.lots || 1) * (leg.lotSize || DEFAULT_LOT_SIZE);

/** Raw greek value straight from feed data — may be 0 due to a stale/untraded quote */
export const legGreekRaw = (leg, greek) =>
  Number(leg.data[`${leg.option === "CE" ? "Call" : "Put"}${greek}`]) || 0;

export const isLegGreekStale = (leg) => legIV(leg) === 0;

export const legGreek = (leg, greek) => legGreekRaw(leg, greek);

/** Calculates PnL handling live running positions and absolute closed out fixed profiles */
export const legPnL = (leg) => {
  const isClosed = leg.exitPrice && Number(leg.exitPrice) > 0;
  const current = isClosed ? Number(leg.exitPrice) : legLTP(leg);
  const entry = Number(leg.entryPrice ?? current);
  return (current - entry) * legQty(leg) * dirSign(leg.type);
};

export const isLegClosed = (leg) =>
  !!(leg.exitPrice && Number(leg.exitPrice) > 0);

export const splitLegs = (legs) => {
  const openLegs = [];
  const closedLegs = [];
  for (const leg of legs) {
    (isLegClosed(leg) ? closedLegs : openLegs).push(leg);
  }
  return { openLegs, closedLegs };
};

export const realizedPnL = (closedLegs) =>
  closedLegs.reduce((sum, leg) => sum + legPnL(leg), 0);

export const legGreekContribution = (leg, greek) => {
  const isClosed = leg.exitPrice && Number(leg.exitPrice) > 0;
  // If the trade is closed, its live greek risk contributions drop to absolute zero
  if (isClosed) return 0;
  return legGreek(leg, greek) * dirSign(leg.type);
};

export const legIntrinsicAt = (leg, S) => {
  const strike = Number(leg.data.StrikePrice);
  return leg.option === "CE" ? Math.max(S - strike, 0) : Math.max(strike - S, 0);
};

export const legExpiryPnLAt = (leg, S) => {
  const premium = Number(leg.entryPrice ?? legLTP(leg));
  const intrinsic = legIntrinsicAt(leg, S);
  return dirSign(leg.type) * (intrinsic - premium) * legQty(leg);
};

/** Compute strategy running sums solely focused on aggregate net PnL and Delta */
export function computeTotals(legs) {
  let pnl = 0, delta = 0;
  for (const leg of legs) {
    pnl += legPnL(leg);
    delta += legGreekContribution(leg, "Delta");
  }
  return { pnl, delta };
}

/** True if ANY open leg in the strategy has a stale/unpopulated greek */
export function hasStaleGreeks(legs) {
  return legs.filter(leg => !(leg.exitPrice && Number(leg.exitPrice) > 0)).some(isLegGreekStale);
}

function portfolioPnLAt(legs, S) {
  let total = 0;
  for (const leg of legs) total += legExpiryPnLAt(leg, S);
  return total;
}

function slopeAtInfinity(legs) {
  let slope = 0;
  for (const leg of legs) {
    if (leg.option === "CE") slope += dirSign(leg.type) * legQty(leg);
  }
  return slope;
}

const round2 = (n) => Math.round(n * 100) / 100;

/** Max profit / max loss / breakevens — computed EXACTLY at the kink points */
// export function calculatePayoff(legs, spot) {
//   if (!Array.isArray(legs) || legs.length === 0 || !spot) {
//     return {
//       maxProfit: null,
//       maxLoss: null,
//       maxProfitUnlimited: false,
//       maxLossUnlimited: false,
//       breakEvens: [],
//       currentSpotPrice: spot || null,
//     };
//   }

//   const strikes = [...new Set(legs.map((l) => Number(l.data.StrikePrice)))].sort(
//     (a, b) => a - b
//   );
//   const candidates = [0, ...strikes];

//   const slopeInf = slopeAtInfinity(legs);
//   const maxProfitUnlimited = slopeInf > 0;
//   const maxLossUnlimited = slopeInf < 0;

//   const values = candidates.map((S) => ({ S, pnl: portfolioPnLAt(legs, S) }));

//   let maxProfit = Math.max(...values.map((v) => v.pnl));
//   let maxLoss = Math.min(...values.map((v) => v.pnl));

//   if (maxProfitUnlimited) maxProfit = Infinity;
//   if (maxLossUnlimited) maxLoss = -Infinity;

//   const breakEvens = [];
//   for (let i = 0; i < candidates.length; i++) {
//     const S0 = candidates[i];
//     const pnl0 = portfolioPnLAt(legs, S0);
//     const isLast = i === candidates.length - 1;

//     if (isLast) {
//       if (slopeInf !== 0) {
//         const root = S0 - pnl0 / slopeInf;
//         if (root > S0) breakEvens.push(round2(root));
//       } else if (pnl0 === 0) {
//         breakEvens.push(round2(S0));
//       }
//       continue;
//     }

//     const S1 = candidates[i + 1];
//     const pnl1 = portfolioPnLAt(legs, S1);

//     if (pnl0 === 0) {
//       breakEvens.push(round2(S0));
//     } else if ((pnl0 < 0 && pnl1 > 0) || (pnl0 > 0 && pnl1 < 0)) {
//       const t = -pnl0 / (pnl1 - pnl0);
//       breakEvens.push(round2(S0 + t * (S1 - S0)));
//     }
//   }

//   const uniqueBreakEvens = [...new Set(breakEvens)].sort((a, b) => a - b);

//   return {
//     maxProfit,
//     maxLoss,
//     maxProfitUnlimited,
//     maxLossUnlimited,
//     breakEvens: uniqueBreakEvens,
//     currentSpotPrice: spot,
//   };
// }

export function calculatePayoff(legs, spot) {
  if (!Array.isArray(legs) || legs.length === 0 || !spot) {
    return {
      maxProfit: null,
      maxLoss: null,
      maxProfitUnlimited: false,
      maxLossUnlimited: false,
      breakEvens: [],
      currentSpotPrice: spot || null,
    };
  }

  const { openLegs, closedLegs } = splitLegs(legs);
  const fixedPnL = realizedPnL(closedLegs);

  // No open legs left — payoff is just the locked-in realized PnL, flat forever
  if (openLegs.length === 0) {
    return {
      maxProfit: fixedPnL,
      maxLoss: fixedPnL,
      maxProfitUnlimited: false,
      maxLossUnlimited: false,
      breakEvens: [],
      currentSpotPrice: spot,
    };
  }

  const strikes = [...new Set(openLegs.map((l) => Number(l.data.StrikePrice)))].sort(
    (a, b) => a - b
  );
  const candidates = [0, ...strikes];

  const slopeInf = slopeAtInfinity(openLegs);
  const maxProfitUnlimited = slopeInf > 0;
  const maxLossUnlimited = slopeInf < 0;

  const values = candidates.map((S) => ({
    S,
    pnl: portfolioPnLAt(openLegs, S) + fixedPnL,
  }));

  let maxProfit = Math.max(...values.map((v) => v.pnl));
  let maxLoss = Math.min(...values.map((v) => v.pnl));

  if (maxProfitUnlimited) maxProfit = Infinity;
  if (maxLossUnlimited) maxLoss = -Infinity;

  const breakEvens = [];
  for (let i = 0; i < candidates.length; i++) {
    const S0 = candidates[i];
    const pnl0 = portfolioPnLAt(openLegs, S0) + fixedPnL;
    const isLast = i === candidates.length - 1;

    if (isLast) {
      if (slopeInf !== 0) {
        const root = S0 - pnl0 / slopeInf;
        if (root > S0) breakEvens.push(round2(root));
      } else if (pnl0 === 0) {
        breakEvens.push(round2(S0));
      }
      continue;
    }

    const S1 = candidates[i + 1];
    const pnl1 = portfolioPnLAt(openLegs, S1) + fixedPnL;

    if (pnl0 === 0) {
      breakEvens.push(round2(S0));
    } else if ((pnl0 < 0 && pnl1 > 0) || (pnl0 > 0 && pnl1 < 0)) {
      const t = -pnl0 / (pnl1 - pnl0);
      breakEvens.push(round2(S0 + t * (S1 - S0)));
    }
  }

  const uniqueBreakEvens = [...new Set(breakEvens)].sort((a, b) => a - b);

  return {
    maxProfit,
    maxLoss,
    maxProfitUnlimited,
    maxLossUnlimited,
    breakEvens: uniqueBreakEvens,
    currentSpotPrice: spot,
  };
}

// export function buildPayoffSeries(legs, spot, steps = 400) {
//   if (!Array.isArray(legs) || legs.length === 0 || !spot) return [];

//   const strikes = legs.map((l) => Number(l.data.StrikePrice));
//   const minStrike = Math.min(...strikes);
//   const maxStrike = Math.max(...strikes);
//   const maxDistance = Math.max(
//     Math.abs(spot - minStrike),
//     Math.abs(spot - maxStrike),
//     spot * 0.05
//   );
//   const halfSpan = maxDistance * 1.5;
//   const minPrice = Math.max(0, Math.floor(spot - halfSpan));
//   const maxPrice = Math.ceil(spot + halfSpan);

//   const gridSet = new Set();
//   for (let i = 0; i <= steps; i++) {
//     gridSet.add(Math.round(minPrice + ((maxPrice - minPrice) * i) / steps));
//   }
//   for (const k of strikes) {
//     if (k >= minPrice && k <= maxPrice) gridSet.add(Math.round(k));
//   }
//   const grid = [...gridSet].sort((a, b) => a - b);

//   return grid.map((price) => {
//     let pnl = 0;
//     for (const leg of legs) pnl += legExpiryPnLAt(leg, price);
//     return { price, profit: Math.round(pnl) };
//   });
// }

export function buildPayoffSeries(legs, spot, steps = 400) {
  if (!Array.isArray(legs) || legs.length === 0 || !spot) return [];

  const { openLegs, closedLegs } = splitLegs(legs);
  const fixedPnL = realizedPnL(closedLegs);

  // Nothing left open — flat line at the realized PnL level
  if (openLegs.length === 0) {
    const flatSpan = spot * 0.1;
    const minPrice = Math.max(0, Math.floor(spot - flatSpan));
    const maxPrice = Math.ceil(spot + flatSpan);
    const out = [];
    for (let i = 0; i <= steps; i++) {
      const price = Math.round(minPrice + ((maxPrice - minPrice) * i) / steps);
      out.push({ price, profit: Math.round(fixedPnL) });
    }
    return out;
  }

  const strikes = openLegs.map((l) => Number(l.data.StrikePrice));
  const minStrike = Math.min(...strikes);
  const maxStrike = Math.max(...strikes);
  const maxDistance = Math.max(
    Math.abs(spot - minStrike),
    Math.abs(spot - maxStrike),
    spot * 0.05
  );
  const halfSpan = maxDistance * 1.5;
  const minPrice = Math.max(0, Math.floor(spot - halfSpan));
  const maxPrice = Math.ceil(spot + halfSpan);

  const gridSet = new Set();
  for (let i = 0; i <= steps; i++) {
    gridSet.add(Math.round(minPrice + ((maxPrice - minPrice) * i) / steps));
  }
  for (const k of strikes) {
    if (k >= minPrice && k <= maxPrice) gridSet.add(Math.round(k));
  }
  const grid = [...gridSet].sort((a, b) => a - b);

  return grid.map((price) => {
    let pnl = fixedPnL;
    for (const leg of openLegs) pnl += legExpiryPnLAt(leg, price);
    return { price, profit: Math.round(pnl) };
  });
}

export function findBreakevens(series) {
  const points = [];
  for (let i = 1; i < series.length; i++) {
    const a = series[i - 1];
    const b = series[i];
    if ((a.profit <= 0 && b.profit > 0) || (a.profit >= 0 && b.profit < 0)) {
      if (a.profit === b.profit) continue;
      const t = Math.abs(a.profit) / (Math.abs(a.profit) + Math.abs(b.profit));
      const rounded = Math.round(a.price + t * (b.price - a.price));
      if (!points.includes(rounded)) points.push(rounded);
    }
  }
  return points;
}

export function yearsToExpiry(expiryDate) {
  if (!expiryDate) return null;
  const expiry = new Date(expiryDate).getTime();
  const now = Date.now();
  const diffMs = expiry - now;
  if (diffMs <= 0) return 1 / (365 * 24);
  return diffMs / (365 * 24 * 60 * 60 * 1000);
}

// export function atmIV(legs, spot) {
//   if (!legs.length) return null;
//   let closestStrike = Number(legs[0].data.StrikePrice);
//   let bestDiff = Infinity;
//   for (const leg of legs) {
//     const strike = Number(leg.data.StrikePrice);
//     const diff = Math.abs(strike - spot);
//     if (diff < bestDiff) {
//       bestDiff = diff;
//       closestStrike = strike;
//     }
//   }
//   const ivs = legs
//     .filter((l) => Number(l.data.StrikePrice) === closestStrike)
//     .map(legIV)
//     .filter((v) => Number.isFinite(v) && v > 0);
//   if (!ivs.length) return null;
//   return ivs.reduce((a, b) => a + b, 0) / ivs.length;
// }

export function atmIV(legs, spot) {
  const { openLegs } = splitLegs(legs);
  if (!openLegs.length) return null;
  let closestStrike = Number(openLegs[0].data.StrikePrice);
  let bestDiff = Infinity;
  for (const leg of openLegs) {
    const strike = Number(leg.data.StrikePrice);
    const diff = Math.abs(strike - spot);
    if (diff < bestDiff) {
      bestDiff = diff;
      closestStrike = strike;
    }
  }
  const ivs = openLegs
    .filter((l) => Number(l.data.StrikePrice) === closestStrike)
    .map(legIV)
    .filter((v) => Number.isFinite(v) && v > 0);
  if (!ivs.length) return null;
  return ivs.reduce((a, b) => a + b, 0) / ivs.length;
}

export function lognormalDensity(S, S0, ivPct, T, r = 0) {
  if (!(S > 0) || !(S0 > 0) || !(ivPct > 0) || !(T > 0)) return 0;
  const sigma = ivPct / 100;
  const variance = sigma * sigma * T;
  const mu = (r - 0.5 * sigma * sigma) * T;
  const z = Math.log(S / S0) - mu;
  const coeff = 1 / (S * sigma * Math.sqrt(2 * Math.PI * T));
  return coeff * Math.exp(-(z * z) / (2 * variance));
}

export function buildProbabilitySeries(legs, spot, expiryDate, minPrice, maxPrice, steps = 400) {
  const T = yearsToExpiry(expiryDate);
  const iv = atmIV(legs, spot);
  if (!T || !iv) return { series: [], maxDensity: 0, iv: null, T: null };

  const series = [];
  let maxDensity = 0;
  for (let i = 0; i <= steps; i++) {
    const price = minPrice + ((maxPrice - minPrice) * i) / steps;
    const density = lognormalDensity(price, spot, iv, T);
    if (density > maxDensity) maxDensity = density;
    series.push({ price: Math.round(price), density });
  }
  return { series, maxDensity, iv, T };
}