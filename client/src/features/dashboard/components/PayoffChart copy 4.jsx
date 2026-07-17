// components/dashboard/PayoffChart.jsx
//
// Now driven entirely by the LIVE legs coming from StrategyBuilder
// (same array, same shape as legsData: { type: "BUY"|"SELL", option:
// "CE"|"PE", data: rowSnapshot, entryPrice, lots, lotSize }) and the
// live `spot` StrategyBuilder computes.
//
// The payoff curve is a real expiry-payoff calculation (intrinsic
// value per leg swept across a price range, minus entry premium),
// mirroring the exact math StrategyBuilder's calculatePayoff() uses
// for Max Profit / Max Loss / Breakevens — so the chart, the metric
// pills, and this component always agree with each other. There is
// no more dummy/simulated pricing model: LTP, greeks and P&L shown
// here are the real live values snapshotted onto each leg.
import React, { useMemo, useState } from "react";
import {
  Box,
  Typography,
  Tabs,
  Tab,
  Switch,
  Stack,
  Divider,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
} from "@mui/material";
import { Info } from "lucide-react";
import {
  ComposedChart,
  Area,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
  ReferenceArea,
  ResponsiveContainer,
} from "recharts";
import { COLORS } from "../../../constant";

/* ────────────────────────────────────────────────────────────
   Palette — falls back to the dashboard's dark quant theme
   if a key isn't defined in the shared COLORS constant yet.
──────────────────────────────────────────────────────────── */
const PALETTE = {
  card: COLORS.CONTAINER_BOX_BG_COLOR || "rgba(10, 15, 30, 0.7)",
  panel: "rgba(255, 255, 255, 0.015)",
  border: "rgba(241, 245, 249, 0.06)",
  borderStrong: "rgba(148, 163, 184, 0.16)",
  gridLine: "rgba(148, 163, 184, 0.08)",
  textPrimary: "#F1F5F9",
  textSecondary: "#64748B",
  textMuted: "#475569",
  profit: "#00C896",
  loss: "#F87171",
  probability: "#3B82F6",
  spotLine: "#22C55E",
  accent: "#00C896",
};

const DEFAULT_LOT_SIZE = 75;
const SIGMA_STEPS = [-0.03, -0.015, 0.015, 0.03];

/* ────────────────────────────────────────────────────────────
   Leg helpers — mirror StrategyBuilder.jsx exactly (same raw
   leg shape) so the two components never disagree on numbers.
──────────────────────────────────────────────────────────── */
const dirSign = (type) => (type === "SELL" ? -1 : 1);

const legLTP = (leg) =>
  leg.option === "CE" ? Number(leg.data.CallLTP) : Number(leg.data.PutLTP);

const legGreek = (leg, greek) =>
  Number(leg.data[`${leg.option === "CE" ? "Call" : "Put"}${greek}`]) || 0;

const legQty = (leg) => (leg.lots || 1) * (leg.lotSize || DEFAULT_LOT_SIZE);

const legPnL = (leg) => {
  const current = legLTP(leg);
  const entry = Number(leg.entryPrice ?? current);
  return (current - entry) * legQty(leg) * dirSign(leg.type);
};

const legGreekContribution = (leg, greek) =>
  legGreek(leg, greek) * legQty(leg) * dirSign(leg.type);

/* Normalize a raw StrategyBuilder leg into the flat shape this
   component's table/badge rendering wants. */
function normalizeLeg(leg, idx) {
  const strike = Number(leg.data.StrikePrice);
  const entryPremium = Number(leg.entryPrice ?? legLTP(leg));
  const ltp = legLTP(leg);
  const qty = legQty(leg);

  return {
    id: leg.id ?? `${strike}-${leg.option}-${leg.type}-${idx}`,
    type: leg.option, // "CE" | "PE"
    side: leg.type === "SELL" ? "S" : "B",
    strike,
    qty,
    entryPremium,
    ltp,
    pnl: +legPnL(leg).toFixed(2),
    delta: +legGreekContribution(leg, "Delta").toFixed(2),
    gamma: +legGreekContribution(leg, "Gamma").toFixed(4),
    theta: +legGreekContribution(leg, "Theta").toFixed(2),
    vega: +legGreekContribution(leg, "Vega").toFixed(2),
  };
}

/* Real expiry-payoff curve, swept across a price range centered on
   the live spot. Same intrinsic-value math as StrategyBuilder's
   calculatePayoff(), just also emitting the faint probability
   overlay used by the chart. */
function buildPayoffSeries(legs, spot) {
  if (!legs.length || !spot) return [];

  const strikes = legs.map((l) => l.strike);
  const minStrike = Math.min(...strikes);
  const maxStrike = Math.max(...strikes);
  const maxDistance = Math.max(
    Math.abs(spot - minStrike),
    Math.abs(spot - maxStrike),
    spot * 0.05,
  );
  const halfSpan = maxDistance * 1.3;
  const minPrice = Math.floor(spot - halfSpan);
  const maxPrice = Math.ceil(spot + halfSpan);
  const steps = 90;
  const sigma = Math.max(1, (maxPrice - minPrice) / 6);

  const data = [];
  for (let i = 0; i <= steps; i++) {
    const price = minPrice + ((maxPrice - minPrice) * i) / steps;
    let pnl = 0;

    for (const leg of legs) {
      const intrinsic =
        leg.type === "CE"
          ? Math.max(price - leg.strike, 0)
          : Math.max(leg.strike - price, 0);
      const mult = leg.side === "B" ? 1 : -1;
      pnl += mult * (intrinsic - leg.entryPremium) * leg.qty;
    }

    // Faint "probability weight" overlay, centered on live spot.
    const peak = 8700;
    const base = 3200;
    const probability =
      base + (peak - base) * Math.exp(-((price - spot) ** 2) / (2 * sigma * sigma));

    data.push({
      price: Math.round(price),
      profit: Math.round(pnl),
      probability: Math.round(probability),
    });
  }
  return data;
}

/* Linear-interpolated zero-crossings of the payoff series, for
   displaying live breakeven points under the chart. */
function findBreakevens(series) {
  const points = [];
  for (let i = 1; i < series.length; i++) {
    const a = series[i - 1];
    const b = series[i];
    if ((a.profit <= 0 && b.profit > 0) || (a.profit >= 0 && b.profit < 0)) {
      const t = Math.abs(a.profit) / (Math.abs(a.profit) + Math.abs(b.profit));
      points.push(Math.round(a.price + t * (b.price - a.price)));
    }
  }
  return points;
}

function CustomTooltip({ active, payload, label, spot }) {
  if (!active || !payload?.length) return null;
  const profit = payload.find((p) => p.dataKey === "profit")?.value;
  const isProfit = profit >= 0;
  const change = spot != null ? label - spot : null;
  const isUp = change >= 0;
  return (
    <Box
      sx={{
        background: "rgba(2, 4, 8, 0.95)",
        border: `1px solid ${PALETTE.border}`,
        borderRadius: "8px",
        px: 1.75,
        py: 1.25,
        boxShadow: "0 10px 30px rgba(0,0,0,0.5)",
      }}
    >
      <Typography sx={{ color: PALETTE.textSecondary, fontSize: "0.7rem", mb: 0.5 }}>
        Underlying · ₹{label?.toLocaleString("en-IN")}
      </Typography>
      {change != null && (
        <Typography sx={{ color: isUp ? PALETTE.profit : PALETTE.loss, fontSize: "0.72rem", fontWeight: 600, mb: 0.5 }}>
          {isUp ? "+" : ""}
          {change.toLocaleString("en-IN")} from spot
        </Typography>
      )}
      <Typography sx={{ color: isProfit ? PALETTE.profit : PALETTE.loss, fontWeight: 700, fontSize: "0.85rem" }}>
        {isProfit ? "+" : ""}₹{profit?.toLocaleString("en-IN")} P&amp;L
      </Typography>
    </Box>
  );
}

/* Small reusable "leg badge" — S/B pill + option label, styled to
   match the buy/sell colouring used across the platform. */
function LegBadge({ leg }) {
  const isSell = leg.side === "S";
  return (
    <Stack direction="row" alignItems="center" spacing={1}>
      <Box
        sx={{
          width: 20,
          height: 20,
          borderRadius: "5px",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: "0.65rem",
          fontWeight: 800,
          color: isSell ? "#F87171" : "#00C896",
          background: isSell ? "rgba(248,113,113,0.12)" : "rgba(0,200,150,0.12)",
          border: `1px solid ${isSell ? "rgba(248,113,113,0.3)" : "rgba(0,200,150,0.3)"}`,
        }}
      >
        {leg.side}
      </Box>
      <Typography sx={{ fontSize: "0.82rem", color: PALETTE.textPrimary, fontWeight: 600 }}>
        {leg.strike} {leg.type}
      </Typography>
    </Stack>
  );
}

const cellSx = { borderColor: PALETTE.border, color: PALETTE.textPrimary, fontSize: "0.8rem", py: 1.1 };
const headCellSx = { ...cellSx, color: PALETTE.textSecondary, fontSize: "0.72rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.04em" };

/**
 * @param {String} symbol   Underlying label, e.g. "NIFTY".
 * @param {Array} legs      RAW legs in StrategyBuilder's shape:
 *                          { type: "BUY"|"SELL", option: "CE"|"PE",
 *                            data: rowSnapshot, entryPrice, lots, lotSize }
 *                          Pass the exact same `legs` StrategyBuilder
 *                          builds — this component re-derives its own
 *                          numbers from it, so both stay in sync on
 *                          every tick.
 * @param {Number} spot     Live underlying spot (same value fed into
 *                          StrategyBuilder's calculatePayoff).
 */
export default function PayoffChart({ symbol = "NIFTY", legs = [], spot }) {
  const [tab, setTab] = useState(0);
  const [viewMode, setViewMode] = useState(false); // false = SPOT, true = FUTURES

  const legMetrics = useMemo(
    () => legs.map((leg, idx) => normalizeLeg(leg, idx)),
    [legs],
  );

  const aggregate = useMemo(
    () =>
      legMetrics.reduce(
        (acc, l) => ({
          delta: acc.delta + l.delta,
          gamma: acc.gamma + l.gamma,
          theta: acc.theta + l.theta,
          vega: acc.vega + l.vega,
          pnl: acc.pnl + l.pnl,
        }),
        { delta: 0, gamma: 0, theta: 0, vega: 0, pnl: 0 },
      ),
    [legMetrics],
  );

  const series = useMemo(() => buildPayoffSeries(legMetrics, spot), [legMetrics, spot]);
  const breakevens = useMemo(() => findBreakevens(series), [series]);

  const hasData = series.length > 0 && Number.isFinite(spot) && spot > 0;
  const min = hasData ? series[0].price : 0;
  const max = hasData ? series[series.length - 1].price : 0;

  // Split the fill/stroke gradient exactly where the curve crosses zero.
  const firstCrossIdx = hasData
    ? series.findIndex((p, i) => i > 0 && Math.sign(series[i - 1].profit) !== Math.sign(p.profit))
    : -1;
  const gradientOffset =
    hasData && firstCrossIdx > -1
      ? Math.min(1, Math.max(0, (series[firstCrossIdx].price - min) / (max - min)))
      : 0.5;

  const sigmaBands = hasData
    ? SIGMA_STEPS.map((pct, i) => ({
        label: ["-2σ", "-1σ", "+1σ", "+2σ"][i],
        price: Math.round(spot * (1 + pct)),
      }))
    : [];

  return (
    <Box
      sx={{
        mt: 4,
        borderRadius: "16px",
        border: `1px solid ${PALETTE.border}`,
        background: PALETTE.card,
        boxShadow: "0 20px 50px rgba(0, 0, 0, 0.6)",
        backdropFilter: "blur(16px)",
        overflow: "hidden",
      }}
    >
      {/* ── Header: tabs ── */}
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: 1,
          px: { xs: 2, md: 3 },
          pt: 1,
          borderBottom: `1px solid ${PALETTE.border}`,
        }}
      >
        <Tabs
          value={tab}
          onChange={(_, v) => setTab(v)}
          variant="scrollable"
          scrollButtons={false}
          TabIndicatorProps={{ style: { background: PALETTE.profit, height: 2 } }}
          sx={{
            minHeight: "44px",
            "& .MuiTab-root": {
              minHeight: "44px",
              minWidth: "auto",
              px: { xs: 1.25, sm: 2 },
              textTransform: "none",
              fontWeight: 600,
              fontSize: { xs: "0.78rem", sm: "0.85rem" },
              color: PALETTE.textSecondary,
              "&.Mui-selected": { color: PALETTE.textPrimary },
            },
          }}
        >
          <Tab label="Payoff Chart" />
          <Tab label="Greeks" />
          <Tab label="P&L" />
        </Tabs>

        <Stack direction="row" alignItems="center" spacing={1}>
          <Typography sx={{ fontSize: "0.75rem", color: !viewMode ? PALETTE.textPrimary : PALETTE.textMuted, fontWeight: 600 }}>
            SPOT
          </Typography>
          <Switch
            size="small"
            checked={viewMode}
            onChange={(e) => setViewMode(e.target.checked)}
            sx={{
              "& .MuiSwitch-thumb": { backgroundColor: PALETTE.profit },
              "& .MuiSwitch-track": { backgroundColor: "rgba(148,163,184,0.3)" },
            }}
          />
          <Typography sx={{ fontSize: "0.75rem", color: viewMode ? PALETTE.textPrimary : PALETTE.textMuted, fontWeight: 600 }}>
            FUTURES
          </Typography>
        </Stack>
      </Box>

      {/* ── Symbol + live spot ── */}
      <Box sx={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", flexWrap: "wrap", gap: 1, px: { xs: 2, md: 3 }, pt: 2.5 }}>
        <Stack direction="row" alignItems="baseline" spacing={1.5}>
          <Typography sx={{ fontWeight: 700, fontSize: "1.05rem", color: PALETTE.textPrimary }}>{symbol}</Typography>
          <Typography sx={{ fontSize: "0.85rem", color: PALETTE.textSecondary }}>
            {viewMode ? "Futures" : "Spot"} ·{" "}
            <span style={{ color: PALETTE.textPrimary, fontWeight: 700 }}>
              {hasData ? `₹${Number(spot).toLocaleString("en-IN")}` : "—"}
            </span>
          </Typography>
        </Stack>
        {breakevens.length > 0 && (
          <Typography sx={{ fontSize: "0.75rem", color: PALETTE.textSecondary }}>
            Breakeven{breakevens.length > 1 ? "s" : ""}: <span style={{ color: PALETTE.textPrimary, fontWeight: 700 }}>{breakevens.join(" – ")}</span>
          </Typography>
        )}
      </Box>

      {!hasData ? (
        <Box sx={{ px: { xs: 2, md: 3 }, py: { xs: 6, sm: 8 }, textAlign: "center" }}>
          <Typography sx={{ color: PALETTE.textSecondary, fontSize: "0.85rem" }}>
            Add legs from the Option Chain to see a live payoff chart.
          </Typography>
        </Box>
      ) : (
        <>
          {/* ── Tab content ── */}
          {tab === 0 && (
            <Box sx={{ px: { xs: 1, md: 2 }, pt: 2, height: { xs: 300, sm: 360, md: 400 } }}>
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={series} margin={{ top: 20, right: 20, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="payoffFill" x1="0" y1="0" x2="1" y2="0">
                      <stop offset={gradientOffset} stopColor={PALETTE.profit} stopOpacity={0.35} />
                      <stop offset={gradientOffset} stopColor={PALETTE.loss} stopOpacity={0.25} />
                    </linearGradient>
                    <linearGradient id="payoffStroke" x1="0" y1="0" x2="1" y2="0">
                      <stop offset={gradientOffset} stopColor={PALETTE.profit} />
                      <stop offset={gradientOffset} stopColor={PALETTE.loss} />
                    </linearGradient>
                  </defs>

                  <CartesianGrid stroke={PALETTE.gridLine} vertical={false} />

                  {sigmaBands.map((band) => (
                    <ReferenceLine
                      key={band.label}
                      x={band.price}
                      stroke="rgba(148,163,184,0.15)"
                      strokeDasharray="2 2"
                      label={{ value: band.label, position: "top", fill: PALETTE.textSecondary, fontSize: 11 }}
                    />
                  ))}

                  <ReferenceArea x1={sigmaBands[1].price} x2={sigmaBands[2].price} strokeOpacity={0} fill="#94A3B8" fillOpacity={0.03} />

                  <XAxis
                    dataKey="price"
                    type="number"
                    domain={[min, max]}
                    tick={{ fill: PALETTE.textSecondary, fontSize: 11 }}
                    axisLine={{ stroke: PALETTE.border }}
                    tickLine={false}
                    label={{ value: "Underlying Price", position: "insideBottom", offset: -4, fill: PALETTE.textSecondary, fontSize: 12 }}
                  />
                  <YAxis
                    tick={{ fill: PALETTE.textSecondary, fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(v) => v.toLocaleString("en-IN")}
                    label={{ value: "Profit / Loss", angle: -90, position: "insideLeft", fill: PALETTE.textSecondary, fontSize: 12 }}
                  />
                  <Tooltip
                    content={<CustomTooltip spot={spot} />}
                    isAnimationActive={false}
                    cursor={{ stroke: PALETTE.textSecondary, strokeDasharray: "3 3" }}
                  />

                  <ReferenceLine y={0} stroke="rgba(148,163,184,0.3)" />
                  <ReferenceLine
                    x={spot}
                    stroke={PALETTE.spotLine}
                    strokeDasharray="4 4"
                    label={{ value: Number(spot).toLocaleString("en-IN"), position: "top", fill: PALETTE.spotLine, fontSize: 11, fontWeight: 700 }}
                  />

                  <Area
                    type="monotone"
                    dataKey="profit"
                    stroke="url(#payoffStroke)"
                    strokeWidth={2}
                    fill="url(#payoffFill)"
                    dot={false}
                    activeDot={{ r: 5, strokeWidth: 2, stroke: PALETTE.textPrimary }}
                    isAnimationActive={false}
                  />
                  <Line type="monotone" dataKey="probability" stroke={PALETTE.probability} strokeWidth={1.5} strokeDasharray="5 4" dot={false} isAnimationActive={false} />
                </ComposedChart>
              </ResponsiveContainer>
            </Box>
          )}

          {tab === 1 && (
            <Box sx={{ px: { xs: 2, md: 3 }, pt: 2.5, pb: 1, overflowX: "auto" }}>
              <Stack direction="row" alignItems="center" spacing={0.75} sx={{ mb: 1.5 }}>
                <Info size={13} color={PALETTE.textSecondary} />
                <Typography sx={{ fontSize: "0.72rem", color: PALETTE.textSecondary }}>
                  Live greeks, from the current Option Chain snapshot.
                </Typography>
              </Stack>
              <Table size="small" sx={{ minWidth: 560 }}>
                <TableHead>
                  <TableRow>
                    <TableCell sx={headCellSx}>Leg</TableCell>
                    <TableCell sx={headCellSx} align="right">LTP</TableCell>
                    <TableCell sx={headCellSx} align="right">Delta</TableCell>
                    <TableCell sx={headCellSx} align="right">Gamma</TableCell>
                    <TableCell sx={headCellSx} align="right">Theta</TableCell>
                    <TableCell sx={headCellSx} align="right">Vega</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {legMetrics.map((leg) => (
                    <TableRow key={leg.id}>
                      <TableCell sx={cellSx}>
                        <LegBadge leg={leg} />
                      </TableCell>
                      <TableCell sx={cellSx} align="right">₹{leg.ltp.toFixed(2)}</TableCell>
                      <TableCell sx={cellSx} align="right">{leg.delta.toFixed(2)}</TableCell>
                      <TableCell sx={cellSx} align="right">{leg.gamma.toFixed(4)}</TableCell>
                      <TableCell sx={cellSx} align="right">{leg.theta.toFixed(2)}</TableCell>
                      <TableCell sx={cellSx} align="right">{leg.vega.toFixed(2)}</TableCell>
                    </TableRow>
                  ))}
                  <TableRow>
                    <TableCell sx={{ ...cellSx, borderBottom: "none", fontWeight: 800 }}>Portfolio</TableCell>
                    <TableCell sx={{ ...cellSx, borderBottom: "none" }} align="right" />
                    <TableCell sx={{ ...cellSx, borderBottom: "none", fontWeight: 800 }} align="right">{aggregate.delta.toFixed(2)}</TableCell>
                    <TableCell sx={{ ...cellSx, borderBottom: "none", fontWeight: 800 }} align="right">{aggregate.gamma.toFixed(4)}</TableCell>
                    <TableCell sx={{ ...cellSx, borderBottom: "none", fontWeight: 800 }} align="right">{aggregate.theta.toFixed(2)}</TableCell>
                    <TableCell sx={{ ...cellSx, borderBottom: "none", fontWeight: 800 }} align="right">{aggregate.vega.toFixed(2)}</TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </Box>
          )}

          {tab === 2 && (
            <Box sx={{ px: { xs: 2, md: 3 }, pt: 2.5, pb: 1, overflowX: "auto" }}>
              <Table size="small" sx={{ minWidth: 480 }}>
                <TableHead>
                  <TableRow>
                    <TableCell sx={headCellSx}>Leg</TableCell>
                    <TableCell sx={headCellSx} align="right">Qty</TableCell>
                    <TableCell sx={headCellSx} align="right">Entry</TableCell>
                    <TableCell sx={headCellSx} align="right">LTP</TableCell>
                    <TableCell sx={headCellSx} align="right">P&amp;L</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {legMetrics.map((leg) => (
                    <TableRow key={leg.id}>
                      <TableCell sx={cellSx}>
                        <LegBadge leg={leg} />
                      </TableCell>
                      <TableCell sx={cellSx} align="right">{leg.qty}</TableCell>
                      <TableCell sx={cellSx} align="right">₹{leg.entryPremium.toFixed(2)}</TableCell>
                      <TableCell sx={cellSx} align="right">₹{leg.ltp.toFixed(2)}</TableCell>
                      <TableCell sx={{ ...cellSx, fontWeight: 700, color: leg.pnl >= 0 ? PALETTE.profit : PALETTE.loss }} align="right">
                        {leg.pnl >= 0 ? "+" : ""}₹{leg.pnl.toLocaleString("en-IN")}
                      </TableCell>
                    </TableRow>
                  ))}
                  <TableRow>
                    <TableCell sx={{ ...cellSx, borderBottom: "none", fontWeight: 800 }}>Total</TableCell>
                    <TableCell sx={{ ...cellSx, borderBottom: "none" }} align="right" />
                    <TableCell sx={{ ...cellSx, borderBottom: "none" }} align="right" />
                    <TableCell sx={{ ...cellSx, borderBottom: "none" }} align="right" />
                    <TableCell sx={{ ...cellSx, borderBottom: "none", fontWeight: 800, color: aggregate.pnl >= 0 ? PALETTE.profit : PALETTE.loss }} align="right">
                      {aggregate.pnl >= 0 ? "+" : ""}₹{aggregate.pnl.toLocaleString("en-IN")}
                    </TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </Box>
          )}

          <Divider sx={{ borderColor: PALETTE.border, mt: 1 }} />

          {/* ── Stats footer — always visible summary regardless of tab ── */}
          <Box sx={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 2, px: { xs: 2, md: 3 }, py: 2 }}>
            <Stack direction="row" spacing={{ xs: 2.5, md: 4 }} flexWrap="wrap">
              {[
                { label: "Positional Delta", value: aggregate.delta.toFixed(2) },
                { label: "Theta", value: aggregate.theta.toFixed(2) },
                { label: "Gamma", value: aggregate.gamma.toFixed(4) },
                { label: "Vega", value: aggregate.vega.toFixed(2) },
              ].map((item) => (
                <Box key={item.label}>
                  <Typography sx={{ fontSize: "0.7rem", color: PALETTE.textSecondary, mb: 0.25 }}>{item.label}</Typography>
                  <Typography sx={{ fontSize: "0.9rem", fontWeight: 700, color: PALETTE.textPrimary }}>{item.value}</Typography>
                </Box>
              ))}
            </Stack>
            <Box sx={{ px: 2, py: 1, borderRadius: "8px", border: `1px solid ${PALETTE.border}`, background: PALETTE.panel }}>
              <Typography sx={{ fontSize: "0.7rem", color: PALETTE.textSecondary, mb: 0.25 }}>Total PNL</Typography>
              <Typography sx={{ fontSize: "0.95rem", fontWeight: 800, color: aggregate.pnl >= 0 ? PALETTE.profit : PALETTE.loss }}>
                {aggregate.pnl >= 0 ? "+" : ""}₹{aggregate.pnl.toLocaleString("en-IN")}
              </Typography>
            </Box>
          </Box>
        </>
      )}
    </Box>
  );
}