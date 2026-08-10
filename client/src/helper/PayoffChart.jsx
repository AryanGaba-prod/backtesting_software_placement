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
  ResponsiveContainer,
} from "recharts";
import { COLORS } from "../constants/colors";
import {
  legLTP,
  legPnL,
  legGreekContribution,
  computeTotals,
  buildPayoffSeries,
  findBreakevens,
  buildProbabilitySeries,
  fmt,
} from "../helper/OptionsCalc";

const PALETTE = {
  card: COLORS.CONTAINER_BOX_BG_COLOR || "rgba(10, 15, 30, 0.7)",
  panel: "rgba(255, 255, 255, 0.015)",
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

// leg display metadata (OI / IV) — Delta/PnL come from OptionsCalc directly
function legMeta(leg) {
  const isCE = leg.option === "CE";
  return {
    oi: Number(isCE ? leg.data.CallOI : leg.data.PutOI) || 0,
    iv: Number(isCE ? leg.data.CallIV : leg.data.PutIV) || 0,
  };
}

function normalizeLeg(leg) {
  const strike = Number(leg.data.StrikePrice);
  const { oi, iv } = legMeta(leg);
  return {
    id: leg.id,
    type: leg.option, // CE | PE
    side: leg.type === "SELL" ? "S" : "B",
    strike,
    qty: (leg.lots || 1) * (leg.lotSize || 750),
    entryPremium: Number(leg.entryPrice ?? legLTP(leg)),
    ltp: legLTP(leg),
    oi,
    iv,
    pnl: +legPnL(leg).toFixed(2),
    delta: +legGreekContribution(leg, "Delta").toFixed(2),
  };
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
        <Typography
          sx={{
            color: isUp ? PALETTE.profit : PALETTE.loss,
            fontSize: "0.72rem",
            fontWeight: 600,
            mb: 0.5,
          }}
        >
          {isUp ? "+" : ""}
          {change.toLocaleString("en-IN")} from spot
        </Typography>
      )}
      <Typography
        sx={{ color: isProfit ? PALETTE.profit : PALETTE.loss, fontWeight: 700, fontSize: "0.85rem" }}
      >
        {isProfit ? "+" : ""}₹{profit?.toLocaleString("en-IN")} P&amp;L
      </Typography>
    </Box>
  );
}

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
const headCellSx = {
  ...cellSx,
  color: PALETTE.textSecondary,
  fontSize: "0.72rem",
  fontWeight: 700,
  textTransform: "uppercase",
  letterSpacing: "0.04em",
};

export default function PayoffChart({ symbol = "NIFTY", legs = [], spot, expiryDate }) {
  const [tab, setTab] = useState(0);
  const [viewMode, setViewMode] = useState(false);

  // Table-display metrics (OI/IV/LTP/Delta/PnL per leg)
  const legMetrics = useMemo(() => legs.map((leg) => normalizeLeg(leg)), [legs]);

  // Aggregate PnL + Delta computed the SAME way as StrategyBuilder (single source of truth)
  const aggregate = useMemo(() => computeTotals(legs), [legs]);

  // Real expiry payoff curve — same intrinsic-value math used everywhere else
  const series = useMemo(() => buildPayoffSeries(legs, spot), [legs, spot]);
  const breakevens = useMemo(() => findBreakevens(series), [series]);

  const hasData = series.length > 0 && Number.isFinite(spot) && spot > 0;
  const min = hasData ? series[0].price : 0;
  const max = hasData ? series[series.length - 1].price : 0;

  // Optional real probability curve (needs expiryDate) — no more fabricated sine bump
  const probability = useMemo(() => {
    if (!hasData || !expiryDate) return null;
    const { series: probSeries, maxDensity } = buildProbabilitySeries(
      legs, spot, expiryDate, min, max,
    );
    if (!probSeries.length || !maxDensity) return null;
    // scale density into the same rough vertical range as profit, just for overlay visibility
    const profitMax = Math.max(...series.map((p) => Math.abs(p.profit)), 1);
    const scaled = probSeries.map((p, i) => ({
      ...series[i],
      probability: (p.density / maxDensity) * profitMax * 0.6,
    }));
    return scaled;
  }, [legs, spot, expiryDate, hasData, min, max, series]);

  const chartData = probability
    ? series.map((s, i) => ({ ...s, probability: probability[i]?.probability }))
    : series;

  const gradientOffset = useMemo(() => {
    if (!hasData) return 0.5;
    const profits = series.map((p) => p.profit);
    const maxVal = Math.max(...profits);
    const minVal = Math.min(...profits);
    if (maxVal <= 0) return 0;
    if (minVal >= 0) return 1;
    return maxVal / (maxVal - minVal);
  }, [series, hasData]);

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
          <Tab label="Delta / OI / IV" />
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

      <Box sx={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", flexWrap: "wrap", gap: 1, px: { xs: 2, md: 3 }, pt: 2.5 }}>
        <Stack direction="row" alignItems="baseline" spacing={1.5}>
          <Typography sx={{ fontWeight: 700, fontSize: "1.05rem", color: PALETTE.textPrimary }}>
            {symbol}
          </Typography>
          <Typography sx={{ fontSize: "0.85rem", color: PALETTE.textSecondary }}>
            {viewMode ? "Futures" : "Spot"} ·{" "}
            <span style={{ color: PALETTE.textPrimary, fontWeight: 700 }}>
              {hasData ? `₹${Number(spot).toLocaleString("en-IN")}` : "—"}
            </span>
          </Typography>
        </Stack>
        {breakevens.length > 0 && (
          <Typography sx={{ fontSize: "0.75rem", color: PALETTE.textSecondary }}>
            Breakeven{breakevens.length > 1 ? "s" : ""}:{" "}
            <span style={{ color: PALETTE.textPrimary, fontWeight: 700 }}>
              {breakevens.join(" – ")}
            </span>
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
          {tab === 0 && (
            <Box sx={{ px: { xs: 1, md: 2 }, pt: 2, height: { xs: 300, sm: 360, md: 400 } }}>
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={chartData} margin={{ top: 20, right: 20, left: 0, bottom: 25 }}>
                  <defs>
                    <linearGradient id="payoffFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset={gradientOffset} stopColor={PALETTE.profit} stopOpacity={0.35} />
                      <stop offset={gradientOffset} stopColor={PALETTE.loss} stopOpacity={0.25} />
                    </linearGradient>
                    <linearGradient id="payoffStroke" x1="0" y1="0" x2="0" y2="1">
                      <stop offset={gradientOffset} stopColor={PALETTE.profit} stopOpacity={1} />
                      <stop offset={gradientOffset} stopColor={PALETTE.loss} stopOpacity={1} />
                    </linearGradient>
                  </defs>

                  <CartesianGrid stroke={PALETTE.gridLine} vertical={false} />

                  <XAxis
                    dataKey="price"
                    type="number"
                    domain={[min, max]}
                    height={45}
                    tick={{ fill: PALETTE.textSecondary, fontSize: 11 }}
                    axisLine={{ stroke: PALETTE.border }}
                    tickLine={false}
                    label={{ value: "Underlying Price", position: "insideBottom", offset: -5, fill: PALETTE.textSecondary, fontSize: 12 }}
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
                  {probability && (
                    <Line
                      type="monotone"
                      dataKey="probability"
                      stroke={PALETTE.probability}
                      strokeWidth={1.5}
                      strokeDasharray="5 4"
                      dot={false}
                      isAnimationActive={false}
                    />
                  )}
                </ComposedChart>
              </ResponsiveContainer>
            </Box>
          )}

          {tab === 1 && (
            <Box sx={{ px: { xs: 2, md: 3 }, pt: 2.5, pb: 1, overflowX: "auto" }}>
              <Stack direction="row" alignItems="center" spacing={0.75} sx={{ mb: 1.5 }}>
                <Info size={13} color={PALETTE.textSecondary} />
                <Typography sx={{ fontSize: "0.72rem", color: PALETTE.textSecondary }}>
                  Live Delta, OI, and IV from the current Option Chain snapshot.
                </Typography>
              </Stack>
              <Table size="small" sx={{ minWidth: 480 }}>
                <TableHead>
                  <TableRow>
                    <TableCell sx={headCellSx}>Leg</TableCell>
                    <TableCell sx={headCellSx} align="right">LTP</TableCell>
                    <TableCell sx={headCellSx} align="right">Delta</TableCell>
                    <TableCell sx={headCellSx} align="right">OI</TableCell>
                    <TableCell sx={headCellSx} align="right">IV</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {legMetrics.map((leg) => (
                    <TableRow key={leg.id}>
                      <TableCell sx={cellSx}><LegBadge leg={leg} /></TableCell>
                      <TableCell sx={cellSx} align="right">₹{leg.ltp.toFixed(2)}</TableCell>
                      <TableCell sx={cellSx} align="right">{leg.delta.toFixed(2)}</TableCell>
                      <TableCell sx={cellSx} align="right">{leg.oi.toLocaleString("en-IN")}</TableCell>
                      <TableCell sx={cellSx} align="right">{leg.iv.toFixed(2)}</TableCell>
                    </TableRow>
                  ))}
                  <TableRow>
                    <TableCell sx={{ ...cellSx, borderBottom: "none", fontWeight: 800 }}>Portfolio</TableCell>
                    <TableCell sx={{ ...cellSx, borderBottom: "none" }} align="right" />
                    <TableCell sx={{ ...cellSx, borderBottom: "none", fontWeight: 800 }} align="right">
                      {fmt(aggregate.delta)}
                    </TableCell>
                    <TableCell sx={{ ...cellSx, borderBottom: "none" }} align="right" />
                    <TableCell sx={{ ...cellSx, borderBottom: "none" }} align="right" />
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
                      <TableCell sx={cellSx}><LegBadge leg={leg} /></TableCell>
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

          <Box sx={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 2, px: { xs: 2, md: 3 }, py: 2 }}>
            <Box>
              <Typography sx={{ fontSize: "0.7rem", color: PALETTE.textSecondary, mb: 0.25 }}>
                Positional Delta
              </Typography>
              <Typography sx={{ fontSize: "0.9rem", fontWeight: 700, color: PALETTE.textPrimary }}>
                {fmt(aggregate.delta)}
              </Typography>
            </Box>
            <Box sx={{ px: 2, py: 1, borderRadius: "8px", border: `1px solid ${PALETTE.border}`, background: PALETTE.panel }}>
              <Typography sx={{ fontSize: "0.7rem", color: PALETTE.textSecondary, mb: 0.25 }}>
                Total PNL
              </Typography>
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