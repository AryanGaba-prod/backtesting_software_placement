import React from "react";
import { Box, Container, Typography, Divider, Paper } from "@mui/material";
import { COLORS } from "../constant";

export default function About() {
  return (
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
          mx: "auto"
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
            px: 2 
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
              textAlign: "center"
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
              textAlign: "center"
            }}
          >
            Democratizing{" "}
            <Box component="span" sx={{ background: COLORS.BLUE_GRADIENT, WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
              Quant Testing.
            </Box>
          </Typography>
          <Typography 
            variant="body1" 
            sx={{ 
              color: COLORS.MAIN_SUB_TEXT, 
              maxWidth: 600,
              mx: "auto",
              fontSize: "1.05rem",
              textAlign: "center" 
            }}
          >
            We build low-latency pipeline simulation environments so retail traders can mathematically audit their strategies before risking live capital.
          </Typography>
        </Box>

        {/* Core Narrative Stream */}
        <Box
          sx={{
            width: "100%",
            display: "flex",
            flexDirection: "column",
            gap: 6,
            px: { xs: 2, sm: 4, md: 0 }
          }}
        >
          {/* The Problem Section */}
          <Box>
            <Typography variant="h5" sx={{ fontWeight: 700, mb: 2, color: COLORS.MAIN_WHITE_TEXT }}>
              Why We Built This
            </Typography>
            <Typography variant="body1" sx={{ color: COLORS.MAIN_SUB_TEXT, lineHeight: 1.7, mb: 2 }}>
              Most systematic traders fail not because their underlying logic is broken, but because their verification tools are inadequate. Running manual spreadsheet tallies or trusting generic, look-ahead biased testing packages yields false positives that vanish completely upon live order book interaction.
            </Typography>
            <Typography variant="body1" sx={{ color: COLORS.MAIN_SUB_TEXT, lineHeight: 1.7 }}>
              We engineered a deep historical framework that tracks true tick data and emulates real-world execution matching rules. Our architecture eliminates data leakage, survivorship bias, and magical fills to give you data curves that closely mirror actual market dynamics.
            </Typography>
            <Divider sx={{ borderColor: COLORS.CARD_BORDER, mt: 5 }} />
          </Box>

          {/* Engine Pillars / Features Highlights */}
          <Box>
            <Typography variant="h5" sx={{ fontWeight: 700, mb: 3, color: COLORS.MAIN_WHITE_TEXT }}>
              The Technical Infrastructure
            </Typography>
            
            <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
              <Paper 
                sx={{ 
                  p: 3, 
                  background: COLORS.CARD_BACKGROUND, 
                  border: `1px solid ${COLORS.CARD_BORDER}`, 
                  borderRadius: "16px",
                  color: COLORS.MAIN_WHITE_TEXT 
                }}
              >
                <Typography variant="h6" sx={{ color: COLORS.GREEN_SUB_TEXT, fontWeight: 700, mb: 1, fontSize: "1.1rem" }}>
                  High-Fidelity Historical Feeds
                </Typography>
                <Typography variant="body2" sx={{ color: COLORS.MAIN_SUB_TEXT, lineHeight: 1.6 }}>
                  Our servers aggregate deeply structured historical data sets down to the individual tick level. We maintain comprehensive records across multi-asset spectrums so you can look past simple closing prices and track intra-candle activity accurately.
                </Typography>
              </Paper>

              <Paper 
                sx={{ 
                  p: 3, 
                  background: COLORS.CARD_BACKGROUND, 
                  border: `1px solid ${COLORS.CARD_BORDER}`, 
                  borderRadius: "16px",
                  color: COLORS.MAIN_WHITE_TEXT 
                }}
              >
                <Typography variant="h6" sx={{ color: COLORS.BLUE_GRADIENT, fontWeight: 700, mb: 1, fontSize: "1.1rem" }}>
                  Slippage & Impact Modeling
                </Typography>
                <Typography variant="body2" sx={{ color: COLORS.MAIN_SUB_TEXT, lineHeight: 1.6 }}>
                  Market friction is real. Our execution sandbox factors in latency variations, bid-ask spreads, and dynamic volume constraints to simulate how your fills look during volatile order book shifts.
                </Typography>
              </Paper>
            </Box>
            <Divider sx={{ borderColor: COLORS.CARD_BORDER, mt: 5 }} />
          </Box>

          {/* Core Philosophy Callout */}
          <Box>
            <Typography variant="h5" sx={{ fontWeight: 700, mb: 2, color: COLORS.MAIN_WHITE_TEXT }}>
              Our Architectural Promise
            </Typography>
            <Box 
              sx={{ 
                borderLeft: `3px solid ${COLORS.GREEN_SUB_TEXT}`, 
                background: "rgba(0, 200, 150, 0.02)", 
                p: 2.5, 
                borderRadius: "0 12px 12px 0",
              }}
            >
              <Typography variant="body2" sx={{ color: COLORS.MAIN_SUB_TEXT, fontStyle: "italic", lineHeight: 1.6 }}>
                "We provide uncompromised compute parameters. We sell the calculation engine, data access profiles, and performance processing structures—never a black box indicator or an automated trading loop. The strategies remain completely yours; our system simply verifies their real-world structural viability."
              </Typography>
            </Box>
          </Box>
        </Box>
      </Container>
    </Box>
  );
}