import React from "react";
import { Box, Container, Typography, Divider } from "@mui/material";
import { COLORS } from "../constants/colors";

export default function TermsOfService() {
  const licenseRestrictions = [
    "Reverse engineer, decompile, or attempt to extract the underlying calculation logic of the platform.",
    "Attempt to bypass rate limits, submit automated or scripted requests, or overload our servers.",
    "Share, resell, or redistribute your account access, or scrape historical option-chain data for use outside this platform.",
  ];

  return (
    <>
      <title>Terms of Service | QuantBack</title>
      <meta
        name="description"
        content="Review the terms governing your use of the QuantBack backtesting platform."
      />
      <link rel="canonical" href="https://quantback.com/terms-and-conditions" />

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
                textAlign: "center",
              }}
            >
              Terms of Service
            </Typography>
            <Typography
              variant="body2"
              sx={{
                color: COLORS.MAIN_SUB_TEXT,
                fontSize: "0.95rem",
                textAlign: "center",
              }}
            >
              Last Updated: August 2026 • Please read carefully before using the
              platform.
            </Typography>
          </Box>

          {/* Legal Document Content Stream */}
          <Box
            sx={{
              width: "100%",
              display: "flex",
              flexDirection: "column",
              gap: 5,
              px: { xs: 2, sm: 4, md: 0 },
            }}
          >
            {/* Section 1 */}
            <Box id="acceptance">
              <Typography
                variant="h5"
                sx={{ fontWeight: 700, mb: 2, color: COLORS.MAIN_WHITE_TEXT }}
              >
                1. Acceptance of Terms
              </Typography>
              <Typography
                variant="body1"
                sx={{ color: COLORS.MAIN_SUB_TEXT, lineHeight: 1.7 }}
              >
                By creating an account or using this backtesting platform, you
                agree to be bound by these Terms of Service. If you do not
                accept these terms, you should not register for or use the
                service.
              </Typography>
              <Divider sx={{ borderColor: COLORS.CARD_BORDER, mt: 4 }} />
            </Box>

            {/* Section 2 */}
            <Box id="use-license">
              <Typography
                variant="h5"
                sx={{ fontWeight: 700, mb: 2, color: COLORS.MAIN_WHITE_TEXT }}
              >
                2. Platform License & Acceptable Use
              </Typography>
              <Typography
                variant="body1"
                sx={{ color: COLORS.MAIN_SUB_TEXT, lineHeight: 1.7, mb: 2 }}
              >
                We grant you a limited, non-exclusive, non-transferable license
                to use this platform to build and analyze options strategies
                against historical data. You agree not to:
              </Typography>
              <Box component="ul" sx={{ pl: 3, m: 0, listStyleType: "disc" }}>
                {licenseRestrictions.map((item, i) => (
                  <Typography
                    key={i}
                    component="li"
                    variant="body1"
                    sx={{ color: COLORS.MAIN_SUB_TEXT, lineHeight: 1.7, mb: 1 }}
                  >
                    {item}
                  </Typography>
                ))}
              </Box>
              <Divider sx={{ borderColor: COLORS.CARD_BORDER, mt: 4 }} />
            </Box>

            {/* Section 3 */}
            <Box id="data-disclaimer">
              <Typography
                variant="h5"
                sx={{ fontWeight: 700, mb: 2, color: COLORS.MAIN_WHITE_TEXT }}
              >
                3. Market Data & Accuracy Disclaimer
              </Typography>
              <Typography
                variant="body1"
                sx={{ color: COLORS.MAIN_SUB_TEXT, lineHeight: 1.7, mb: 2 }}
              >
                Historical option-chain data, including strike prices, LTP, Open
                Interest, Implied Volatility, and Greeks, is sourced from
                third-party market data providers. While we aim for accuracy:
              </Typography>
              <Box
                sx={{
                  borderLeft: `3px solid ${COLORS.BLUE_GRADIENT}`,
                  background: "rgba(59, 130, 246, 0.03)",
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
                  "Past performance shown in a backtest does not guarantee
                  future results. Our simulations do not account for real-world
                  factors such as slippage, order execution delays, or liquidity
                  constraints — backtest results are estimates for research
                  purposes only, not a representation of actual trading
                  outcomes."
                </Typography>
              </Box>
              <Divider sx={{ borderColor: COLORS.CARD_BORDER, mt: 4 }} />
            </Box>

            {/* Section 4 */}
            <Box id="financial-disclaimer">
              <Typography
                variant="h5"
                sx={{ fontWeight: 700, mb: 2, color: COLORS.MAIN_WHITE_TEXT }}
              >
                4. No Financial Advice
              </Typography>
              <Typography
                variant="body1"
                sx={{ color: COLORS.MAIN_SUB_TEXT, lineHeight: 1.7 }}
              >
                This platform is a research and analysis tool only. No strategy,
                payoff chart, P&L figure, or Greek value displayed on this
                platform constitutes financial advice or a recommendation to
                buy, sell, or hold any financial instrument. Any trading
                decisions you make are made entirely at your own discretion and
                risk.
              </Typography>
              <Divider sx={{ borderColor: COLORS.CARD_BORDER, mt: 4 }} />
            </Box>

            {/* Section 5 */}
            <Box id="liability">
              <Typography
                variant="h5"
                sx={{ fontWeight: 700, mb: 2, color: COLORS.MAIN_WHITE_TEXT }}
              >
                5. Limitation of Liability
              </Typography>
              <Typography
                variant="body1"
                sx={{ color: COLORS.MAIN_SUB_TEXT, lineHeight: 1.7 }}
              >
                To the fullest extent permitted by law, we and our team are not
                liable for any trading losses, missed opportunities, or
                financial decisions made based on information from this
                platform, nor for any service interruptions, data inaccuracies,
                or technical issues arising from our infrastructure or
                third-party data providers.
              </Typography>
            </Box>
          </Box>
        </Container>
      </Box>
    </>
  );
}
