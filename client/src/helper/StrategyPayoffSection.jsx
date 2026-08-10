import React, { useMemo, memo } from "react";
import { Box, Typography } from "@mui/material";
import { COLORS } from "../constants/colors";
import PayoffChart from "./PayoffChart";
import { calculatePayoff, fmt, fmtSigned } from "./OptionsCalc";

export const DEFAULT_LOT_SIZE = 750;
export { fmt, fmtSigned };
export { legLTP, legQty } from "./OptionsCalc";

export const MetricPill = memo(function MetricPill({ label, value, tone = "neutral" }) {
  const color =
    tone === "up" ? COLORS.GREEN_SUB_TEXT : tone === "down" ? "#f87171" : COLORS.MAIN_WHITE_TEXT;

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

const StrategyPayoffSection = memo(function StrategyPayoffSection({ legs, spot, expiryDate }) {
  const payoffResult = useMemo(() => calculatePayoff(legs, spot), [legs, spot]);

  return (
    <>
      <Box sx={{ display: "flex", flexWrap: "wrap", gap: { xs: 1, sm: 1.5 }, mb: { xs: 2, sm: 3 } }}>
        <MetricPill
          label="Max Profit"
          value={payoffResult.maxProfitUnlimited ? "Unlimited" : fmtSigned(payoffResult.maxProfit, 0)}
          tone="up"
        />
        <MetricPill
          label="Max Loss"
          value={payoffResult.maxLossUnlimited ? "Unlimited" : fmtSigned(payoffResult.maxLoss, 0)}
          tone="down"
        />
        <MetricPill
          label="Breakeven(s)"
          value={payoffResult.breakEvens.length ? payoffResult.breakEvens.join(", ") : "—"}
        />
        <MetricPill label="Spot" value={fmt(spot, 0)} />
      </Box>

      <PayoffChart legs={legs} spot={spot} expiryDate={expiryDate} />
    </>
  );
});

export default StrategyPayoffSection;