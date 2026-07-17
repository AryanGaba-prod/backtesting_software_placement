// components/dashboard/PayoffChart.jsx
import React, { useMemo, useState } from "react";
import { Box, Typography, Tabs, Tab, Switch, Stack, Divider } from "@mui/material";
import { RefreshCw } from "lucide-react";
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
  border: "rgba(241, 245, 249, 0.06)",
  gridLine: "rgba(148, 163, 184, 0.08)",
  textPrimary: "#F1F5F9",
  textSecondary: "#64748B",
  textMuted: "#475569",
  profit: "#00C896",
  loss: "#F87171",
  probability: "#3B82F6",
  spotLine: "#22C55E",
};

/* ────────────────────────────────────────────────────────────
   Dummy payoff generator — swap this out for the real
   backtest / greeks response once the API is wired up.
──────────────────────────────────────────────────────────── */
function buildDummyPayoffData(spot = 24035.15, breakeven = 23555) {
  const min = 21426;
  const max = 26616;
  const steps = 80;
  const data = [];

  // Piecewise-linear payoff curve (approximates a short strangle w/ hedges)
  const payoffAt = (price) => {
    const maxProfit = 16585;
    const flatProfit = 3800;
    const maxLoss = -2915;
    if (price <= 22800) return flatProfit;
    if (price <= 23300) {
      const t = (price - 22800) / (23300 - 22800);
      return flatProfit + t * (maxProfit - flatProfit);
    }
    if (price <= breakeven) return maxProfit;
    if (price <= 24021) {
      const t = (price - breakeven) / (24021 - breakeven);
      return maxProfit + t * (maxLoss - maxProfit);
    }
    return maxLoss;
  };

  // Dummy IV / probability-style overlay curve (bell shape centred near spot)
  const probabilityAt = (price) => {
    const peak = 8700;
    const base = 3400;
    const sigma = 1350;
    return base + (peak - base) * Math.exp(-((price - (spot - 250)) ** 2) / (2 * sigma * sigma));
  };

  for (let i = 0; i <= steps; i++) {
    const price = min + ((max - min) * i) / steps;
    data.push({
      price: Math.round(price),
      profit: Math.round(payoffAt(price)),
      probability: Math.round(probabilityAt(price)),
    });
  }
  return data;
}

const SIGMA_BANDS = [
  { label: "-2σ", price: 21945 },
  { label: "-1σ", price: 22983 },
  { label: "+1σ", price: 25059 },
  { label: "+2σ", price: 26097 },
];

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
        Underlying · ₹{label}
      </Typography>
      <Typography
        sx={{
          color: isProfit ? PALETTE.profit : PALETTE.loss,
          fontWeight: 700,
          fontSize: "0.85rem",
        }}
      >
        {isProfit ? "+" : ""}
        {profit?.toLocaleString("en-IN")}
      </Typography>
    </Box>
  );
}

const STAT_ITEMS = (stats) => [
  { label: "Positional Delta", value: stats.delta },
  { label: "Theta", value: stats.theta },
  { label: "Gamma", value: stats.gamma },
  { label: "Vega", value: stats.vega },
];

export default function PayoffChart({
  symbol = "NIFTY",
  spot = 24035.15,
  breakeven = 23555,
  stats = { delta: "-9.69", theta: "-144.76", gamma: "0.02", vega: "331.9" },
  totalPnl = 0,
}) {
  const [tab, setTab] = useState(0);
  const [viewMode, setViewMode] = useState(false); // false = SPOT, true = FUTURES

  const data = useMemo(() => buildDummyPayoffData(spot, breakeven), [spot, breakeven]);
  const min = data[0].price;
  const max = data[data.length - 1].price;
  const gradientOffset = Math.min(1, Math.max(0, (breakeven - min) / (max - min)));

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
      {/* ── Header: tabs + refresh ── */}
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
        <RefreshCw size={16} color={PALETTE.textSecondary} style={{ cursor: "pointer" }} />
      </Box>

      {/* ── Symbol + Spot/Futures toggle ── */}
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          px: { xs: 2, md: 3 },
          pt: 2.5,
        }}
      >
        <Typography sx={{ fontWeight: 700, fontSize: "1.05rem", color: PALETTE.textPrimary }}>
          {symbol}
        </Typography>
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

      {/* ── Chart ── */}
      <Box sx={{ px: { xs: 1, md: 2 }, pt: 1, height: 400 }}>
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={data} margin={{ top: 20, right: 20, left: 0, bottom: 0 }}>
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

            {SIGMA_BANDS.map((band) => (
              <ReferenceLine
                key={band.label}
                x={band.price}
                stroke="rgba(148,163,184,0.15)"
                strokeDasharray="2 2"
                label={{
                  value: band.label,
                  position: "top",
                  fill: PALETTE.textSecondary,
                  fontSize: 11,
                }}
              />
            ))}

            <ReferenceArea
              x1={22983}
              x2={25059}
              strokeOpacity={0}
              fill="#94A3B8"
              fillOpacity={0.03}
            />

            <XAxis
              dataKey="price"
              type="number"
              domain={[min, max]}
              tick={{ fill: PALETTE.textSecondary, fontSize: 11 }}
              axisLine={{ stroke: PALETTE.border }}
              tickLine={false}
              label={{
                value: "Underlying Price",
                position: "insideBottom",
                offset: -4,
                fill: PALETTE.textSecondary,
                fontSize: 12,
              }}
            />
            <YAxis
              tick={{ fill: PALETTE.textSecondary, fontSize: 11 }}
              axisLine={false}
              tickLine={false}
              tickFormatter={(v) => v.toLocaleString("en-IN")}
              label={{
                value: "Profit / Loss",
                angle: -90,
                position: "insideLeft",
                fill: PALETTE.textSecondary,
                fontSize: 12,
              }}
            />
            <Tooltip content={<CustomTooltip />} />

            <ReferenceLine y={0} stroke="rgba(148,163,184,0.3)" />
            <ReferenceLine
              x={spot}
              stroke={PALETTE.spotLine}
              strokeDasharray="4 4"
              label={{
                value: spot.toLocaleString("en-IN"),
                position: "top",
                fill: PALETTE.spotLine,
                fontSize: 11,
                fontWeight: 700,
              }}
            />

            <Area
              type="linear"
              dataKey="profit"
              stroke="url(#payoffStroke)"
              strokeWidth={2}
              fill="url(#payoffFill)"
              dot={false}
              isAnimationActive={false}
            />
            <Line
              type="monotone"
              dataKey="probability"
              stroke={PALETTE.probability}
              strokeWidth={1.5}
              strokeDasharray="5 4"
              dot={false}
              isAnimationActive={false}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </Box>

      <Divider sx={{ borderColor: PALETTE.border }} />

      {/* ── Stats footer ── */}
      <Box
        sx={{
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 2,
          px: { xs: 2, md: 3 },
          py: 2,
        }}
      >
        <Stack direction="row" spacing={{ xs: 2.5, md: 4 }} flexWrap="wrap">
          {STAT_ITEMS(stats).map((item) => (
            <Box key={item.label}>
              <Typography sx={{ fontSize: "0.7rem", color: PALETTE.textSecondary, mb: 0.25 }}>
                {item.label}
              </Typography>
              <Typography sx={{ fontSize: "0.9rem", fontWeight: 700, color: PALETTE.textPrimary }}>
                {item.value}
              </Typography>
            </Box>
          ))}
        </Stack>
        <Box
          sx={{
            px: 2,
            py: 1,
            borderRadius: "8px",
            border: `1px solid ${PALETTE.border}`,
            background: "rgba(255,255,255,0.02)",
          }}
        >
          <Typography sx={{ fontSize: "0.7rem", color: PALETTE.textSecondary, mb: 0.25 }}>
            Total PNL
          </Typography>
          <Typography
            sx={{
              fontSize: "0.95rem",
              fontWeight: 800,
              color: totalPnl >= 0 ? PALETTE.profit : PALETTE.loss,
            }}
          >
            ₹{totalPnl.toLocaleString("en-IN")}
          </Typography>
        </Box>
      </Box>
    </Box>
  );
}