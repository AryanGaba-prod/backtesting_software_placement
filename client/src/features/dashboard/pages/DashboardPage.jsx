// pages/DashboardPage.jsx
import React, { useState } from "react";
import { Container, Typography, Box } from "@mui/material";
import DashboardLayout from "../components/DashboardLayout";
import StrategyInputCard from "../components/StrategyInputCard";
import OptionChainPage from "../components/optionChain/OptionChain";
import StrategyBuilder from "../components/optionChain/StrategyBuilder";
import BacktestTimeNavigator from "../components/optionChain/BacktestTimeNavigator"; // Fixed case import mismatch

export default function DashboardPage() {
  const [legsData, setLegsData] = useState([]);
  const [atmStrike] = useState(24000); 

  // Store simulation clock state
  const [simDateTime, setSimDateTime] = useState(() => {
    const defaultDate = new Date();
    defaultDate.setHours(9, 15, 0, 0); // Market opens at 09:15 AM
    return defaultDate;
  });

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
            variant="h4"
            component="h1"
            sx={{
              fontWeight: 800,
              letterSpacing: "-0.02em",
              background: "linear-gradient(135deg, #FFFFFF 0%, #94A3B8 100%)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              mb: 1,
            }}
          >
            Options Strategy Backtester
          </Typography>
          <Typography variant="body2" sx={{ color: "#64748B" }}>
            Configure historical parameters to analyze hit ratios, drawdowns,
            and premium decay curves.
          </Typography>
        </Box>

        <StrategyInputCard />

        {/* 1. Styled Time Navigator positioned between Strategy Settings and Builder */}
        <Box sx={{ mt: 4 }}>
          <BacktestTimeNavigator
            currentDateTime={simDateTime}
            onDateTimeChange={setSimDateTime}
          />
        </Box>

        {/* 2. Strategy builder layout */}
        <Box sx={{ mt: 4, mb: 4 }}>
          <StrategyBuilder
            legsData={legsData}
            setLegsData={setLegsData}
            spotPrice={atmStrike}
          />
        </Box>

        {/* 3. Option Chain Grid */}
        <OptionChainPage
          legsData={legsData}
          setLegsData={setLegsData}
          onPickOption={handlePick}
          atmStrike={atmStrike}
        />
      </Container>
    </DashboardLayout>
  );
}