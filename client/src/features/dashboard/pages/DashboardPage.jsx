import React, { useState, useMemo, lazy } from "react";
import { Container, Typography, Box } from "@mui/material";
import DashboardLayout from "../components/DashboardLayout";
import StrategyInputCard from "../components/StrategyInputCard";
import { COLORS } from "../../../constants/colors";
import { useDashboard } from "../hooks/useDashboard";
import { parseFirstLine } from "../../../helper/parseFirstLine";
import { DEFAULT_LOT_SIZE } from "../../../helper/OptionsCalc";

const OptionChainPage = lazy(() => import("../components/optionChain/OptionChain"));
const StrategyBuilder = lazy(() => import("../components/optionChain/StrategyBuilder"));
const BacktestTimeNavigator = lazy(() => import("../components/optionChain/BacktestTimeNavigator"));

export default function DashboardPage() {
  const { stockData, fetchStockData, loading } = useDashboard();

  const [legsData, setLegsData] = useState([]);
  const [atmStrike] = useState(24000);
  const [showOptionChain, setShowOptionChain] = useState(false);
  const [stockQueryParams, setStockQueryParams] = useState({});
  const [strategyMeta, setStrategyMeta] = useState({
    expiry: null,
    futuresPrice: null,
    lotSize: DEFAULT_LOT_SIZE, // fallback until real data arrives
    iv: null,
  });

  // 1. FIXED reference start date/time set ONLY on Backtest submit
  const [initialStartDateTime, setInitialStartDateTime] = useState(null);

  // 2. Active moving simulation clock
  const [simDateTime, setSimDateTime] = useState(() => {
    const defaultDate = new Date();
    defaultDate.setHours(9, 15, 0, 0);
    return defaultDate;
  });

  // Minimum boundary NEVER changes when stepping—it strictly references initialStartDateTime
  const minDateTime = useMemo(() => {
    return initialStartDateTime;
  }, [initialStartDateTime]);

  // Maximum boundary: Expiry Date at 15:30 Market Close
  const maxDateTime = useMemo(() => {
    if (!stockQueryParams.expiry) return null;
    const d = new Date(stockQueryParams.expiry);
    d.setHours(15, 30, 0, 0);
    return d;
  }, [stockQueryParams.expiry]);

  const formatDateTimeForParams = (dateObj) => {
    const year = dateObj.getFullYear();
    const month = String(dateObj.getMonth() + 1).padStart(2, "0");
    const day = String(dateObj.getDate()).padStart(2, "0");
    const hours = String(dateObj.getHours()).padStart(2, "0");
    const minutes = String(dateObj.getMinutes()).padStart(2, "0");

    return {
      date: `${year}-${month}-${day}`,
      time: `${hours}:${minutes}`,
    };
  };

  // Called ONLY when clicking "Run Backtest" from form
  const handleRunBacktest = async (data) => {
    // setStockQueryParams(data);
    if(legsData.length >= 1) return;
    setShowOptionChain(false);
    if (data.date && data.time) {
      // Split "11:00" -> hours = 11, minutes = 0
      const [hours, minutes] = data.time.split(":").map(Number);
      const startObj = new Date(data.date);

      // Explicitly set exact hours and minutes from form
      startObj.setHours(
        !isNaN(hours) ? hours : 9,
        !isNaN(minutes) ? minutes : 15,
        0,
        0,
      );

      setInitialStartDateTime(startObj);
      setSimDateTime(startObj);
    }

    await fetchStockData(data);
    setShowOptionChain(true);
  };

  // Called on time navigator steps (+/- 5m, 15m, 30m)
  const handleNavigatorChange = async (newDateTime) => {
    setSimDateTime(newDateTime);

    const { date, time } = formatDateTimeForParams(newDateTime);
    const updatedParams = { ...stockQueryParams, date, time };

    if (updatedParams.stockName && updatedParams.expiry) {
      const freshData = await fetchStockData(updatedParams);

      if (stockData?.firstline) {
        const meta = parseFirstLine(stockData.firstline);
        if (meta) setStrategyMeta(meta);
      }
      if (
        freshData?.Strikes &&
        Array.isArray(legsData) &&
        legsData.length > 0
      ) {
        setLegsData((prevLegs) =>
          prevLegs.map((leg) => {
            const strikeIndex = freshData.Strikes.indexOf(leg.data.StrikePrice);

            // Strike no longer present in this timestamp's chain — keep leg as-is
            if (strikeIndex === -1) return leg;

            return {
              ...leg,
              data: {
                ...leg.data,
                Strikes: freshData.Strikes[strikeIndex],
                CallLTP: freshData.CallLTP?.[strikeIndex] ?? null,
                PutLTP: freshData.PutLTP?.[strikeIndex] ?? null,
                CallDelta: freshData.CallDelta?.[strikeIndex] ?? null,
                PutDelta: freshData.PutDelta?.[strikeIndex] ?? null,
                CallIV: freshData.CallIV?.[strikeIndex] ?? null,
                PutIV: freshData.PutIV?.[strikeIndex] ?? null,
                CallOI: freshData.CallOI?.[strikeIndex] ?? null,
                PutOI: freshData.PutOI?.[strikeIndex] ?? null,
              },
            };
          }),
        );
      }
    }
  };

  

  const handlePick = (type, option, data) => {
    setLegsData((prev) => {
      const existingIdx = prev.findIndex(
        (leg) =>
          leg.type === type &&
          leg.option === option &&
          leg.data.StrikePrice === data.StrikePrice,
      );
      if (existingIdx !== -1) {
        const next = [...prev];
        next[existingIdx] = {
          ...next[existingIdx],
          lots: (next[existingIdx].lots || 1) + 1,
        };
        return next;
      }
      return [
        ...prev,
        {
          id: `${data.StrikePrice}-${option}-${type}-${Date.now()}`,
          type,
          option,
          data,
          stockName: "NIFTY",
          lots: 1,
        },
      ];
    });
  };

  return (
    <>
      <title>Dashboard | QuantBack</title>
      <meta name="robots" content="noindex, nofollow" />
      <DashboardLayout>
        <Container
          maxWidth={false}
          sx={{
            maxWidth: "95% !important",
            px: { xs: 1, md: 2 },
          }}
        >
          <Box sx={{ textAlign: "center", mb: 5 }}>
            <Typography
              variant="h2"
              component="h1"
              sx={{
                color: COLORS.MAIN_WHITE_TEXT,
                fontWeight: 800,
                letterSpacing: "-0.03em",
                fontSize: { xs: "2.2rem", md: "3.5rem" },
                mb: 2,
              }}
            >
              Options Strategy{" "}
              <Box
                component="span"
                sx={{
                  background: COLORS.BLUE_GRADIENT,
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                }}
              >
                Backtester
              </Box>
            </Typography>
            <Typography variant="body2" sx={{ color: COLORS.MAIN_SUB_TEXT }}>
              Pick a session, expiry, and strike range to replay how premiums,
              Greeks, and payoff would have moved throughout the day.
            </Typography>
          </Box>

          <StrategyInputCard
            stockQueryParams={stockQueryParams}
            setStockQueryParams={setStockQueryParams}
            onRunBackTest={handleRunBacktest}
          />

          {legsData.length !== 0 && (
            <Box sx={{ mt: 4 }}>
              <BacktestTimeNavigator
                currentDateTime={simDateTime}
                onDateTimeChange={handleNavigatorChange}
                minDateTime={minDateTime}
                maxDateTime={maxDateTime}
                loading={loading}
              />
            </Box>
          )}

          {legsData.length !== 0 && (
            <Box sx={{ mt: 4, mb: 4 }}>
              <StrategyBuilder
                legsData={legsData}
                setLegsData={setLegsData}
                strategyMeta={strategyMeta}
              />
            </Box>
          )}

          {showOptionChain && (
            <OptionChainPage
              legsData={legsData}
              setLegsData={setLegsData}
              onPickOption={handlePick}
              atmStrike={atmStrike}
              stockData={stockData}
            />
          )}
        </Container>
      </DashboardLayout>
    </>
  );
}
