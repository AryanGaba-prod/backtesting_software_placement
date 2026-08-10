import React from "react";
import {
  Box,
  Container,
  Typography,
  Button,
  Card,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Chip,
} from "@mui/material";
import { Check, Sparkles, Clock } from "lucide-react";
import { COLORS } from "../../constants/colors";

// right now we hard coded this but later this will be fetching directly from the plans model
const tiers = [
  {
    key: "free",
    tierRank: 0,
    title: "Free Tier",
    price: "₹0",
    period: "forever",
    description:
      "Perfect for testing basic strategy logic and getting familiar with the platform.",
    features: [
      "No saving of trade",
      "Only 1 expiry data",
      "Basic performance analytics indicators",
    ],
    buttonText: "Get Started Free",
    premium: false,
    comingSoon: false,
    accent: COLORS.MAIN_SUB_TEXT,
  },
  {
    key: "basic_3m",
    tierRank: 1,
    title: "Basic Pass",
    price: "₹2500",
    period: "3 months access",
    subPrice: "~₹833 / month",
    description:
      "Designed for serious retail traders building a consistent mechanical edge.",
    features: [
      "Unlimited backtests",
      "Minute-level historical data access",
      "10 saved strategy profiles",
      "Advanced portfolio drawdown analysis",
      "Email and chat support response within 12h",
    ],
    buttonText: "Unlock Basic Access",
    premium: true,
    comingSoon: true,
    accent: COLORS.GREEN_SUB_TEXT,
  },
  {
    key: "advance_6m",
    tierRank: 2,
    title: "Advanced Pro",
    price: "₹3,999",
    period: "6 months access",
    subPrice: "~₹666 / month",
    badge: "Save 20%",
    description:
      "Built for quantitative researchers handling multi-asset or high-frequency loops.",
    features: [
      "Everything in Basic Pass plus:",
      "Auto testing software",
      "Unlimited saved strategy slots",
      "Save strategy according to paper, real, or closed trade",
      "Dedicated account engineer access",
    ],
    buttonText: "Go Advanced Pro",
    premium: false,
    comingSoon: true,
    accent: COLORS.GREEN_SUB_TEXT,
  },
];

export default function Pricing() {
  return (
    <>
      <title>Pricing | QuantBack</title>
      <meta
        name="description"
        content="Compare QuantBack's Free, Basic, and Advanced plans for options strategy backtesting."
      />
      <link rel="canonical" href="https://quantback.com/pricing" />

      <Box
        sx={{
          background: COLORS.MAIN_BG_COLOR,
          minHeight: "100vh",
          pt: { xs: 12, md: 18 },
          pb: { xs: 8, md: 12 },
          position: "relative",
        }}
      >
        <Box
          sx={{
            position: "absolute",
            top: 0,
            left: "50%",
            transform: "translateX(-50%)",
            width: "90vw",
            height: "50vh",
            pointerEvents: "none",
            zIndex: 0,
            overflow: "hidden",
          }}
        />

        <Container maxWidth="lg" sx={{ position: "relative", zIndex: 1 }}>
          <Box sx={{ textAlign: "center", mb: { xs: 6, md: 10 }, px: 2 }}>
            <Typography
              variant="overline"
              sx={{
                color: COLORS.GREEN_SUB_TEXT,
                fontWeight: 700,
                letterSpacing: "0.15em",
                display: "block",
                mb: 1,
              }}
            >
              Transparent Plans
            </Typography>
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
              Quant infrastructure.{" "}
              <Box
                component="span"
                sx={{
                  background: COLORS.BLUE_GRADIENT,
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                }}
              >
                Predictable pricing.
              </Box>
            </Typography>
            <Typography
              variant="body1"
              sx={{
                color: COLORS.MAIN_SUB_TEXT,
                maxWidth: 540,
                mx: "auto",
                fontSize: "1.05rem",
              }}
            >
              Pick the structural tier your execution model needs. No hidden
              commissions, no automated recurring surprises.
            </Typography>
          </Box>

          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: {
                xs: "1fr",
                md: "repeat(2, minmax(0, 380px))",
                lg: "repeat(3, minmax(0, 360px))",
              },
              justifyContent: "center",
              gap: { xs: 5, md: 4 },
              mt: 2,
              px: { xs: 2, sm: 3, md: 0 },
              pt: 3,
              pb: 3,
            }}
          >
            {tiers.map((tier) => (
              <Card
                key={tier.title}
                sx={{
                  width: "100%",
                  ...(tier.title === "Advanced Pro" && {
                    gridColumn: { md: "1 / -1", lg: "auto" },
                    maxWidth: { md: "380px", lg: "none" },
                    justifySelf: { md: "center", lg: "auto" },
                  }),
                  display: "flex",
                  flexDirection: "column",
                  p: { xs: 3.5, md: 4 },
                  borderRadius: "24px",
                  border: tier.premium
                    ? `1.5px solid ${COLORS.GREEN_SUB_TEXT}`
                    : `1px solid rgba(241, 245, 249, 0.08)`,
                  background:
                    "linear-gradient(135deg, rgba(6, 11, 25, 0.7) 0%, rgba(2, 4, 8, 0.95) 100%)",
                  backdropFilter: "blur(12px)",
                  position: "relative",
                  overflow: "visible",
                  boxShadow: tier.premium
                    ? `0 10px 40px rgba(0, 200, 150, 0.12)`
                    : "0 20px 40px rgba(0,0,0,0.4)",
                  transition:
                    "transform 0.2s ease-in-out, box-shadow 0.2s ease-in-out",
                  "&:hover": {
                    transform: "translateY(-4px)",
                    boxShadow: tier.premium
                      ? `0 12px 45px rgba(0, 200, 150, 0.18)`
                      : `0 12px 40px rgba(59, 130, 246, 0.1)`,
                    borderColor: tier.premium
                      ? COLORS.GREEN_SUB_TEXT
                      : "rgba(241, 245, 249, 0.2)",
                  },
                }}
              >
                {(tier.comingSoon || tier.premium || tier.badge) && (
                  <Box
                    sx={{
                      position: "absolute",
                      top: 0,
                      left: 16,
                      right: 16,
                      transform: "translateY(-50%)",
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      gap: 1,
                      zIndex: 2,
                      pointerEvents: "none",
                    }}
                  >
                    {/* Left: Coming Soon */}
                    {tier.comingSoon ? (
                      <Chip
                        icon={<Clock size={12} color="#060B19" />}
                        label="Coming Soon"
                        sx={{
                          background:
                            "linear-gradient(90deg, #F59E0B 0%, #D97706 100%)",
                          color: "#060B19",
                          fontWeight: 800,
                          fontSize: "0.72rem",
                          px: 0.5,
                          border: "none",
                          pointerEvents: "auto",
                          "& .MuiChip-icon": { color: "#060B19" },
                        }}
                      />
                    ) : (
                      <Box />
                    )}

                    {tier.premium && (
                      <Chip
                        icon={<Sparkles size={12} color="#020408" />}
                        label="Most Popular"
                        sx={{
                          background: COLORS.GREEN_SUB_TEXT,
                          color: COLORS.BUTTON_TEXT_COLOR,
                          fontWeight: 700,
                          fontSize: "0.72rem",
                          px: 0.5,
                          pointerEvents: "auto",
                          "& .MuiChip-icon": { color: "#020408" },
                        }}
                      />
                    )}
                    {tier.badge && (
                      <Chip
                        label={tier.badge}
                        sx={{
                          background: COLORS.GREEN_SUB_TEXT,
                          border: `1px solid ${COLORS.BLUE_GRADIENT}`,
                          color: COLORS.BUTTON_TEXT_COLOR,
                          fontWeight: 600,
                          fontSize: "0.72rem",
                          pointerEvents: "auto",
                        }}
                      />
                    )}
                  </Box>
                )}

                <Box sx={{ mb: 3, mt: 0.5 }}>
                  <Typography
                    variant="h5"
                    sx={{
                      color: COLORS.MAIN_WHITE_TEXT,
                      fontWeight: 700,
                      mb: 1,
                    }}
                  >
                    {tier.title}
                  </Typography>
                  <Typography
                    variant="body2"
                    sx={{
                      color: COLORS.MAIN_SUB_TEXT,
                      minHeight: { xs: "auto", sm: "48px" },
                      lineHeight: 1.5,
                    }}
                  >
                    {tier.description}
                  </Typography>
                </Box>

                <Box sx={{ display: "flex", alignItems: "baseline", mb: 0.5 }}>
                  <Typography
                    variant="h3"
                    sx={{
                      color: COLORS.MAIN_WHITE_TEXT,
                      fontWeight: 800,
                      letterSpacing: "-0.02em",
                    }}
                  >
                    {tier.price}
                  </Typography>
                  <Typography
                    variant="body2"
                    sx={{ color: COLORS.MAIN_SUB_TEXT, ml: 1, fontWeight: 500 }}
                  >
                    / {tier.period}
                  </Typography>
                </Box>

                {/* Sub-price distribution breakdown */}
                <Box sx={{ minHeight: "24px", mb: 3 }}>
                  {tier.subPrice && (
                    <Typography
                      variant="caption"
                      sx={{ color: COLORS.GREEN_SUB_TEXT, fontWeight: 600 }}
                    >
                      {tier.subPrice}
                    </Typography>
                  )}
                </Box>

                <Button
                  fullWidth
                  disabled={tier.comingSoon}
                  variant={tier.premium ? "contained" : "outlined"}
                  sx={{
                    py: 1.3,
                    borderRadius: "12px",
                    textTransform: "none",
                    fontWeight: 700,
                    fontSize: "0.95rem",
                    mb: 4,
                    background: tier.premium
                      ? `linear-gradient(135deg, ${COLORS.GREEN_SUB_TEXT} 0%, ${COLORS.BLUE_GRADIENT} 100%)`
                      : "transparent",
                    color: tier.premium ? "#020408" : COLORS.MAIN_WHITE_TEXT,
                    borderColor: tier.premium
                      ? "transparent"
                      : "rgba(241, 245, 249, 0.2)",
                    boxShadow: tier.premium
                      ? "0 4px 20px rgba(0, 200, 150, 0.2)"
                      : "none",
                    "&.Mui-disabled": {
                      background: "rgba(241, 245, 249, 0.03)",
                      borderColor: "rgba(241, 245, 249, 0.05)",
                      color: "rgba(148, 163, 184, 0.35)",
                    },
                    "&:hover": {
                      background: tier.premium
                        ? `linear-gradient(135deg, ${COLORS.GREEN_SUB_TEXT} 0%, ${COLORS.BLUE_GRADIENT} 100%)`
                        : "rgba(241, 245, 249, 0.05)",
                      opacity: tier.premium ? 0.92 : 1,
                      borderColor: COLORS.MAIN_WHITE_TEXT,
                    },
                  }}
                >
                  {tier.comingSoon ? "Coming Soon" : tier.buttonText}
                </Button>

                <Box sx={{ flexGrow: 1 }}>
                  <Typography
                    variant="caption"
                    sx={{
                      color: COLORS.MAIN_WHITE_TEXT,
                      fontWeight: 700,
                      textTransform: "uppercase",
                      letterSpacing: "0.05em",
                      display: "block",
                      mb: 2,
                    }}
                  >
                    Included Capabilities:
                  </Typography>
                  <List sx={{ p: 0, m: 0 }}>
                    {tier.features.map((feature, i) => (
                      <ListItem
                        key={i}
                        sx={{ px: 0, py: 0.75, alignItems: "flex-start" }}
                      >
                        <ListItemIcon sx={{ minWidth: "24px", mt: "2px" }}>
                          <Check
                            size={14}
                            color={tier.accent}
                            strokeWidth={3}
                          />
                        </ListItemIcon>
                        <ListItemText
                          primary={feature}
                          disableTypography
                          sx={{
                            margin: 0,
                            color: feature.includes("Everything in")
                              ? COLORS.MAIN_WHITE_TEXT
                              : COLORS.MAIN_SUB_TEXT,
                            fontSize: "0.85rem",
                            lineHeight: 1.4,
                            fontWeight: feature.includes("Everything in")
                              ? 600
                              : 400,
                          }}
                        />
                      </ListItem>
                    ))}
                  </List>
                </Box>
              </Card>
            ))}
          </Box>
        </Container>
      </Box>
    </>
  );
}
