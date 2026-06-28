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

export default function TermsOfService() {
  return (
    <Box
      sx={{
        background: COLORS.BG_GRADIENT,
        minHeight: "100vh",
        pt: { xs: 12, md: 18 },
        pb: { xs: 8, md: 12 },
        color: COLORS.MAIN_WHITE,
        // Forces the root container to center its own children regardless of parent constraints
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "flex-start",
        width: "100%",
      }}
    >
      {/* Container max-width set to 'md' for elegant legal document readability */}
      <Container 
        maxWidth="md" 
        sx={{ 
          display: "flex", 
          flexDirection: "column", 
          alignItems: "center",
          mx: "auto" // Absolute centering fallback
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
            Legal Framework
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
            Terms of Service
          </Typography>
          <Typography 
            variant="body2" 
            sx={{ 
              color: COLORS.SUB_TEXT, 
              fontSize: "0.95rem",
              textAlign: "center" 
            }}
          >
            Last Updated: June 2026 • Please read carefully before running strategy routines.
          </Typography>
        </Box>

        {/* Legal Document Content Stream */}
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
          <Box id="acceptance">
            <Typography variant="h5" sx={{ fontWeight: 700, mb: 2, color: COLORS.MAIN_WHITE }}>
              1. Acceptance of Terms
            </Typography>
            <Typography variant="body1" sx={{ color: COLORS.SUB_TEXT, lineHeight: 1.7 }}>
              By accessing, configuring, or running computations on this backtesting application, you agree to be bound legally by these Terms of Service. If you do not accept these boundaries, your authorization to use our quantitative tools, servers, and analytical infrastructure is instantly revoked.
            </Typography>
            <Divider sx={{ borderColor: COLORS.CARD_BORDER, mt: 4 }} />
          </Box>

          {/* Section 2 */}
          <Box id="use-license">
            <Typography variant="h5" sx={{ fontWeight: 700, mb: 2, color: COLORS.MAIN_WHITE }}>
              2. Backtesting Software License
            </Typography>
            <Typography variant="body1" sx={{ color: COLORS.SUB_TEXT, lineHeight: 1.7, mb: 2 }}>
              We grant you a limited, non-exclusive, non-transferable license to execute strategy math over historical sets. You explicitly agree not to:
            </Typography>
            <Box component="ul" sx={{ color: COLORS.SUB_TEXT, pl: 3, lineHeight: 1.8 }}>
              <li>Reverse engineer, decompile, or extract proprietary backtesting engine parameters.</li>
              <li>Deploy malicious algorithmic loops or intentionally overload query pipelines.</li>
              <li>Scrape historical minute or tick databases to resell or redirect to competing setups.</li>
            </Box>
            <Divider sx={{ borderColor: COLORS.CARD_BORDER, mt: 4 }} />
          </Box>

          {/* Section 3 */}
          <Box id="data-disclaimer">
            <Typography variant="h5" sx={{ fontWeight: 700, mb: 2, color: COLORS.MAIN_WHITE }}>
              3. Market Data & Accuracy Disclaimer
            </Typography>
            <Typography variant="body1" sx={{ color: COLORS.SUB_TEXT, lineHeight: 1.7, mb: 2 }}>
              All historical metrics, tick charts, and asset profiles are sourced from third-party feeds and consolidated parsing mechanisms. While we aim for raw execution realism:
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
                "Past market structures do not guarantee future performance outcomes. Discrepancies like order book gaps, dynamic slippage simulation limits, and processing delays mean backtest curves represent mathematical estimates—never actual live fills."
              </Typography>
            </Box>
            <Divider sx={{ borderColor: COLORS.CARD_BORDER, mt: 4 }} />
          </Box>

          {/* Section 4 */}
          <Box id="financial-disclaimer">
            <Typography variant="h5" sx={{ fontWeight: 700, mb: 2, color: COLORS.MAIN_WHITE }}>
              4. No Financial Advice
            </Typography>
            <Typography variant="body1" sx={{ color: COLORS.SUB_TEXT, lineHeight: 1.7 }}>
              This environment is strictly an engineering sandbox for historical data calculation. No output, visual chart ratio, drawdown score, or pipeline analysis constitutes a solicitation to buy, short, or hold any financial instrument. Capital deployment actions are purely independent risks handled at the operator's personal liability.
            </Typography>
            <Divider sx={{ borderColor: COLORS.CARD_BORDER, mt: 4 }} />
          </Box>

          {/* Section 5 */}
          <Box id="liability">
            <Typography variant="h5" sx={{ fontWeight: 700, mb: 2, color: COLORS.MAIN_WHITE }}>
              5. Limitation of Liability
            </Typography>
            <Typography variant="body1" sx={{ color: COLORS.SUB_TEXT, lineHeight: 1.7 }}>
              Under no circumstances will our engineers, founders, or third-party data handlers be liable for live capital drawdowns, execution platform code glitches, lost algorithmic tracking profits, or hardware node interruptions caused by structural system downtime.
            </Typography>
          </Box>
        </Box>
      </Container>
    </Box>
  );
}