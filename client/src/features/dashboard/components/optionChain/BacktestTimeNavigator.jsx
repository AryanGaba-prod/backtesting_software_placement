// components/optionChain/BacktestTimeNavigator.jsx
import React from "react";
import { Box, Paper, Typography, Button, Stack } from "@mui/material";
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, FastForward, Rewind } from "lucide-react";
import { COLORS } from "../../../../constant";

export default function BacktestTimeNavigator({ currentDateTime, onDateTimeChange }) {
  // Safe parsing to prevent application crash if a bad date string gets passed
  const dateObj = currentDateTime instanceof Date ? currentDateTime : new Date(currentDateTime || Date.now());

  // Helper to check if a date falls on a weekend
  const isWeekend = (date) => {
    const day = date.getDay();
    return day === 0 || day === 6; // 0 = Sunday, 6 = Saturday
  };

  // Move date forward skipping weekends
  const shiftDayForward = (date) => {
    const next = new Date(date);
    do {
      next.setDate(next.getDate() + 1);
    } while (isWeekend(next));
    return next;
  };

  // Move date backward skipping weekends
  const shiftDayBackward = (date) => {
    const prev = new Date(date);
    do {
      prev.setDate(prev.getDate() - 1);
    } while (isWeekend(prev));
    return prev;
  };

  const stepTime = (minutes) => {
    let newDate = new Date(dateObj.getTime() + minutes * 60000);
    
    const currentHours = newDate.getHours();
    const currentMins = newDate.getMinutes();
    const totalMinutes = currentHours * 60 + currentMins;

    const marketStart = 9 * 60 + 15; // 09:15
    const marketEnd = 15 * 60 + 30; // 15:30

    // Roll backward to previous business day at 3:30 PM
    if (totalMinutes < marketStart) {
      newDate = shiftDayBackward(newDate);
      newDate.setHours(15, 30, 0, 0);
    } 
    // Roll forward to next business day at 9:15 AM
    else if (totalMinutes > marketEnd) {
      newDate = shiftDayForward(newDate);
      newDate.setHours(9, 15, 0, 0);
    }

    onDateTimeChange(newDate);
  };

  // Formatters
  const formattedDate = dateObj.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
  
  const formattedTime = dateObj.toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });

  return (
    <Paper
      sx={{
        p: 2.5,
        borderRadius: "16px",
        border: `1px solid ${COLORS.CARD_BORDER}`,
        background: COLORS.CARD_BACKGROUND,
        boxShadow: "0 8px 32px rgba(0, 0, 0, 0.4)",
        display: "flex",
        flexDirection: { xs: "column", md: "row" },
        alignItems: "center",
        justifyContent: "space-between",
        gap: { xs: 3, md: 2 },
        width: "100%",
        boxSizing: "border-box",
      }}
    >
      {/* LEFT SIDE: Backwards Controls */}
      <Stack direction="row" spacing={1} sx={{ order: { xs: 2, md: 1 }, width: { xs: "100%", md: "auto" }, justifyContent: "center" }}>
        <Button
          variant="outlined"
          size="small"
          onClick={() => stepTime(-30)}
          startIcon={<ChevronsLeft size={16} />}
          sx={{
            color: COLORS.MAIN_WHITE_TEXT,
            borderColor: COLORS.CARD_BORDER,
            background: "rgba(255, 255, 255, 0.02)",
            textTransform: "none",
            fontWeight: 600,
            borderRadius: "8px",
            px: 1.5,
            "&:hover": { borderColor: COLORS.TEXT_FIELD_BORDER_COLOR, background: "rgba(255, 255, 255, 0.06)" },
          }}
        >
          30m
        </Button>
        <Button
          variant="outlined"
          size="small"
          onClick={() => stepTime(-15)}
          startIcon={<Rewind size={16} />}
          sx={{
            color: COLORS.MAIN_WHITE_TEXT,
            borderColor: COLORS.CARD_BORDER,
            background: "rgba(255, 255, 255, 0.02)",
            textTransform: "none",
            fontWeight: 600,
            borderRadius: "8px",
            px: 1.5,
            "&:hover": { borderColor: COLORS.TEXT_FIELD_BORDER_COLOR, background: "rgba(255, 255, 255, 0.06)" },
          }}
        >
          15m
        </Button>
        <Button
          variant="outlined"
          size="small"
          onClick={() => stepTime(-5)}
          startIcon={<ChevronLeft size={16} />}
          sx={{
            color: COLORS.MAIN_WHITE_TEXT,
            borderColor: COLORS.CARD_BORDER,
            background: "rgba(255, 255, 255, 0.02)",
            textTransform: "none",
            fontWeight: 600,
            borderRadius: "8px",
            px: 1.5,
            "&:hover": { borderColor: COLORS.TEXT_FIELD_BORDER_COLOR, background: "rgba(255, 255, 255, 0.06)" },
          }}
        >
          5m
        </Button>
      </Stack>

      {/* MIDDLE: Date & Time Visual Display */}
      <Box 
        sx={{ 
          display: "flex", 
          alignItems: "center", 
          gap: 1.5,
          order: { xs: 1, md: 2 },
          justifyContent: "center",
          flexWrap: "nowrap"
        }}
      >
        {/* Date Container */}
        <Box
          sx={{
            px: 2.5,
            py: 1,
            borderRadius: "8px",
            background: "rgba(255, 255, 255, 0.02)",
            border: `1px solid ${COLORS.CARD_BORDER}`,
            minWidth: "110px",
            textAlign: "center"
          }}
        >
          <Typography
            sx={{
              color: COLORS.MAIN_WHITE_TEXT,
              fontWeight: 600,
              fontSize: "0.95rem",
              letterSpacing: "0.02em",
              whiteSpace: "nowrap"
            }}
          >
            {formattedDate}
          </Typography>
        </Box>

        {/* Time Container */}
        <Box
          sx={{
            px: 2.5,
            py: 1,
            borderRadius: "8px",
            background: "rgba(16, 185, 129, 0.06)",
            border: `1px solid ${COLORS.GREEN_SUB_TEXT}`,
            minWidth: "75px",
            textAlign: "center"
          }}
        >
          <Typography
            variant="h6"
            sx={{
              color: COLORS.GREEN_SUB_TEXT,
              fontFamily: "monospace",
              fontWeight: 700,
              fontSize: "1.1rem",
              letterSpacing: "0.05em",
              lineHeight: 1.2
            }}
          >
            {formattedTime}
          </Typography>
        </Box>
      </Box>

      {/* RIGHT SIDE: Forward Controls */}
      <Stack direction="row" spacing={1} sx={{ order: 3, width: { xs: "100%", md: "auto" }, justifyContent: "center" }}>
        <Button
          variant="outlined"
          size="small"
          onClick={() => stepTime(5)}
          endIcon={<ChevronRight size={16} />}
          sx={{
            color: COLORS.MAIN_WHITE_TEXT,
            borderColor: COLORS.CARD_BORDER,
            background: "rgba(255, 255, 255, 0.02)",
            textTransform: "none",
            fontWeight: 600,
            borderRadius: "8px",
            px: 1.5,
            "&:hover": { borderColor: COLORS.TEXT_FIELD_BORDER_COLOR, background: "rgba(255, 255, 255, 0.06)" },
          }}
        >
          5m
        </Button>
        <Button
          variant="outlined"
          size="small"
          onClick={() => stepTime(15)}
          endIcon={<FastForward size={16} />}
          sx={{
            color: COLORS.MAIN_WHITE_TEXT,
            borderColor: COLORS.CARD_BORDER,
            background: "rgba(255, 255, 255, 0.02)",
            textTransform: "none",
            fontWeight: 600,
            borderRadius: "8px",
            px: 1.5,
            "&:hover": { borderColor: COLORS.TEXT_FIELD_BORDER_COLOR, background: "rgba(255, 255, 255, 0.06)" },
          }}
        >
          15m
        </Button>
        <Button
          variant="outlined"
          size="small"
          onClick={() => stepTime(30)}
          endIcon={<ChevronsRight size={16} />}
          sx={{
            color: COLORS.MAIN_WHITE_TEXT,
            borderColor: COLORS.CARD_BORDER,
            background: "rgba(255, 255, 255, 0.02)",
            textTransform: "none",
            fontWeight: 600,
            borderRadius: "8px",
            px: 1.5,
            "&:hover": { borderColor: COLORS.TEXT_FIELD_BORDER_COLOR, background: "rgba(255, 255, 255, 0.06)" },
          }}
        >
          30m
        </Button>
      </Stack>
    </Paper>
  );
}