// pages/StrategyBuilder.jsx
//
// Self-contained "live" Strategy Builder.
// Consumes legs pushed from the Option Chain (BUY/SELL clicks) and renders
// them dynamically with live Greeks + PnL + a payoff chart.
// Visual language (colors, glass panels, rounded cards, collapse bar) is
// matched 1:1 with OptionChain.jsx so both pages feel like one product.
//
// NOTE: This is intentionally a single file for now (as requested). Once you
// split it into components, MetricPill / LegRow / PayoffChart / LegsTable
// are the natural boundaries — they're already written as isolated,
// memoized pieces below so extraction later is a copy/paste job.

import React, { useState, useMemo, useCallback, memo } from "react";
import {
  Container,
  Typography,
  Box,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  IconButton,
  Button,
  TextField,
  Tooltip as MuiTooltip,
} from "@mui/material";
import {
  ChevronDown as ExpandMoreIcon,
  Trash2 as TrashIcon,
  ArrowUpCircle,
  ArrowDownCircle,
  Pencil as EditIcon,
  Save as SaveIcon,
} from "lucide-react";
import { COLORS } from "../../../../constant";
import PayoffChart from "../PayoffChart";

// -----------------------------------------------------------------------
// Config
// -----------------------------------------------------------------------

const DEFAULT_LOT_SIZE = 75; // NIFTY default; override per-leg if needed

// -----------------------------------------------------------------------
// Small pure helpers (kept outside the component so they aren't re-created
// on every render, and so useMemo dependency arrays stay simple)
// -----------------------------------------------------------------------

const dirSign = (type) => (type === "SELL" ? -1 : 1);

const fmt = (n, decimals = 2) => {
  if (n === null || n === undefined || Number.isNaN(n)) return "0.00";
  return Number(n).toFixed(decimals);
};

const fmtSigned = (n, decimals = 2) => {
  const v = Number(n) || 0;
  const s = v >= 0 ? "+" : "";
  return `${s}${v.toFixed(decimals)}`;
};

/** Live LTP for a leg's option side, from its row snapshot. */
const legLTP = (leg) =>
  leg.option === "CE" ? Number(leg.data.CallLTP) : Number(leg.data.PutLTP);

/** Greeks lookup for a leg's option side. */
const legGreek = (leg, greek) =>
  Number(leg.data[`${leg.option === "CE" ? "Call" : "Put"}${greek}`]) || 0;

/** Net quantity (signed) for a leg. */
const legQty = (leg) => (leg.lots || 1) * (leg.lotSize || DEFAULT_LOT_SIZE);

/** Per-leg live PnL = (current - entry) * qty * direction */
const legPnL = (leg) => {
  const current = legLTP(leg);
  const entry = Number(leg.entryPrice ?? current);
  return (current - entry) * legQty(leg) * dirSign(leg.type);
};

/** Per-leg live greek contribution, sign-adjusted for direction. */
const legGreekContribution = (leg, greek) =>
  legGreek(leg, greek) * legQty(leg) * dirSign(leg.type);

// -----------------------------------------------------------------------
// Payoff calculation — mirrors the option-chain's math so both stay
// consistent. Pure function, no React state, so it's cheap to memoize.
// -----------------------------------------------------------------------

function calculatePayoff(legs, spot) {
  if (!Array.isArray(legs) || legs.length === 0 || !spot) {
    return {
      maxProfit: null,
      maxLoss: null,
      breakEvens: [],
      currentSpotPrice: spot || null,
    };
  }

  const prepared = legs.map((leg) => {
    const strike = Number(leg.data.StrikePrice);
    const entryPremium = Number(leg.entryPrice ?? legLTP(leg));
    const isCall = leg.option === "CE";

    return {
      strike,
      premium: entryPremium,
      qty: legQty(leg),
      direction: leg.type,
      isCall,
    };
  });

  const strikes = prepared.map((l) => l.strike);
  const minStrike = Math.min(...strikes);
  const maxStrike = Math.max(...strikes);
  const maxDistance = Math.max(
    Math.abs(spot - minStrike),
    Math.abs(spot - maxStrike),
    spot * 0.05, // guarantee some width even for single-leg ATM strategies
  );
  const halfSpan = maxDistance * 1.3;
  const minSpot = Math.floor(spot - halfSpan);
  const maxSpot = Math.ceil(spot + halfSpan);
  const step = Math.max(1, Math.ceil((maxSpot - minSpot) / 400));

  let maxProfit = -Infinity;
  let maxLoss = Infinity;
  const breakEvens = [];
  let prevSpotVal = null;
  let prevPnl = null;

  for (let s = minSpot; s <= maxSpot; s += step) {
    let pnlExpiry = 0;

    for (const leg of prepared) {
      const intrinsic = leg.isCall
        ? Math.max(s - leg.strike, 0)
        : Math.max(leg.strike - s, 0);

      const sign = leg.direction === "SELL" ? -1 : 1;
      pnlExpiry += sign * (intrinsic - leg.premium) * leg.qty;
    }

    if (pnlExpiry > maxProfit) maxProfit = pnlExpiry;
    if (pnlExpiry < maxLoss) maxLoss = pnlExpiry;

    if (prevPnl !== null && prevPnl * pnlExpiry < 0) {
      const slope = (pnlExpiry - prevPnl) / (s - prevSpotVal);
      if (slope !== 0) {
        const be = prevSpotVal - prevPnl / slope;
        const rounded = parseFloat(be.toFixed(2));
        if (!breakEvens.includes(rounded)) breakEvens.push(rounded);
      }
    }

    prevSpotVal = s;
    prevPnl = pnlExpiry;
  }

  return {
    maxProfit: maxProfit === -Infinity ? 0 : maxProfit,
    maxLoss: maxLoss === Infinity ? 0 : maxLoss,
    breakEvens,
    currentSpotPrice: spot,
  };
}

// -----------------------------------------------------------------------
// Small presentational pieces
// -----------------------------------------------------------------------

const MetricPill = memo(function MetricPill({
  label,
  value,
  tone = "neutral",
}) {
  const color =
    tone === "up"
      ? COLORS.GREEN_SUB_TEXT
      : tone === "down"
        ? "#f87171"
        : COLORS.MAIN_WHITE_TEXT;

  return (
    <Box
      sx={{
        flex: { xs: "1 1 45%", sm: "1 1 22%", md: "1 1 0" },
        minWidth: 0,
        px: { xs: 1.5, sm: 2 },
        py: { xs: 1, sm: 1.25 },
        borderRadius: "10px",
        border: `1px solid ${COLORS.CARD_BORDER}`,
        background: "rgba(255,255,255,0.02)",
        textAlign: "center",
      }}
    >
      <Typography
        sx={{
          color: COLORS.LINK_TEXT_COLOR,
          fontSize: { xs: "0.65rem", sm: "0.7rem" },
          fontWeight: 700,
          letterSpacing: "0.04em",
          textTransform: "uppercase",
          mb: 0.5,
        }}
      >
        {label}
      </Typography>
      <Typography
        sx={{
          color,
          fontWeight: 800,
          fontSize: { xs: "0.95rem", sm: "1.1rem" },
          whiteSpace: "nowrap",
          overflow: "hidden",
          textOverflow: "ellipsis",
        }}
      >
        {value}
      </Typography>
    </Box>
  );
});

const LegRow = memo(function LegRow({ leg, onLotsChange, onRemove }) {
  const pnl = legPnL(leg);
  const pnlPositive = pnl >= 0;
  const isBuy = leg.type === "BUY";

  return (
    <TableRow
      sx={{
        "&:hover": { backgroundColor: "rgba(255, 255, 255, 0.02)" },
        transition: "background-color 0.1s linear",
      }}
    >
      <TableCell
        align="center"
        sx={{
          borderColor: COLORS.CARD_BORDER,
          p: { xs: "6px 2px", sm: "8px 4px" },
        }}
      >
        <Box
          sx={{
            display: "inline-flex",
            alignItems: "center",
            gap: 0.5,
            px: 1,
            py: 0.25,
            borderRadius: "6px",
            fontWeight: 800,
            fontSize: { xs: "0.65rem", sm: "0.7rem" },
            color: isBuy ? "#22c55e" : "#ef4444",
            bgcolor: isBuy ? "rgba(34,197,94,0.12)" : "rgba(239,68,68,0.12)",
          }}
        >
          {isBuy ? <ArrowUpCircle size={12} /> : <ArrowDownCircle size={12} />}
          {leg.type}
        </Box>
      </TableCell>

      <TableCell
        align="center"
        sx={{
          borderColor: COLORS.CARD_BORDER,
          bgcolor: "#0b121f",
          p: { xs: "6px 2px", sm: "8px 4px" },
        }}
      >
        <Typography
          fontWeight={700}
          sx={{
            color: COLORS.GREEN_SUB_TEXT,
            fontSize: { xs: "0.75rem", sm: "0.85rem" },
          }}
        >
          {leg.data.StrikePrice}
        </Typography>
        <Typography sx={{ color: COLORS.LINK_TEXT_COLOR, fontSize: "0.65rem" }}>
          {leg.option}
        </Typography>
      </TableCell>

      <TableCell
        align="center"
        sx={{
          borderColor: COLORS.CARD_BORDER,
          p: { xs: "6px 2px", sm: "8px 4px" },
        }}
      >
        <Typography
          sx={{
            color: COLORS.MAIN_WHITE_TEXT,
            fontSize: { xs: "0.75rem", sm: "0.85rem" },
          }}
        >
          {fmt(leg.entryPrice)}
        </Typography>
      </TableCell>

      <TableCell
        align="center"
        sx={{
          borderColor: COLORS.CARD_BORDER,
          p: { xs: "6px 2px", sm: "8px 4px" },
        }}
      >
        <Typography
          sx={{
            color: COLORS.MAIN_WHITE_TEXT,
            fontSize: { xs: "0.75rem", sm: "0.85rem" },
          }}
        >
          {fmt(legLTP(leg))}
        </Typography>
      </TableCell>

      <TableCell
        align="center"
        sx={{
          borderColor: COLORS.CARD_BORDER,
          p: { xs: "4px 2px", sm: "6px 4px" },
        }}
      >
        <Box
          sx={{
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            bgcolor: "rgba(255, 255, 255, 0.03)", // Light subtle background fill
            border: `1px solid ${COLORS.CARD_BORDER}`, // Clean border line
            borderRadius: "6px",
            minWidth: "46px", // Keeps it standard width like the input field was
            height: "26px", // Compact layout height
            px: 1,
            userSelect: "none", // Prevent highlighting during interactions
          }}
        >
          <Typography
            variant="body2"
            sx={{
              color: COLORS.MAIN_WHITE_TEXT,
              fontSize: "0.8rem",
              fontWeight: 600,
              textAlign: "center",
            }}
          >
            {leg.lots}
          </Typography>
        </Box>
      </TableCell>

      {["Delta", "Theta", "Gamma", "Vega"].map((g) => (
        <TableCell
          key={g}
          align="center"
          sx={{
            borderColor: COLORS.CARD_BORDER,
            p: { xs: "6px 2px", sm: "8px 4px" },
            display: {
              xs: g !== "Delta" ? "none" : "table-cell",
              md: "table-cell",
            },
          }}
        >
          <Typography
            sx={{
              color: COLORS.MAIN_WHITE_TEXT,
              fontSize: { xs: "0.7rem", sm: "0.8rem" },
            }}
          >
            {fmt(legGreekContribution(leg, g))}
          </Typography>
        </TableCell>
      ))}

      <TableCell
        align="center"
        sx={{
          borderColor: COLORS.CARD_BORDER,
          p: { xs: "6px 2px", sm: "8px 4px" },
        }}
      >
        <Typography
          fontWeight={700}
          sx={{
            color: pnlPositive ? COLORS.GREEN_SUB_TEXT : "#f87171",
            fontSize: { xs: "0.75rem", sm: "0.85rem" },
          }}
        >
          {fmtSigned(pnl, 0)}
        </Typography>
      </TableCell>

      <TableCell
        align="center"
        sx={{
          borderColor: COLORS.CARD_BORDER,
          p: { xs: "4px 2px", sm: "6px 4px" },
        }}
      >
        <MuiTooltip title="Remove leg">
          <IconButton
            size="small"
            onClick={() => onRemove(leg.id)}
            sx={{ color: "#f87171" }}
          >
            <TrashIcon size={16} />
          </IconButton>
        </MuiTooltip>
      </TableCell>
    </TableRow>
  );
});

// -----------------------------------------------------------------------
// Main component
// -----------------------------------------------------------------------

/**
 * @param {Array} legsData  Raw legs as pushed by OptionChain's onPick:
 *                          { type: "BUY"|"SELL", option: "CE"|"PE", data: rowSnapshot, stockName }
 * @param {Function} setLegsData  Setter for legsData (same array reference the
 *                          OptionChain page owns), so removing/editing here
 *                          stays in sync with the page.
 * @param {Number} spotPrice  Current underlying spot (for payoff centering).
 * @param {Number} lotSize    Contract lot size (defaults to DEFAULT_LOT_SIZE).
 */
export default function StrategyBuilder({
  legsData = [],
  setLegsData,
  spotPrice,
  lotSize = DEFAULT_LOT_SIZE,
}) {
  const [chainOpen, setChainOpen] = useState(true);
  const [isEditing, setIsEditing] = useState(false);

  // Normalize incoming legs into a stable shape with an id, entryPrice
  // (snapshot LTP at time of add) and lots — only computed once per new leg.
  const legs = useMemo(
    () =>
      (legsData || []).map((raw, idx) => ({
        id:
          raw.id ?? `${raw.data?.StrikePrice}-${raw.option}-${raw.type}-${idx}`,
        type: raw.type,
        option: raw.option,
        data: raw.data,
        entryPrice: raw.entryPrice ?? legLTP(raw),
        lots: raw.lots ?? 1,
        lotSize: raw.lotSize ?? lotSize,
      })),
    [legsData, lotSize],
  );

  const spot = useMemo(() => {
    if (spotPrice) return Number(spotPrice);
    // fall back to the ATM-ish strike of the first leg if no spot is passed
    return legs[0] ? Number(legs[0].data.StrikePrice) : 0;
  }, [spotPrice, legs]);

  const totals = useMemo(() => {
    let pnl = 0;
    let delta = 0;
    let theta = 0;
    let gamma = 0;
    let vega = 0;
    for (const leg of legs) {
      pnl += legPnL(leg);
      delta += legGreekContribution(leg, "Delta");
      theta += legGreekContribution(leg, "Theta");
      gamma += legGreekContribution(leg, "Gamma");
      vega += legGreekContribution(leg, "Vega");
    }
    return { pnl, delta, theta, gamma, vega };
  }, [legs]);

  const payoffResult = useMemo(() => calculatePayoff(legs, spot), [legs, spot]);

  const handleLotsChange = useCallback(
    (id, lots) => {
      setLegsData((prev) =>
        prev.map((raw, idx) => {
          const rawId =
            raw.id ??
            `${raw.data?.StrikePrice}-${raw.option}-${raw.type}-${idx}`;
          return rawId === id ? { ...raw, id: rawId, lots } : raw;
        }),
      );
    },
    [setLegsData],
  );

  const handleRemove = useCallback(
    (id) => {
      setLegsData((prev) =>
        prev.filter((raw, idx) => {
          const rawId =
            raw.id ??
            `${raw.data?.StrikePrice}-${raw.option}-${raw.type}-${idx}`;
          return rawId !== id;
        }),
      );
    },
    [setLegsData],
  );

  const handleClearAll = useCallback(() => setLegsData([]), [setLegsData]);

  const handleEdit = useCallback(() => setIsEditing(true), []);
  const handleSave = useCallback(() => setIsEditing(false), []);

  const hasLegs = legs.length > 0;

  return (
    <Box
      sx={{
        mt: 4,
        borderRadius: "16px",
        border: `rgba(241, 245, 249, 0.06)`,
        background: COLORS.CONTAINER_BOX_BG_COLOR,
        boxShadow: "0 20px 50px rgba(0, 0, 0, 0.6)",
        backdropFilter: "blur(16px)",
        overflow: "hidden",
      }}
    >
      <Container
        maxWidth={false}
        sx={{
          width: "95% !important",
          maxWidth: "95% !important",
          px: { xs: 1, sm: 2 },
          mx: "auto",
        }}
      >
        {/* Header */}
        <Box
          sx={{
            textAlign: "center",
            pt: { xs: 4, sm: 5 },
            mb: { xs: 3, sm: 4 },
          }}
        >
          <Typography
            variant="h4"
            component="h1"
            sx={{
              fontWeight: 800,
              letterSpacing: "-0.02em",
              background: COLORS.LOGO_TEXT_COLOR,
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              mb: 1.5,
              fontSize: { xs: "1.75rem", sm: "2.25rem", md: "2.5rem" },
            }}
          >
            Strategy Builder
          </Typography>
          <Typography
            variant="body2"
            sx={{
              color: COLORS.LINK_TEXT_COLOR,
              fontSize: { xs: "0.75rem", sm: "0.875rem" },
            }}
          >
            {hasLegs
              ? `${legs.length} leg${legs.length > 1 ? "s" : ""} • Buy/Sell from the Option Chain to add more`
              : "Buy or Sell options from the Option Chain above to build a strategy"}
          </Typography>
        </Box>

        {/* Collapse/Expand bar */}
        <Box
          onClick={() => setChainOpen((prev) => !prev)}
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            background: COLORS.CARD_BACKGROUND,
            border: `1px solid ${COLORS.CARD_BORDER}`,
            borderBottom: chainOpen
              ? "none"
              : `1px solid ${COLORS.CARD_BORDER}`,
            borderRadius: chainOpen ? "1rem 1rem 0 0" : "1rem",
            px: { xs: 2, sm: 3 },
            py: { xs: 1.5, sm: 2 },
            cursor: "pointer",
            userSelect: "none",
            transition: "all 0.2s ease-in-out",
            "&:hover": { borderColor: COLORS.TEXT_FIELD_BORDER_COLOR },
          }}
        >
          <Box sx={{ width: 32 }} />
          <Typography
            sx={{
              color: COLORS.MAIN_WHITE_TEXT,
              fontWeight: 700,
              fontSize: { xs: "0.9rem", sm: "1rem" },
              letterSpacing: "0.02em",
              textAlign: "center",
              flex: 1,
            }}
          >
            {chainOpen ? "Hide Strategy" : "Show Strategy"}
          </Typography>
          <IconButton
            size="small"
            onClick={(e) => {
              e.stopPropagation();
              setChainOpen((prev) => !prev);
            }}
            sx={{
              color: COLORS.GREEN_SUB_TEXT,
              transform: chainOpen ? "rotate(180deg)" : "rotate(0deg)",
              transition: "transform 0.2s",
            }}
          >
            <ExpandMoreIcon size={20} />
          </IconButton>
        </Box>

        <Box
          sx={{
            maxHeight: chainOpen ? "3200px" : "0px",
            opacity: chainOpen ? 1 : 0,
            overflow: "hidden",
            transition:
              "max-height 0.3s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.2s ease",
            mb: 4,
          }}
        >
          <Box
            sx={{
              background: COLORS.CARD_BACKGROUND,
              border: `1px solid ${COLORS.CARD_BORDER}`,
              borderTop: "none",
              borderRadius: "0 0 1rem 1rem",
              p: { xs: 1.5, sm: 2.5 },
            }}
          >
            {!hasLegs ? (
              <Box sx={{ textAlign: "center", py: { xs: 4, sm: 6 } }}>
                <Typography
                  sx={{
                    color: COLORS.LINK_TEXT_COLOR,
                    fontSize: { xs: "0.85rem", sm: "0.95rem" },
                  }}
                >
                  No legs yet — hover a strike in the Option Chain and hit Buy
                  or Sell.
                </Typography>
              </Box>
            ) : (
              <>
                {/* 1. Max Profit / Max Loss (+ breakeven, spot) */}
                <Box
                  sx={{
                    display: "flex",
                    flexWrap: "wrap",
                    gap: { xs: 1, sm: 1.5 },
                    mb: { xs: 2, sm: 3 },
                  }}
                >
                  <MetricPill
                    label="Max Profit"
                    value={fmtSigned(payoffResult.maxProfit, 0)}
                    tone="up"
                  />
                  <MetricPill
                    label="Max Loss"
                    value={fmtSigned(payoffResult.maxLoss, 0)}
                    tone="down"
                  />
                  <MetricPill
                    label="Breakeven(s)"
                    value={
                      payoffResult.breakEvens.length
                        ? payoffResult.breakEvens.join(", ")
                        : "—"
                    }
                  />
                  <MetricPill label="Spot" value={fmt(spot, 0)} />
                </Box>

                {/* 2. Legs table */}
                <Box sx={{ overflowX: "auto", mb: { xs: 3, sm: 4 } }}>
                  <TableContainer
                    component={Paper}
                    sx={{
                      background: "transparent",
                      boxShadow: "none",
                      border: `1px solid ${COLORS.CARD_BORDER}`,
                      borderRadius: "0.75rem",
                      "& .MuiTableCell-root": {
                        borderBottom: `1px solid ${COLORS.CARD_BORDER}`,
                      },
                      "& .MuiTable-root": { minWidth: "680px" },
                    }}
                  >
                    <Table size="small" aria-label="strategy legs table">
                      <TableHead>
                        <TableRow>
                          {[
                            "Side",
                            "Strike",
                            "Entry",
                            "LTP",
                            "Lots",
                            "Delta",
                            "Theta",
                            "Gamma",
                            "Vega",
                            "PnL",
                            "",
                          ].map((h, i) => (
                            <TableCell
                              key={h + i}
                              align="center"
                              sx={{
                                color: COLORS.LINK_TEXT_COLOR,
                                fontWeight: 700,
                                fontSize: { xs: "0.65rem", sm: "0.75rem" },
                                borderBottom: `2px solid ${COLORS.TEXT_FIELD_BORDER_COLOR}`,
                                p: { xs: "6px 2px", sm: "10px 4px" },
                                whiteSpace: "nowrap",
                                background: "#050913",
                                display: ["Theta", "Gamma", "Vega"].includes(h)
                                  ? { xs: "none", md: "table-cell" }
                                  : "table-cell",
                              }}
                            >
                              {h}
                            </TableCell>
                          ))}
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {legs.map((leg) => (
                          <LegRow
                            key={leg.id}
                            leg={leg}
                            onLotsChange={handleLotsChange}
                            onRemove={handleRemove}
                          />
                        ))}
                      </TableBody>
                    </Table>
                  </TableContainer>
                </Box>

                {/* 3. Greeks / Net PnL boxes */}
                <Box
                  sx={{
                    display: "flex",
                    flexWrap: "wrap",
                    gap: { xs: 1, sm: 1.5 },
                    mb: { xs: 2, sm: 3 },
                  }}
                >
                  <MetricPill
                    label="Net PnL"
                    value={fmtSigned(totals.pnl, 0)}
                    tone={totals.pnl >= 0 ? "up" : "down"}
                  />
                  <MetricPill label="Delta" value={fmt(totals.delta)} />
                  <MetricPill label="Theta" value={fmt(totals.theta)} />
                  <MetricPill label="Gamma" value={fmt(totals.gamma, 3)} />
                  <MetricPill label="Vega" value={fmt(totals.vega)} />
                </Box>

                {/* 3b. Live payoff chart — same legs + spot StrategyBuilder
                    just computed above, so it re-renders on every tick the
                    Option Chain pushes new LTPs/greeks down. */}
                <PayoffChart legs={legs} spot={spot} />

                {/* 4. Buttons */}
                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "flex-end",
                    gap: 1.5,
                    flexWrap: "wrap",
                    mb: { xs: 1, sm: 2 },
                  }}
                >
                  {!isEditing ? (
                    <Button
                      variant="outlined"
                      onClick={handleEdit}
                      startIcon={<EditIcon size={16} />}
                      sx={{
                        color: COLORS.GREEN_SUB_TEXT,
                        borderColor: "rgba(34,197,94,0.4)",
                        textTransform: "none",
                        fontWeight: 600,
                        "&:hover": {
                          borderColor: COLORS.GREEN_SUB_TEXT,
                          bgcolor: "rgba(34,197,94,0.08)",
                        },
                      }}
                    >
                      Edit
                    </Button>
                  ) : (
                    <Button
                      variant="outlined"
                      onClick={handleSave}
                      startIcon={<SaveIcon size={16} />}
                      sx={{
                        color: COLORS.GREEN_SUB_TEXT,
                        borderColor: "rgba(34,197,94,0.4)",
                        textTransform: "none",
                        fontWeight: 600,
                        "&:hover": {
                          borderColor: COLORS.GREEN_SUB_TEXT,
                          bgcolor: "rgba(34,197,94,0.08)",
                        },
                      }}
                    >
                      Save
                    </Button>
                  )}
                  <Button
                    variant="outlined"
                    onClick={handleClearAll}
                    startIcon={<TrashIcon size={16} />}
                    sx={{
                      color: "#f87171",
                      borderColor: "rgba(239,68,68,0.4)",
                      textTransform: "none",
                      fontWeight: 600,
                      "&:hover": {
                        borderColor: "#f87171",
                        bgcolor: "rgba(239,68,68,0.08)",
                      },
                    }}
                  >
                    Clear All Legs
                  </Button>
                </Box>
              </>
            )}
          </Box>
        </Box>
      </Container>
    </Box>
  );
}