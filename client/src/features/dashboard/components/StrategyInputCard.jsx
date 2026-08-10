import React, { useEffect } from "react";
import {
  Box,
  MenuItem,
  Typography,
  Button,
  Divider,
  Stack,
  Tooltip,
  IconButton,
} from "@mui/material";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Play, SlidersHorizontal, Info } from "lucide-react";
import { COLORS } from "../../../constants/colors";
import { PrimarySelect } from "../../../components/ui/Input";
import {
  CustomDatePicker,
  CustomTimePicker,
} from "../../../utils/DateTimePicker";
import { useDashboard } from "../hooks/useDashboard";
import { getStockDataSchema } from "../../../../../shared/src/validators/fetchDataValidator";

const PALETTE = {
  card: COLORS.CONTAINER_BOX_BG_COLOR || "rgba(10, 15, 30, 0.7)",
  border: "rgba(241, 245, 249, 0.06)",
  accent: "#00C896",
  textPrimary: "#F1F5F9",
  textSecondary: "#64748B",
};

// Add this helper above your component (or in a utils file)
const MONTH_MAP = {
  JAN: "01",
  FEB: "02",
  MAR: "03",
  APR: "04",
  MAY: "05",
  JUN: "06",
  JUL: "07",
  AUG: "08",
  SEP: "09",
  OCT: "10",
  NOV: "11",
  DEC: "12",
};

function convertExpiryToISODate(expiryStr) {
  // Expects "24JUN2025" → returns "2025-06-24"
  const match = expiryStr.match(/^(\d{2})([A-Z]{3})(\d{4})$/);
  if (!match) return "";

  const [, day, monthAbbr, year] = match;
  const month = MONTH_MAP[monthAbbr];
  if (!month) return "";

  return `${year}-${month}-${day}`;
}

export default function StrategyInputCard({
  stockQueryParams,
  setStockQueryParams,
  onRunBackTest,
}) {
  const {
    fetchAllStocks,
    stocks,
    expiries,
    fetchExpiries,
    fetchStockData,
    stockData,
  } = useDashboard();

  useEffect(() => {
    fetchAllStocks();
  }, []);

  // Initialize React Hook Form with Zod schema
  const {
    register,
    handleSubmit,
    control,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(getStockDataSchema),
    defaultValues: {
      stockName: stockQueryParams?.stockName || "",
      expiry: stockQueryParams?.expiry || "",
      date: stockQueryParams?.date || "",
      time: stockQueryParams?.time || "09:20",
    },
  });

  // Watch current stock and expiry for conditional behavior
  const selectedStock = watch("stockName");
  const selectedExpiry = watch("expiry");

  // Handle stock selection change
  const handleStockChange = (e) => {
    const newStock = e.target.value;
    setValue("stockName", newStock, { shouldValidate: true });
    setValue("expiry", "", { shouldValidate: true }); // Reset expiry when stock changes

    fetchExpiries(newStock);

    if (setStockQueryParams) {
      setStockQueryParams((prev) => ({
        ...prev,
        stockName: newStock,
        expiry: "",
      }));
    }
  };

  // Handle expiry selection change
  const handleExpiryChange = (e) => {
    const newExpiry = e.target.value;
    const isoDate = convertExpiryToISODate(newExpiry);

    setValue("expiry", newExpiry, { shouldValidate: true });
    setValue("date", isoDate, { shouldValidate: true });
    if (setStockQueryParams) {
      setStockQueryParams((prev) => ({
        ...prev,
        expiry: newExpiry,
      }));
    }
  };
  
  // const handleRunBacktest = (data) => {
  //   onRunBackTest(data);
  // };

  const handleRunBacktest = (data) => {
  // 🛡️ Deep value check: Compare actual strings, not object memory references
  const isDuplicate =
    String(data?.stockName).trim() === String(stockQueryParams?.stockName).trim() &&
    String(data?.expiry).trim() === String(stockQueryParams?.expiry).trim() &&
    String(data?.date).trim() === String(stockQueryParams?.date).trim() &&
    String(data?.time).trim() === String(stockQueryParams?.time).trim();

  // If parameters are mathematically identical and we already have loaded data, block the call

  if (isDuplicate && data) {
    return; // Kills execution before bubbling up to your fetch hook
  }

  if (setStockQueryParams) {
    setStockQueryParams(data);
  }

  onRunBackTest(data);
};

  // Inside StrategyInputCard component:
  useEffect(() => {
    if (stockQueryParams?.date) {
      setValue("date", stockQueryParams.date, { shouldValidate: true });
    }
    if (stockQueryParams?.time) {
      setValue("time", stockQueryParams.time, { shouldValidate: true });
    }
  }, [stockQueryParams?.date, stockQueryParams?.time, setValue]);

  return (
    <Box
      component="form"
      onSubmit={handleSubmit(handleRunBacktest)}
      noValidate
      sx={{
        width: "100%",
        maxWidth: "100%",
        boxSizing: "border-box",
        p: { xs: 2, sm: 3, md: 4 },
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
            flexShrink: 0,
          }}
        >
          <SlidersHorizontal size={16} color={PALETTE.accent} />
        </Box>

        <Box sx={{ flexGrow: 1 }}>
          <Stack direction="row" alignItems="center" spacing={0.75}>
            <Typography
              sx={{
                fontWeight: 700,
                fontSize: "1rem",
                color: PALETTE.textPrimary,
                lineHeight: 1.2,
              }}
            >
              Strategy Parameters
            </Typography>

            {/* ── Info Tooltip ── */}
            <Tooltip
              title={
                <Box sx={{ p: 0.5 }}>
                  <Typography
                    variant="caption"
                    sx={{
                      fontWeight: 600,
                      display: "block",
                      mb: 0.75,
                      color: "#F8FAFC",
                    }}
                  >
                    If you don't find any data, it might be due to:
                  </Typography>
                  <Typography
                    component="ul"
                    variant="caption"
                    sx={{
                      m: 0,
                      pl: 2,
                      color: "#94A3B8",
                      "& li": { mb: 0.5 },
                    }}
                  >
                    <li>
                      The market was closed on the selected date or time
                      (Weekend/Holiday).
                    </li>
                    <li>
                      Data feeds are unavailable for the selected stock or index
                      expiry.
                    </li>
                    <li>
                      Selected start time falls outside normal trading hours
                      (09:15 - 15:30).
                    </li>
                    <li>
                      The historical dataset for this specific contract hasn't
                      loaded yet.
                    </li>
                  </Typography>
                </Box>
              }
              // Change placement for small screens so it doesn't get clipped off the edge
              placement="bottom-start"
              arrow
              // Enable touch triggers explicitly for mobile devices
              enterTouchDelay={0}
              leaveTouchDelay={20000}
              slotProps={{
                popper: {
                  sx: {
                    "& .MuiTooltip-tooltip": {
                      backgroundColor:
                        COLORS.CONTAINER_BOX_BG_COLOR ||
                        "rgba(10, 15, 30, 0.95)",
                      border: `1px solid ${PALETTE.border}`,
                      backdropFilter: "blur(12px)",
                      boxShadow: "0 10px 30px rgba(0, 0, 0, 0.5)",
                      borderRadius: "8px",
                      maxWidth: 280,
                      p: 1.5,
                    },
                    "& .MuiTooltip-arrow": {
                      color:
                        COLORS.CONTAINER_BOX_BG_COLOR ||
                        "rgba(10, 15, 30, 0.95)",
                      "&::before": {
                        border: `1px solid ${PALETTE.border}`,
                      },
                    },
                  },
                },
              }}
            >
              <IconButton
                size="small"
                aria-label="Strategy parameters info"
                onClick={(e) => e.stopPropagation()} // Prevents parent form triggers on mobile tap
                sx={{
                  p: 0.25,
                  color: PALETTE.textSecondary,
                  "&:hover": {
                    color: PALETTE.accent,
                    backgroundColor: "rgba(0, 200, 150, 0.08)",
                  },
                }}
              >
                <Info size={15} />
              </IconButton>
            </Tooltip>
          </Stack>

          <Typography
            sx={{ fontSize: "0.75rem", color: PALETTE.textSecondary, mt: 0.25 }}
          >
            Define the instrument, expiry and execution window
          </Typography>
        </Box>
      </Stack>

      <Divider sx={{ borderColor: PALETTE.border, mb: 3.5 }} />

      {/* ── Responsive field grid ── */}
      <Box
        sx={{
          display: "grid",
          gap: "20px",
          gridTemplateColumns: {
            xs: "1fr",
            sm: "1fr 1fr",
            md: "1fr 1fr 1fr",
          },
          width: "100%",
        }}
      >
        {/* ── Stock Selection ── */}
        <PrimarySelect
          select
          fullWidth
          label="Select Stock / Index"
          value={selectedStock}
          {...register("stockName")}
          onChange={handleStockChange}
          variant="outlined"
          error={!!errors.stockName}
          helperText={errors.stockName?.message}
        >
          {stocks?.map((opt, key) => (
            <MenuItem key={key} value={opt}>
              {opt}
            </MenuItem>
          ))}
        </PrimarySelect>

        {/* ── Expiry Selection ── */}
        <PrimarySelect
          select
          fullWidth
          label="Select Expiry"
          value={selectedExpiry}
          {...register("expiry")}
          onChange={handleExpiryChange}
          disabled={!selectedStock}
          variant="outlined"
          error={!!errors.expiry}
          helperText={
            errors.expiry?.message ||
            (!selectedStock ? "Choose a stock first" : undefined)
          }
          FormHelperTextProps={{
            sx: {
              fontSize: "0.7rem",
              color: errors.expiry ? "error.main" : "white",
              ml: 0.5,
            },
          }}
        >
          {expiries?.map((opt, key) => (
            <MenuItem key={key} value={opt}>
              {opt}
            </MenuItem>
          ))}
        </PrimarySelect>

        {/* ── Date Picker ── */}
        <Controller
          name="date"
          control={control}
          render={({ field }) => (
            <CustomDatePicker
              label="Start Date"
              value={field.value}
              onChange={(val) => field.onChange(val)}
              maxExpiryDate={selectedExpiry || "24JUN2025"}
              error={!!errors.date}
              helperText={errors.date?.message}
            />
          )}
        />

        {/* ── Time Picker ── */}
        <Controller
          name="time"
          control={control}
          render={({ field }) => (
            <CustomTimePicker
              label="Start Time"
              value={field.value}
              onChange={(val) => field.onChange(val)}
              minutesStep={5}
              minTime="09:20"
              maxTime="15:30"
              error={!!errors.time}
              helperText={errors.time?.message}
            />
          )}
        />

        {/* ── Call To Action Trigger ── */}
        <Box sx={{ gridColumn: "1 / -1" }}>
          <Button
            type="submit"
            variant="contained"
            fullWidth
            disabled={isSubmitting}
            startIcon={<Play size={18} />}
            sx={{
              height: "48px",
              maxWidth: { xs: "100%", md: 320 },
              background:
                COLORS.BUTTON_COLOR ||
                "linear-gradient(90deg, #00C896, #3B82F6)",
              color: COLORS.BUTTON_TEXT_COLOR || "#FFFFFF",
              fontWeight: 700,
              fontSize: "0.95rem",
              textTransform: "none",
              borderRadius: "10px",
              boxShadow: "0 4px 20px rgba(0, 200, 150, 0.25)",
              "&:hover": {
                filter: "brightness(1.1)",
              },
            }}
          >
            {isSubmitting ? "Running..." : "Get Option Chain"}
          </Button>
        </Box>
      </Box>
    </Box>
  );
}
