// pages/DashboardPage.jsx
import React from "react";
import { Container, Typography, Box } from "@mui/material";
import DashboardLayout from "../components/DashboardLayout";
import StrategyInputCard from "../components/StrategyInputCard";
import PayoffChart from "../components/PayoffChart";

export default function DashboardPage() {
  // Dummy data for now — replace with the live backtest response once
  // the API is wired up (spot, breakeven, greeks & PNL should all
  // flow from that same payload into <PayoffChart />).
  const payoffResult = {
    symbol: "NIFTY",
    spot: 24035.15,
    breakeven: 23555,
    stats: { delta: "-9.69", theta: "-144.76", gamma: "0.02", vega: "331.9" },
    totalPnl: 0,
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
        {/* ── Centered Modern Header Area ── */}
        <Box sx={{ textStyle: "center", textAlign: "center", mb: 5 }}>
          <Typography
            variant="h4"
            component="h1"
            sx={{
              fontWeight: 800,
              letterSpacing: "-0.02em",
              // Premium quantitative styling gradient line look
              background: "linear-gradient(135deg, #FFFFFF 0%, #94A3B8 100%)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              mb: 1,
            }}
          >
            Options Strategy Backtester
          </Typography>
          <Typography variant="body2" sx={{ color: "#64748B" }}>
            Configure historical parameters to analyze hit ratios, drawdowns, and premium decay curves.
          </Typography>
        </Box>

        {/* ── Strategy Formulation Node Panel ── */}
        <StrategyInputCard />

        {/* ── Payoff / Greeks Visualization ── */}
        <PayoffChart
          symbol={payoffResult.symbol}
          spot={payoffResult.spot}
          breakeven={payoffResult.breakeven}
          stats={payoffResult.stats}
          totalPnl={payoffResult.totalPnl}
        />
      </Container>
    </DashboardLayout>
  );
}