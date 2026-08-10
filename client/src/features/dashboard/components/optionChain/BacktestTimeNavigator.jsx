// components/optionChain/BacktestTimeNavigator.jsx
import React from "react";
import { Paper, Button, Stack, Typography, Box } from "@mui/material";
import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  FastForward,
  Rewind,
} from "lucide-react";
import { COLORS } from "../../../../constants/colors";

export default function BacktestTimeNavigator({
  currentDateTime,
  onDateTimeChange,
  minDateTime,
  maxDateTime,
  loading, // 🚀 1. Add loading prop from parent hooks state
}) {
  const dateObj =
    currentDateTime instanceof Date
      ? currentDateTime
      : new Date(currentDateTime || Date.now());

  const minDateObj = minDateTime ? new Date(minDateTime) : null;
  const maxDateObj = maxDateTime ? new Date(maxDateTime) : null;

  const isWeekend = (date) => {
    const day = date.getDay();
    return day === 0 || day === 6;
  };

  const shiftDayForward = (date) => {
    const next = new Date(date);
    do {
      next.setDate(next.getDate() + 1);
    } while (isWeekend(next));
    return next;
  };

  const shiftDayBackward = (date) => {
    const prev = new Date(date);
    do {
      prev.setDate(prev.getDate() - 1);
    } while (isWeekend(prev));
    return prev;
  };

  const calculateNextStep = (minutes) => {
    let newDate = new Date(dateObj.getTime() + minutes * 60000);
    const totalMinutes = newDate.getHours() * 60 + newDate.getMinutes();
    const marketStart = 9 * 60 + 15; // 09:15
    const marketEnd = 15 * 60 + 30; // 15:30

    if (totalMinutes < marketStart) {
      newDate = shiftDayBackward(newDate);
      newDate.setHours(15, 30, 0, 0);
    } else if (totalMinutes > marketEnd) {
      newDate = shiftDayForward(newDate);
      newDate.setHours(9, 15, 0, 0);
    }

    return newDate;
  };

  const stepTime = (minutes) => {
    if (loading) return; // Guard clause against rapid double-clicks

    const targetDate = calculateNextStep(minutes);

    if (minDateObj && targetDate < minDateObj) {
      onDateTimeChange(new Date(minDateObj));
      return;
    }
    if (maxDateObj && targetDate > maxDateObj) {
      onDateTimeChange(new Date(maxDateObj));
      return;
    }

    onDateTimeChange(targetDate);
  };

  // 🚀 2. Inject loading checks into the disabled validation algorithms
  const isBackwardDisabled = (minutes) => {
    if (loading) return true;
    if (!minDateObj) return false;
    const next = calculateNextStep(-minutes);
    return next < minDateObj || dateObj <= minDateObj;
  };

  const isForwardDisabled = (minutes) => {
    if (loading) return true;
    if (!maxDateObj) return false;
    const next = calculateNextStep(minutes);
    return next > maxDateObj || dateObj >= maxDateObj;
  };

  const formattedDate = dateObj.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

  const formattedTime = dateObj.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });

  const buttonSx = {
    flex: 1,
    color: COLORS.MAIN_WHITE_TEXT,
    borderColor: COLORS.CARD_BORDER,
    background: "rgba(255, 255, 255, 0.02)",
    textTransform: "none",
    fontWeight: 600,
    borderRadius: "8px",
    px: 1,
    py: 0.5,
    minWidth: "0",
    fontSize: "0.825rem",
    whiteSpace: "nowrap",
    "&.Mui-disabled": {
      color: "rgba(255, 255, 255, 0.2)",
      borderColor: "rgba(255, 255, 255, 0.05)",
      background: "transparent",
    },
    "&:hover": {
      borderColor: COLORS.TEXT_FIELD_BORDER_COLOR,
      background: "rgba(255, 255, 255, 0.06)",
    },
  };

  return (
    <Paper
      sx={{
        p: 2,
        borderRadius: "16px",
        border: `1px solid ${COLORS.CARD_BORDER}`,
        background: COLORS.CARD_BACKGROUND,
        boxShadow: "0 8px 32px rgba(0, 0, 0, 0.4)",
        display: "flex",
        flexDirection: { xs: "column", md: "row" },
        alignItems: "center",
        justifyContent: "space-between",
        gap: { xs: 2, md: 1.5 },
        width: "100%",
        boxSizing: "border-box",
      }}
    >
      {/* LEFT SIDE: Backwards Controls */}
      <Stack
        direction="row"
        spacing={1}
        sx={{
          order: { xs: 2, md: 1 },
          width: { xs: "100%", md: "auto" },
          justifyContent: "center",
        }}
      >
        <Button
          variant="outlined"
          disabled={isBackwardDisabled(30)}
          onClick={() => stepTime(-30)}
          startIcon={<ChevronsLeft size={15} />}
          sx={buttonSx}
        >
          30m
        </Button>
        <Button
          variant="outlined"
          disabled={isBackwardDisabled(15)}
          onClick={() => stepTime(-15)}
          startIcon={<Rewind size={15} />}
          sx={buttonSx}
        >
          15m
        </Button>
        <Button
          variant="outlined"
          disabled={isBackwardDisabled(5)}
          onClick={() => stepTime(-5)}
          startIcon={<ChevronLeft size={15} />}
          sx={buttonSx}
        >
          5m
        </Button>
      </Stack>

      {/* MIDDLE: Date & Time Display */}
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          gap: 2,
          order: { xs: 1, md: 2 },
          justifyContent: "center",
        }}
      >
        <Typography
          variant="body2"
          sx={{
            color: COLORS.MAIN_WHITE_TEXT,
            fontWeight: 600,
            fontSize: "1.1rem",
            whiteSpace: "nowrap",
          }}
        >
          {formattedDate}
        </Typography>
        <Typography
          variant="body2"
          sx={{
            color: COLORS.MAIN_WHITE_TEXT,
            fontWeight: 600,
            fontSize: "1.1rem",
            whiteSpace: "nowrap",
          }}
        >
          {formattedTime}
        </Typography>
      </Box>

      {/* RIGHT SIDE: Forward Controls */}
      <Stack
        direction="row"
        spacing={1}
        sx={{
          order: 3,
          width: { xs: "100%", md: "auto" },
          justifyContent: "center",
        }}
      >
        <Button
          variant="outlined"
          disabled={isForwardDisabled(5)}
          onClick={() => stepTime(5)}
          endIcon={<ChevronRight size={15} />}
          sx={buttonSx}
        >
          5m
        </Button>
        <Button
          variant="outlined"
          disabled={isForwardDisabled(15)}
          onClick={() => stepTime(15)}
          endIcon={<FastForward size={15} />}
          sx={buttonSx}
        >
          15m
        </Button>
        <Button
          variant="outlined"
          disabled={isForwardDisabled(30)}
          onClick={() => stepTime(30)}
          endIcon={<ChevronsRight size={15} />}
          sx={buttonSx}
        >
          30m
        </Button>
      </Stack>
    </Paper>
  );
}
