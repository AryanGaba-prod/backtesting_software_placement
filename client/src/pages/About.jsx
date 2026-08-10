import React from "react";
import { Box, Container, Typography, Divider, Paper } from "@mui/material";
import { COLORS } from "../constants/colors";

export default function About() {
  return (
    <>
      <title>About Us | QuantBack</title>
      <meta
        name="description"
        content="Learn about QuantBack's historical options-chain replay engine for testing multi-leg strategies against real market data."
      />
      <link rel="canonical" href="https://quantback.com/about" />

      <Box
        sx={{
          background: COLORS.MAIN_BG_COLOR,
          minHeight: "100vh",
          pt: { xs: 12, md: 18 },
          pb: { xs: 8, md: 12 },
          color: COLORS.MAIN_WHITE_TEXT,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "flex-start",
          width: "100%",
        }}
      >
        <Container
          maxWidth="md"
          sx={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            mx: "auto",
          }}
        >
          {/* Centered Header Section */}
          <Box
            sx={{
              width: "100%",
              textAlign: "center",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              mb: { xs: 6, md: 10 },
              px: 2,
            }}
          >
            <Typography
              variant="overline"
              sx={{
                color: COLORS.GREEN_SUB_TEXT,
                fontWeight: 700,
                letterSpacing: "0.15em",
                display: "block",
                mb: 1,
                textAlign: "center",
              }}
            >
              Our Mission
            </Typography>
            <Typography
              variant="h3"
              component="h1"
              sx={{
                fontWeight: 800,
                letterSpacing: "-0.03em",
                fontSize: { xs: "2.2rem", md: "3.5rem" },
                mb: 2,
                textAlign: "center",
              }}
            >
              Making Options{" "}
              <Box
                component="span"
                sx={{
                  background: COLORS.BLUE_GRADIENT,
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                }}
              >
                Strategy Testing Accessible.
              </Box>
            </Typography>
            <Typography
              variant="body1"
              sx={{
                color: COLORS.MAIN_SUB_TEXT,
                maxWidth: 600,
                mx: "auto",
                fontSize: "1.05rem",
                textAlign: "center",
              }}
            >
              We built a historical options-chain replay engine so retail
              traders can construct, price, and stress-test multi-leg strategies
              against real past market data — before risking live capital.
            </Typography>
          </Box>

          {/* Core Narrative Stream */}
          <Box
            sx={{
              width: "100%",
              display: "flex",
              flexDirection: "column",
              gap: 6,
              px: { xs: 2, sm: 4, md: 0 },
            }}
          >
            {/* The Problem Section */}
            <Box>
              <Typography
                variant="h5"
                sx={{ fontWeight: 700, mb: 2, color: COLORS.MAIN_WHITE_TEXT }}
              >
                Why We Built This
              </Typography>
              <Typography
                variant="body1"
                sx={{ color: COLORS.MAIN_SUB_TEXT, lineHeight: 1.7, mb: 2 }}
              >
                Most options traders validate a strategy by eyeballing a payoff
                diagram at a single point in time, or by trusting gut instinct
                on how a spread will behave as expiry approaches. Neither
                approach shows you how a strategy's Greeks, premium, and P&L
                actually evolve minute-by-minute as the underlying moves and
                time decays.
              </Typography>
              <Typography
                variant="body1"
                sx={{ color: COLORS.MAIN_SUB_TEXT, lineHeight: 1.7 }}
              >
                Our platform replays historical option-chain snapshots —
                strike-by-strike LTP, Open Interest, Implied Volatility, and
                Greeks — so you can step through a real trading session, build a
                strategy leg by leg, and watch exactly how it would have
                performed, before ever placing a live order.
              </Typography>
              <Divider sx={{ borderColor: COLORS.CARD_BORDER, mt: 5 }} />
            </Box>

            {/* Engine Pillars / Features Highlights */}
            <Box>
              <Typography
                variant="h5"
                sx={{ fontWeight: 700, mb: 3, color: COLORS.MAIN_WHITE_TEXT }}
              >
                How the Engine Works
              </Typography>

              <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
                <Paper
                  sx={{
                    p: 3,
                    background: COLORS.CARD_BACKGROUND,
                    border: `1px solid ${COLORS.CARD_BORDER}`,
                    borderRadius: "16px",
                    color: COLORS.MAIN_WHITE_TEXT,
                  }}
                >
                  <Typography
                    variant="h6"
                    sx={{
                      color: COLORS.GREEN_SUB_TEXT,
                      fontWeight: 700,
                      mb: 1,
                      fontSize: "1.1rem",
                    }}
                  >
                    Historical Option Chain Replay
                  </Typography>
                  <Typography
                    variant="body2"
                    sx={{ color: COLORS.MAIN_SUB_TEXT, lineHeight: 1.6 }}
                  >
                    Step through any past trading day at your own pace. For
                    every strike, we track Call and Put LTP, Open Interest,
                    Implied Volatility, and Delta — reconstructed at the exact
                    timestamp you're viewing, not just end-of-day snapshots.
                  </Typography>
                </Paper>

                <Paper
                  sx={{
                    p: 3,
                    background: COLORS.CARD_BACKGROUND,
                    border: `1px solid ${COLORS.CARD_BORDER}`,
                    borderRadius: "16px",
                    color: COLORS.MAIN_WHITE_TEXT,
                  }}
                >
                  <Typography
                    variant="h6"
                    sx={{
                      color: COLORS.GREEN_SUB_TEXT,
                      fontWeight: 700,
                      mb: 1,
                      fontSize: "1.1rem",
                    }}
                  >
                    Multi-Leg Strategy Builder
                  </Typography>
                  <Typography
                    variant="body2"
                    sx={{ color: COLORS.MAIN_SUB_TEXT, lineHeight: 1.6 }}
                  >
                    Buy or sell any strike directly from the option chain to
                    build a strategy leg by leg. We compute live P&L, net Delta,
                    Theta, Gamma, and Vega across every leg, and generate a
                    payoff chart so you can see your risk profile at a glance.
                  </Typography>
                </Paper>
              </Box>
              <Divider sx={{ borderColor: COLORS.CARD_BORDER, mt: 5 }} />
            </Box>

            <Box>
              <Typography
                variant="h5"
                sx={{ fontWeight: 700, mb: 2, color: COLORS.MAIN_WHITE_TEXT }}
              >
                Our Promise
              </Typography>
              <Box
                sx={{
                  borderLeft: `3px solid ${COLORS.GREEN_SUB_TEXT}`,
                  background: "rgba(0, 200, 150, 0.02)",
                  p: 2.5,
                  borderRadius: "0 12px 12px 0",
                }}
              >
                <Typography
                  variant="body2"
                  sx={{
                    color: COLORS.MAIN_SUB_TEXT,
                    fontStyle: "italic",
                    lineHeight: 1.6,
                  }}
                >
                  "We provide the replay engine, the historical data, and the
                  analytics — never a signal, a recommendation, or an automated
                  trading loop. Every strategy you build is entirely your own;
                  our platform simply lets you see how it would have performed
                  before you risk real capital on it."
                </Typography>
              </Box>
            </Box>
          </Box>
        </Container>
      </Box>
    </>
  );
}
