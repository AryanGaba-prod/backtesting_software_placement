import React from "react";
import { Box, Container, Typography, Divider } from "@mui/material";

const COLORS = {
  BG_GRADIENT: "linear-gradient(180deg, #060B19 0%, #020408 100%)",
  MAIN_WHITE: "#F1F5F9",
  SUB_TEXT: "#94A3B8",
  BRAND_GREEN: "#00C896",
  BRAND_BLUE: "#3B82F6",
  CARD_BORDER: "rgba(241, 245, 249, 0.08)",
};

export default function PrivacyPolicy() {
  return (
    <Box
      sx={{
        background: COLORS.BG_GRADIENT,
        minHeight: "100vh",
        pt: { xs: 12, md: 18 },
        pb: { xs: 8, md: 12 },
        color: COLORS.MAIN_WHITE,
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
              color: COLORS.BRAND_GREEN,
              fontWeight: 700,
              letterSpacing: "0.15em",
              display: "block",
              mb: 1,
              textAlign: "center"
            }}
          >
            Data Governance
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
            Privacy Policy
          </Typography>
          <Typography 
            variant="body2" 
            sx={{ 
              color: COLORS.SUB_TEXT, 
              fontSize: "0.95rem",
              textAlign: "center" 
            }}
          >
            Last Updated: June 2026 • Your strategy isolation parameters matter to us.
          </Typography>
        </Box>

        {/* Document Content Stream */}
        <Box
          sx={{
            width: "100%",
            display: "flex",
            flexDirection: "column",
            gap: 5,
            px: { xs: 2, sm: 4, md: 0 }
          }}
        >
          {/* Section 1 */}
          <Box id="strategy-isolation">
            <Typography variant="h5" sx={{ fontWeight: 700, mb: 2, color: COLORS.MAIN_WHITE }}>
              1. Strategy Isolation & IP Security
            </Typography>
            <Typography variant="body1" sx={{ color: COLORS.SUB_TEXT, lineHeight: 1.7 }}>
              Your quantitative logic, indicator variables, and mathematical weights represent critical intellectual property. All algorithmic parameters processed inside our system execute completely within transient sandbox layers. We do not inspect, retain, or log the core formulas of your backtests.
            </Typography>
            <Divider sx={{ borderColor: COLORS.CARD_BORDER, mt: 4 }} />
          </Box>

          {/* Section 2 */}
          <Box id="data-collection">
            <Typography variant="h5" sx={{ fontWeight: 700, mb: 2, color: COLORS.MAIN_WHITE }}>
              2. Technical Data We Collect
            </Typography>
            <Typography variant="body1" sx={{ color: COLORS.SUB_TEXT, lineHeight: 1.7, mb: 2 }}>
              To maintain engine health and prevent denial-of-service disruptions, our infrastructure logging pipelines monitor:
            </Typography>
            <Box component="ul" sx={{ color: COLORS.SUB_TEXT, pl: 3, lineHeight: 1.8 }}>
              <li>Compute payload weights (e.g., historical candle request span limits).</li>
              <li>Network transmission metadata, client-facing node IDs, and browser footprints.</li>
              <li>Authentication states required to track structural rate limits across your API profile.</li>
            </Box>
            <Divider sx={{ borderColor: COLORS.CARD_BORDER, mt: 4 }} />
          </Box>

          {/* Section 3 */}
          <Box id="data-retention">
            <Typography variant="h5" sx={{ fontWeight: 700, mb: 2, color: COLORS.MAIN_WHITE }}>
              3. Retention Architecture
            </Typography>
            <Typography variant="body1" sx={{ color: COLORS.SUB_TEXT, lineHeight: 1.7, mb: 2 }}>
              Account setups, profile parameters, and historical subscription tiers reside inside encrypted cluster blocks. Operational backtest logs are handled under a distinct garbage-collection cadence:
            </Typography>
            <Box 
              sx={{ 
                borderLeft: `3px solid ${COLORS.BRAND_BLUE}`, 
                background: "rgba(59, 130, 246, 0.03)", 
                p: 2.5, 
                borderRadius: "0 12px 12px 0",
              }}
            >
              <Typography variant="body2" sx={{ color: COLORS.SUB_TEXT, fontStyle: "italic", lineHeight: 1.6 }}>
                "Transient execution arrays, intermediate data slices, and generated vector chart outputs are held in high-speed caching memory pools and automatically cleared out less than 24 hours after your simulation loop finishes running."
              </Typography>
            </Box>
            <Divider sx={{ borderColor: COLORS.CARD_BORDER, mt: 4 }} />
          </Box>

          {/* Section 4 */}
          <Box id="third-party">
            <Typography variant="h5" sx={{ fontWeight: 700, mb: 2, color: COLORS.MAIN_WHITE }}>
              4. Third-Party Data Handlers
            </Typography>
            <Typography variant="body1" sx={{ color: COLORS.SUB_TEXT, lineHeight: 1.7 }}>
              Our data processing architecture connects securely with verified financial feed endpoints to match individual tick movements. No user demographic indicators, credit structures, or payment token histories are ever leaked, exposed, or traded to advertising arrays or corporate brokers.
            </Typography>
            <Divider sx={{ borderColor: COLORS.CARD_BORDER, mt: 4 }} />
          </Box>

          {/* Section 5 */}
          <Box id="security-rights">
            <Typography variant="h5" sx={{ fontWeight: 700, mb: 2, color: COLORS.MAIN_WHITE }}>
              5. Operator Control & Deletion Rights
            </Typography>
            <Typography variant="body1" sx={{ color: COLORS.SUB_TEXT, lineHeight: 1.7 }}>
              You maintain total dominion over your operational profiling setup. You can request a total platform wipe at any point through the ticketing queue, which instantly zeroes out your database entries and terminates your pipeline authorization keys across all network nodes.
            </Typography>
          </Box>
        </Box>
      </Container>
    </Box>
  );
}