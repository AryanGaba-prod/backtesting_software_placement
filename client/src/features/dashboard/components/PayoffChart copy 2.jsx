// components/dashboard/PayoffChart.jsx
import React, { useMemo, useState, useCallback } from "react";
import {
  Box,
  Typography,
  Tabs,
  Tab,
  Switch,
  Stack,
  Divider,
  IconButton,
  Slider,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Tooltip as MuiTooltip,
  Chip,
} from "@mui/material";
import { ChevronLeft, ChevronRight, RotateCcw, Clock3, Info } from "lucide-react";
import {
  ComposedChart,
  BarChart,
  Bar,
  Cell,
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

/* ────────────────────────────────────────────────────────────
   Backtest session clock — 09:15 to 15:30 in 5 minute ticks.
──────────────────────────────────────────────────────────── */
const SESSION_START_MIN = 9 * 60 + 15; // 09:15
const SESSION_END_MIN = 15 * 60 + 30; // 15:30
const STEP_MIN = 5;
const TOTAL_STEPS = (SESSION_END_MIN - SESSION_START_MIN) / STEP_MIN; // 75

function formatClock(stepIndex) {
  const totalMin = SESSION_START_MIN + stepIndex * STEP_MIN;
  const hh = Math.floor(totalMin / 60)
    .toString()
    .padStart(2, "0");
  const mm = (totalMin % 60).toString().padStart(2, "0");
  return `${hh}:${mm}`;
}

/* ────────────────────────────────────────────────────────────
   Dummy strategy legs — mirrors a short-strangle-with-hedge
   (iron-condor style) structure. Swap for the real leg book
   coming back from the backtest engine once it's wired up.
──────────────────────────────────────────────────────────── */
const DEFAULT_LEGS = [
  { id: "L1", type: "CE", strike: 23300, side: "S", qty: 75, entryPremium: 773.55 },
  { id: "L2", type: "CE", strike: 23600, side: "B", qty: 75, entryPremium: 523.55 },
  { id: "L3", type: "PE", strike: 22800, side: "S", qty: 75, entryPremium: 19.25 },
  { id: "L4", type: "PE", strike: 22600, side: "B", qty: 75, entryPremium: 14.1 },
];

const BASE_SPOT = 24035.15;
const PRICE_MIN = 21426;
const PRICE_MAX = 26616;

/* Deterministic "spot path" across the session — small drift + wobble,
   pinned to BASE_SPOT at step 0 so the strategy always opens flat. */
function spotAtStep(step) {
  return BASE_SPOT + 165 * Math.sin(step * 0.11) + step * 0.55;
}

/* Time-decay progress, 0 → 1 across the session, eased so decay
   accelerates going into the close (mirrors real theta behaviour). */
function decayBlend(step) {
  const t = step / TOTAL_STEPS;
  return Math.pow(t, 0.85);
}

/* Core dummy option-pricing model for a single leg at a given
   underlying price + decay stage. Not a real pricing engine —
   just a smooth, internally-consistent stand-in so every number
   on screen (LTP, greeks, PnL) moves together sensibly. */
function priceLeg(price, leg, blend) {
  const moneyness = (price - leg.strike) / price;
  const steepness = 9 + blend * 28; // sharper strike "kink" near expiry
  const rawCallDelta = 1 / (1 + Math.exp(-steepness * moneyness));
  const delta = leg.type === "CE" ? rawCallDelta : rawCallDelta - 1;
  const gammaShape = rawCallDelta * (1 - rawCallDelta); // peaks ATM

  const intrinsic = leg.type === "CE" ? Math.max(price - leg.strike, 0) : Math.max(leg.strike - price, 0);
  const timeValueFactor = Math.max(0, 1 - blend * 0.92); // extrinsic value bleeds out
  // Extrinsic value baked into the leg at entry (t=0), priced off the
  // strategy's opening spot so LTP === entryPremium exactly at step 0.
  const entryIntrinsic = leg.type === "CE" ? Math.max(BASE_SPOT - leg.strike, 0) : Math.max(leg.strike - BASE_SPOT, 0);
  const baseExtrinsic = Math.max(leg.entryPremium - entryIntrinsic, 0);
  const ltp = +(intrinsic + baseExtrinsic * timeValueFactor).toFixed(2);

  const gamma = +(gammaShape * (0.00035 + blend * 0.0009)).toFixed(5);
  const theta = -+(leg.entryPremium * (0.012 + blend * 0.055) * (0.35 + gammaShape * 3)).toFixed(2);
  const vega = +(leg.entryPremium * 0.16 * (1 - blend * 0.78) * (0.45 + gammaShape * 2.2)).toFixed(2);

  return { ltp, delta, gamma, theta, vega, intrinsic };
}

/* Portfolio-level payoff curve across a price sweep, at a given decay stage. */
function buildPayoffSeries(legs, blend) {
  const steps = 90;
  const data = [];
  for (let i = 0; i <= steps; i++) {
    const price = PRICE_MIN + ((PRICE_MAX - PRICE_MIN) * i) / steps;
    let pnl = 0;
    legs.forEach((leg) => {
      const { ltp } = priceLeg(price, leg, blend);
      const mult = leg.side === "B" ? 1 : -1;
      pnl += mult * (ltp - leg.entryPremium) * leg.qty;
    });
    // Faint "probability weight" overlay — narrows as time decays.
    const peak = 8700 * (1 - blend * 0.35);
    const base = 3200 * (1 - blend * 0.35);
    const sigma = 1300;
    const probability = base + (peak - base) * Math.exp(-((price - (BASE_SPOT - 200)) ** 2) / (2 * sigma * sigma));
    data.push({ price: Math.round(price), profit: Math.round(pnl), probability: Math.round(probability) });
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

const SIGMA_STEPS = [-0.03, -0.015, 0.015, 0.03];

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  const profit = payload.find((p) => p.dataKey === "profit")?.value;
  const isProfit = profit >= 0;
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
      <Typography sx={{ color: isProfit ? PALETTE.profit : PALETTE.loss, fontWeight: 700, fontSize: "0.85rem" }}>
        {isProfit ? "+" : ""}
        {profit?.toLocaleString("en-IN")}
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

export default function PayoffChart({ symbol = "NIFTY", legs = DEFAULT_LEGS }) {
  const [tab, setTab] = useState(0);
  const [viewMode, setViewMode] = useState(false); // false = SPOT, true = FUTURES
  const [step, setStep] = useState(0); // backtest clock position (0..TOTAL_STEPS)

  const blend = decayBlend(step);
  const spot = useMemo(() => +spotAtStep(step).toFixed(2), [step]);

  /* Per-leg live metrics at the current backtest time. */
  const legMetrics = useMemo(
    () =>
      legs.map((leg) => {
        const { ltp, delta, gamma, theta, vega } = priceLeg(spot, leg, blend);
        const mult = leg.side === "B" ? 1 : -1;
        return {
          ...leg,
          ltp,
          pnl: +(mult * (ltp - leg.entryPremium) * leg.qty).toFixed(2),
          delta: +(mult * delta * leg.qty).toFixed(2),
          gamma: +(mult * gamma * leg.qty).toFixed(4),
          theta: +(mult * theta * leg.qty).toFixed(2),
          vega: +(mult * vega * leg.qty).toFixed(2),
        };
      }),
    [legs, spot, blend]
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
        { delta: 0, gamma: 0, theta: 0, vega: 0, pnl: 0 }
      ),
    [legMetrics]
  );

  const series = useMemo(() => buildPayoffSeries(legs, blend), [legs, blend]);
  const breakevens = useMemo(() => findBreakevens(series), [series]);
  const min = series[0].price;
  const max = series[series.length - 1].price;

  // Split the fill/stroke gradient exactly where the curve crosses zero.
  const firstCrossIdx = series.findIndex((p, i) => i > 0 && Math.sign(series[i - 1].profit) !== Math.sign(p.profit));
  const gradientOffset = firstCrossIdx > -1 ? Math.min(1, Math.max(0, (series[firstCrossIdx].price - min) / (max - min))) : 0.5;

  const sigmaBands = SIGMA_STEPS.map((pct, i) => ({
    label: ["-2σ", "-1σ", "+1σ", "+2σ"][i],
    price: Math.round(spot * (1 + pct)),
  }));

  const clockLabel = formatClock(step);
  const isAtStart = step === 0;
  const isAtEnd = step === TOTAL_STEPS;

  const stepBy = useCallback((delta_) => {
    setStep((s) => Math.min(TOTAL_STEPS, Math.max(0, s + delta_)));
  }, []);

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
          px: { xs: 2, md: 3 },
          pt: 1,
          borderBottom: `1px solid ${PALETTE.border}`,
        }}
      >
        <Tabs
          value={tab}
          onChange={(_, v) => setTab(v)}
          TabIndicatorProps={{ style: { background: PALETTE.profit, height: 2 } }}
          sx={{
            minHeight: "44px",
            "& .MuiTab-root": {
              minHeight: "44px",
              textTransform: "none",
              fontWeight: 600,
              fontSize: "0.85rem",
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
      <Box sx={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", px: { xs: 2, md: 3 }, pt: 2.5 }}>
        <Stack direction="row" alignItems="baseline" spacing={1.5}>
          <Typography sx={{ fontWeight: 700, fontSize: "1.05rem", color: PALETTE.textPrimary }}>{symbol}</Typography>
          <Typography sx={{ fontSize: "0.85rem", color: PALETTE.textSecondary }}>
            {viewMode ? "Futures" : "Spot"} · <span style={{ color: PALETTE.textPrimary, fontWeight: 700 }}>₹{spot.toLocaleString("en-IN")}</span>
          </Typography>
        </Stack>
        {breakevens.length > 0 && (
          <Typography sx={{ fontSize: "0.75rem", color: PALETTE.textSecondary }}>
            Breakeven{breakevens.length > 1 ? "s" : ""}: <span style={{ color: PALETTE.textPrimary, fontWeight: 700 }}>{breakevens.join(" – ")}</span>
          </Typography>
        )}
      </Box>

      {/* ── Backtest clock control ── */}
      <Box
        sx={{
          mx: { xs: 2, md: 3 },
          mt: 2,
          p: 1.5,
          borderRadius: "12px",
          border: `1px solid ${PALETTE.border}`,
          background: PALETTE.panel,
          display: "flex",
          alignItems: "center",
          gap: 2,
          flexWrap: "wrap",
        }}
      >
        <Stack direction="row" alignItems="center" spacing={1} sx={{ minWidth: 128 }}>
          <Clock3 size={15} color={PALETTE.accent} />
          <Typography sx={{ fontFamily: "monospace", fontSize: "0.95rem", fontWeight: 700, color: PALETTE.textPrimary }}>
            {clockLabel}
          </Typography>
          <Chip
            label={`T+${step * STEP_MIN}m`}
            size="small"
            sx={{
              height: 20,
              fontSize: "0.65rem",
              fontWeight: 700,
              color: PALETTE.textSecondary,
              background: "rgba(148,163,184,0.08)",
              border: `1px solid ${PALETTE.border}`,
            }}
          />
        </Stack>

        <IconButton size="small" onClick={() => stepBy(-1)} disabled={isAtStart} sx={{ color: isAtStart ? PALETTE.textMuted : PALETTE.textPrimary, border: `1px solid ${PALETTE.borderStrong}`, borderRadius: "8px" }}>
          <ChevronLeft size={16} />
        </IconButton>

        <Slider
          size="small"
          value={step}
          min={0}
          max={TOTAL_STEPS}
          step={1}
          onChange={(_, v) => setStep(v)}
          sx={{
            flex: 1,
            minWidth: 140,
            color: PALETTE.accent,
            "& .MuiSlider-thumb": { width: 14, height: 14, boxShadow: "none" },
            "& .MuiSlider-rail": { opacity: 0.15 },
          }}
        />

        <IconButton size="small" onClick={() => stepBy(1)} disabled={isAtEnd} sx={{ color: isAtEnd ? PALETTE.textMuted : PALETTE.textPrimary, border: `1px solid ${PALETTE.borderStrong}`, borderRadius: "8px" }}>
          <ChevronRight size={16} />
        </IconButton>

        <MuiTooltip title="Reset to entry time (09:15)">
          <IconButton size="small" onClick={() => setStep(0)} sx={{ color: PALETTE.textSecondary }}>
            <RotateCcw size={15} />
          </IconButton>
        </MuiTooltip>
      </Box>

      {/* ── Tab content ── */}
      {tab === 0 && (
        <Box sx={{ px: { xs: 1, md: 2 }, pt: 2, height: 400 }}>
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
              <Tooltip content={<CustomTooltip />} />

              <ReferenceLine y={0} stroke="rgba(148,163,184,0.3)" />
              <ReferenceLine
                x={spot}
                stroke={PALETTE.spotLine}
                strokeDasharray="4 4"
                label={{ value: spot.toLocaleString("en-IN"), position: "top", fill: PALETTE.spotLine, fontSize: 11, fontWeight: 700 }}
              />

              <Area type="linear" dataKey="profit" stroke="url(#payoffStroke)" strokeWidth={2} fill="url(#payoffFill)" dot={false} isAnimationActive={false} />
              <Line type="monotone" dataKey="probability" stroke={PALETTE.probability} strokeWidth={1.5} strokeDasharray="5 4" dot={false} isAnimationActive={false} />
            </ComposedChart>
          </ResponsiveContainer>
        </Box>
      )}

      {tab === 1 && (
        <Box sx={{ px: { xs: 2, md: 3 }, pt: 2.5, pb: 1 }}>
          <Stack direction="row" alignItems="center" spacing={0.75} sx={{ mb: 1.5 }}>
            <Info size={13} color={PALETTE.textSecondary} />
            <Typography sx={{ fontSize: "0.72rem", color: PALETTE.textSecondary }}>
              Live greeks re-priced for the {clockLabel} snapshot — simulated, not live market data.
            </Typography>
          </Stack>
          <Table size="small">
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
        <Box sx={{ px: { xs: 2, md: 3 }, pt: 2.5, pb: 1 }}>
          <Box sx={{ height: 160, mb: 2 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={legMetrics} margin={{ top: 8, right: 10, left: 0, bottom: 0 }}>
                <CartesianGrid stroke={PALETTE.gridLine} vertical={false} />
                <XAxis
                  dataKey="id"
                  tickFormatter={(id) => legMetrics.find((l) => l.id === id)?.strike ?? id}
                  tick={{ fill: PALETTE.textSecondary, fontSize: 11 }}
                  axisLine={{ stroke: PALETTE.border }}
                  tickLine={false}
                />
                <YAxis tick={{ fill: PALETTE.textSecondary, fontSize: 11 }} axisLine={false} tickLine={false} width={56} />
                <Tooltip
                  cursor={{ fill: "rgba(148,163,184,0.06)" }}
                  content={({ active, payload }) => {
                    if (!active || !payload?.length) return null;
                    const leg = payload[0].payload;
                    return (
                      <Box sx={{ background: "rgba(2,4,8,0.95)", border: `1px solid ${PALETTE.border}`, borderRadius: "8px", px: 1.5, py: 1 }}>
                        <Typography sx={{ fontSize: "0.7rem", color: PALETTE.textSecondary }}>{leg.side} {leg.strike} {leg.type}</Typography>
                        <Typography sx={{ fontSize: "0.85rem", fontWeight: 700, color: leg.pnl >= 0 ? PALETTE.profit : PALETTE.loss }}>
                          {leg.pnl >= 0 ? "+" : ""}₹{leg.pnl.toLocaleString("en-IN")}
                        </Typography>
                      </Box>
                    );
                  }}
                />
                <Bar dataKey="pnl" radius={[4, 4, 4, 4]}>
                  {legMetrics.map((leg) => (
                    <Cell key={leg.id} fill={leg.pnl >= 0 ? PALETTE.profit : PALETTE.loss} fillOpacity={0.85} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </Box>

          <Table size="small">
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
    </Box>
  );
}