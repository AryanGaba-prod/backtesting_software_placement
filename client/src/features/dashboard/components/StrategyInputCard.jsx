// components/dashboard/StrategyInputCard.jsx
import React, { useState } from "react";
import { Box, Grid, TextField, MenuItem, Typography, Button, Divider, Stack } from "@mui/material";
import { Play, SlidersHorizontal } from "lucide-react";
import { COLORS } from "../../../constant";

/* ────────────────────────────────────────────────────────────
   Palette — falls back to the dashboard's dark quant theme
   if a key isn't defined in the shared COLORS constant yet.
──────────────────────────────────────────────────────────── */
const PALETTE = {
  card: COLORS.CONTAINER_BOX_BG_COLOR || "rgba(10, 15, 30, 0.7)",
  border: "rgba(241, 245, 249, 0.06)",
  fieldBg: "rgba(255, 255, 255, 0.015)",
  fieldBorder: "rgba(148, 163, 184, 0.14)",
  fieldBorderHover: "rgba(148, 163, 184, 0.3)",
  accent: "#00C896",
  textPrimary: "#F1F5F9",
  textSecondary: "#64748B",
};

/* Shared, professional field styling — subtle glass panels with a
   teal focus ring, matched to the card's own translucent surface. */
const fieldSx = {
  "& .MuiInputBase-root": {
    background: PALETTE.fieldBg,
    borderRadius: "10px",
    color: PALETTE.textPrimary,
    fontSize: "0.9rem",
    transition: "border-color 0.15s ease, background 0.15s ease",
  },
  "& .MuiOutlinedInput-notchedOutline": {
    borderColor: PALETTE.fieldBorder,
  },
  "&:hover .MuiOutlinedInput-notchedOutline": {
    borderColor: PALETTE.fieldBorderHover,
  },
  "& .Mui-focused .MuiOutlinedInput-notchedOutline": {
    borderColor: `${PALETTE.accent} !important`,
    borderWidth: "1px",
  },
  "& .MuiInputLabel-root": {
    color: PALETTE.textSecondary,
    fontSize: "0.85rem",
  },
  "& .MuiInputLabel-root.Mui-focused": {
    color: PALETTE.accent,
  },
  "& .MuiSvgIcon-root": {
    color: PALETTE.textSecondary,
  },
  "& .Mui-disabled": {
    WebkitTextFillColor: "rgba(148, 163, 184, 0.4) !important",
  },
  "& input::-webkit-calendar-picker-indicator": {
    filter: "invert(0.6)",
    cursor: "pointer",
  },
};

const selectMenuProps = {
  PaperProps: {
    sx: {
      background: "#0A0F1E",
      border: "1px solid rgba(241, 245, 249, 0.08)",
      "& .MuiMenuItem-root": {
        fontSize: "0.9rem",
        color: "#F1F5F9",
        "&:hover": { background: "rgba(0, 200, 150, 0.08)" },
        "&.Mui-selected": { background: "rgba(0, 200, 150, 0.12)" },
      },
    },
  },
};

export default function StrategyInputCard() {
  // Setup your form state hooks here
  const [stock, setStock] = useState("");
  const [expiry, setExpiry] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [startTime, setStartTime] = useState("09:15");
  const [endTime, setEndTime] = useState("15:30");

  const handleRunBacktest = (e) => {
    e.preventDefault();
    console.log({ stock, expiry, startDate, endDate, startTime, endTime });
  };

  return (
    <Box
      component="form"
      onSubmit={handleRunBacktest}
      sx={{
        p: { xs: 3, md: 4 },
        borderRadius: "16px",
        border: `1px solid ${PALETTE.border}`,
        background: PALETTE.card,
        boxShadow: "0 20px 50px rgba(0, 0, 0, 0.6)",
        backdropFilter: "blur(16px)",
      }}
    >
      {/* ── Section Header ── */}
      <Stack direction="row" alignItems="center" spacing={1.25} sx={{ mb: 3 }}>
        <Box
          sx={{
            width: 34,
            height: 34,
            borderRadius: "9px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: "rgba(0, 200, 150, 0.1)",
            border: "1px solid rgba(0, 200, 150, 0.25)",
          }}
        >
          <SlidersHorizontal size={16} color={PALETTE.accent} />
        </Box>
        <Box>
          <Typography sx={{ fontWeight: 700, fontSize: "1rem", color: PALETTE.textPrimary, lineHeight: 1.2 }}>
            Strategy Parameters
          </Typography>
          <Typography sx={{ fontSize: "0.75rem", color: PALETTE.textSecondary }}>
            Define the instrument, expiry and execution window
          </Typography>
        </Box>
      </Stack>

      <Divider sx={{ borderColor: PALETTE.border, mb: 3.5 }} />

      <Grid container spacing={3} alignItems="flex-end">
        {/* ── Stock Selection ── */}
        <Grid item xs={12} sm={6} md={3}>
          <TextField
            select
            fullWidth
            label="Select Stock / Index"
            value={stock}
            onChange={(e) => setStock(e.target.value)}
            variant="outlined"
            sx={fieldSx}
            SelectProps={{ MenuProps: selectMenuProps }}
          >
            <MenuItem value="NIFTY">NIFTY</MenuItem>
            <MenuItem value="BANKNIFTY">BANKNIFTY</MenuItem>
            <MenuItem value="RELIANCE">RELIANCE</MenuItem>
          </TextField>
        </Grid>

        {/* ── Expiry Selection ── */}
        <Grid item xs={12} sm={6} md={3}>
          <TextField
            select
            fullWidth
            label="Select Expiry"
            value={expiry}
            onChange={(e) => setExpiry(e.target.value)}
            disabled={!stock} // Disabled until instrument is selected
            variant="outlined"
            sx={fieldSx}
            SelectProps={{ MenuProps: selectMenuProps }}
          >
            <MenuItem value="2026-07-16">16-Jul-2026 (Current)</MenuItem>
            <MenuItem value="2026-07-23">23-Jul-2026</MenuItem>
            <MenuItem value="2026-07-30">30-Jul-2026 (Monthly)</MenuItem>
          </TextField>
        </Grid>

        {/* ── Date Ranges ── */}
        <Grid item xs={12} sm={6} md={3}>
          <TextField
            fullWidth
            label="Start Date"
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            InputLabelProps={{ shrink: true }}
            sx={fieldSx}
          />
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <TextField
            fullWidth
            label="End Date"
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            InputLabelProps={{ shrink: true }}
            sx={fieldSx}
          />
        </Grid>

        {/* ── Intraday Execution Times ── */}
        <Grid item xs={12} sm={6} md={3}>
          <TextField
            fullWidth
            label="Start Time"
            type="time"
            value={startTime}
            onChange={(e) => setStartTime(e.target.value)}
            InputLabelProps={{ shrink: true }}
            inputProps={{ step: 300 }} // 5 min steps
            sx={fieldSx}
          />
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <TextField
            fullWidth
            label="End Time"
            type="time"
            value={endTime}
            onChange={(e) => setEndTime(e.target.value)}
            InputLabelProps={{ shrink: true }}
            inputProps={{ step: 300 }}
            sx={fieldSx}
          />
        </Grid>

        {/* ── Call To Action Trigger ── */}
        <Grid item xs={12} md={6}>
          <Button
            type="submit"
            variant="contained"
            fullWidth
            startIcon={<Play size={18} />}
            sx={{
              height: "56px", // Perfectly matches standard MUI text field line height
              background: COLORS.BUTTON_COLOR || "linear-gradient(90deg, #00C896, #3B82F6)",
              color: COLORS.BUTTON_TEXT_COLOR || "#FFFFFF",
              fontWeight: 700,
              fontSize: "1rem",
              textTransform: "none",
              borderRadius: "10px",
              boxShadow: "0 4px 20px rgba(0, 200, 150, 0.25)",
              "&:hover": {
                filter: "brightness(1.1)",
              },
            }}
          >
            Run Backtest
          </Button>
        </Grid>
      </Grid>
    </Box>
  );
}