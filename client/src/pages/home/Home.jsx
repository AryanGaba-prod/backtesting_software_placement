import { useLocation, useNavigate } from "react-router-dom";
import { Box, Button, Container, Grid, Typography } from "@mui/material";
import {
  ArrowRight,
  BarChart2,
  History,
  LineChart,
  Layers,
  ShieldCheck,
  Gauge,
} from "lucide-react";
import PublicLayout from "../../components/layout/Layout";
import { COLORS } from "../../constants/colors";
import { PrimaryButton, SecondaryButton } from "../../components/ui/Button";
import { useEffect } from "react";

// ─── Mini sparkline SVG ────────────────────────────────────────────────────
function Sparkline({ color = "#00C896", points }) {
  const w = 120,
    h = 40;
  const max = Math.max(...points);
  const min = Math.min(...points);
  const coords = points.map((p, i) => {
    const x = (i / (points.length - 1)) * w;
    const y = h - ((p - min) / (max - min || 1)) * h;
    return `${x},${y}`;
  });
  const d = `M ${coords.join(" L ")}`;
  const fill = `M 0,${h} L ${coords.join(" L ")} L ${w},${h} Z`;

  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} fill="none">
      <defs>
        <linearGradient
          id={`grad-${color.replace("#", "")}`}
          x1="0"
          y1="0"
          x2="0"
          y2="1"
        >
          <stop offset="0%" stopColor={color} stopOpacity="0.25" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={fill} fill={`url(#grad-${color.replace("#", "")})`} />
      <path d={d} stroke={color} strokeWidth="1.5" strokeLinejoin="round" />
    </svg>
  );
}

function StatCard({ label, value, sub, points, color }) {
  return (
    <Box
      sx={{
        p: { xs: 3, md: 3.5 },
        borderRadius: "14px",
        border: "1px solid rgba(59, 130, 246, 0.12)",
        background: COLORS.CONTAINER_BOX_BG_COLOR,
        backdropFilter: "blur(8px)",
        display: "flex",
        flexDirection: "column",
        gap: 0.75,
        height: "100%",
      }}
    >
      <Typography
        variant="caption"
        sx={{
          color: "#64748B",
          letterSpacing: "0.08em",
          textTransform: "uppercase",
          fontSize: "0.75rem",
        }}
      >
        {label}
      </Typography>
      <Typography
        sx={{
          fontSize: { xs: "2rem", md: "2rem" },
          fontWeight: 700,
          letterSpacing: "-0.03em",
          color: color || "#FFFFFF",
          lineHeight: 1.1,
        }}
      >
        {value}
      </Typography>
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          mt: 0.5,
        }}
      >
        <Typography
          variant="caption"
          sx={{ color: "#94A3B8", fontSize: "0.8rem" }}
        >
          {sub}
        </Typography>
        <Sparkline color={color || "#00C896"} points={points} />
      </Box>
    </Box>
  );
}
// ─── Feature card ──────────────────────────────────────────────────────────
function FeatureCard({ icon, title, description }) {
  return (
    <Box
      sx={{
        p: 3,
        borderRadius: "14px",
        border: "1px solid rgba(59, 130, 246, 0.12)",
        background: COLORS.CONTAINER_BOX_BG_COLOR,
        backdropFilter: "blur(8px)",
        transition: "border-color 0.25s, transform 0.25s",
        "&:hover": {
          borderColor: "rgba(0,200,150,0.3)",
          transform: "translateY(-2px)",
        },
        height: "100%",
      }}
    >
      <Box
        sx={{
          width: 42,
          height: 42,
          borderRadius: "10px",
          background: "rgba(0, 200, 150, 0.08)",
          border: "1px solid rgba(0, 200, 150, 0.2)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          mb: 2,
          color: "#00C896",
        }}
      >
        {icon}
      </Box>
      <Typography
        variant="h6"
        sx={{
          fontWeight: 600,
          mb: 1,
          fontSize: "1rem",
          color: COLORS.MAIN_WHITE_TEXT,
        }}
      >
        {title}
      </Typography>
      <Typography
        variant="body2"
        sx={{
          color: COLORS.MAIN_SUB_TEXT,
          lineHeight: 1.7,
        }}
      >
        {description}
      </Typography>
    </Box>
  );
}

// ─── Step row ──────────────────────────────────────────────────────────────
function Step({ index, title, description, last }) {
  return (
    <Box sx={{ display: "flex", gap: 2.5, position: "relative" }}>
      {!last && (
        <Box
          sx={{
            position: "absolute",
            left: 19,
            top: 42,
            width: 2,
            height: "calc(100% + 16px)",
            background:
              "linear-gradient(180deg, rgba(0,200,150,0.3) 0%, transparent 100%)",
          }}
        />
      )}
      <Box
        sx={{
          width: 40,
          height: 40,
          borderRadius: "50%",
          border: "2px solid rgba(0,200,150,0.4)",
          background: "rgba(0,200,150,0.07)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flexShrink: 0,
          zIndex: 1,
        }}
      >
        <Typography
          sx={{
            fontFamily: '"JetBrains Mono", monospace',
            fontSize: "0.75rem",
            fontWeight: 700,
            color: "#00C896",
          }}
        >
          {String(index).padStart(2, "0")}
        </Typography>
      </Box>
      <Box sx={{ pb: last ? 0 : 4 }}>
        <Typography
          variant="h6"
          sx={{
            fontWeight: 600,
            mb: 0.5,
            fontSize: "0.95rem",
            color: COLORS.MAIN_WHITE_TEXT,
          }}
        >
          {title}
        </Typography>
        <Typography
          variant="body2"
          sx={{
            color: COLORS.MAIN_SUB_TEXT,
            lineHeight: 1.7,
          }}
        >
          {description}
        </Typography>
      </Box>
    </Box>
  );
}

// ─── Page ──────────────────────────────────────────────────────────────────
export default function HomePage() {
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (location.hash) {
      const element = document.querySelector(location.hash);
      if (element) {
        element.scrollIntoView({ behavior: "smooth" });
        navigate(location.pathname, { replace: true });
      }
    }
  }, [location, navigate]);

  const stats = [
    {
      label: "STRIKES TRACKED PER CHAIN",
      value: "40+",
      sub: "Full chain, every expiry",
      color: "#00C896",
      points: [10, 14, 18, 22, 25, 28, 31.8],
    },
    {
      label: "GREEKS RECOMPUTED",
      value: "Δ Θ Γ V",
      sub: "Delta, Theta, Gamma, Vega",
      color: "#3B82F6",
      points: [2.1, 4.5, 3.2, 8.9, 7.4, 11.2, 14.6],
    },
    {
      label: "REPLAY GRANULARITY",
      value: "Tick-level",
      sub: "Not just EOD snapshots",
      color: "#F59E0B",
      points: [0, -2.1, -5.4, -1.2, -8.3, -4.1, -1.5],
    },
    {
      label: "SIGNALS PROVIDED",
      value: "0",
      sub: "Your strategy, your call",
      color: "#F43F5E",
      points: [0, -1.1, -0.8, -2.5, -1.9, -3.1, -3.4],
    },
  ];

  const features = [
    {
      icon: <History size={20} />,
      title: "Historical option-chain replay",
      description:
        "Step through any past trading session at your own pace. Every strike carries Call and Put LTP, Open Interest, and Implied Volatility, reconstructed at the exact timestamp you're viewing.",
    },
    {
      icon: <Layers size={20} />,
      title: "Multi-leg strategy builder",
      description:
        "Buy or sell any strike directly from the chain — combine calls and puts into spreads, straddles, or custom multi-leg positions with as many legs as your strategy needs.",
    },
    {
      icon: <BarChart2 size={20} />,
      title: "Live payoff & Greeks",
      description:
        "Every leg you add recalculates net Delta, Theta, Gamma, and Vega instantly, alongside a payoff chart showing max profit, max loss, and breakeven points at expiry.",
    },
    {
      icon: <LineChart size={20} />,
      title: "Real intrinsic-value payoff math",
      description:
        "Payoff curves are built from actual expiry intrinsic-value calculations across every leg — not approximations — so max profit, max loss, and breakevens reflect real strategy risk.",
    },
    {
      icon: <Gauge size={20} />,
      title: "Minute-by-minute evolution",
      description:
        "Watch how a spread's P&L, premium, and Greeks actually move as the underlying shifts and time decays, instead of judging a strategy off a single static snapshot.",
    },
    {
      icon: <ShieldCheck size={20} />,
      title: "No signals, no automation",
      description:
        "This is a replay and analytics engine, nothing more. We never suggest a trade or place one for you — every strategy on the platform is entirely your own construction.",
    },
  ];

  const steps = [
    {
      title: "Pick a session to replay",
      description:
        "Choose a past trading day and instrument. The full option chain loads, strike by strike, exactly as it looked at that point in time.",
    },
    {
      title: "Build your strategy leg by leg",
      description:
        "Buy or sell calls and puts straight from the chain. Mix as many legs as you need — spreads, straddles, condors, or anything custom.",
    },
    {
      title: "Watch the payoff update live",
      description:
        "As you add or adjust legs, net Greeks and the payoff chart recalculate instantly, showing max profit, max loss, and breakevens.",
    },
    {
      title: "Step through and see what happens",
      description:
        "Replay the session forward and watch exactly how your strategy would have performed as price moved and time decayed — before risking real capital.",
    },
  ];

  return (
    <>
      <title>QuantBack — Options Strategy Backtesting</title>
      <meta
        name="description"
        content="Build, test, and analyze multi-leg options strategies against real historical option-chain data. Free to start."
      />
      <link rel="canonical" href="https://quantback.com/" />

      <Box
        sx={{
          background: COLORS.MAIN_BG_COLOR,
          minHeight: "100vh",
          backgroundAttachment: "fixed",
        }}
      >
        {/* ── HERO ───────────────────────────────────────────────────────── */}
        <Box
          sx={{
            position: "relative",
            pt: { xs: 16, md: 20 },
            pb: { xs: 10, md: 5 },
            overflow: "hidden",
          }}
        >
          <Container
            maxWidth="lg"
            sx={{ position: "relative", zIndex: 1 }}
            disableGutters
          >
            <Box sx={{ textAlign: "center", mb: 6, px: 2 }}>
              <Typography
                component="h1"
                sx={{
                  fontSize: { xs: "2.6rem", sm: "3.8rem", md: "4.8rem" },
                  fontWeight: 800,
                  letterSpacing: "-0.04em",
                  lineHeight: 1.05,
                  color: COLORS.MAIN_WHITE_TEXT,
                  mb: 2.5,
                }}
              >
                Test before you
                <Box
                  component="span"
                  sx={{
                    background:
                      "linear-gradient(90deg, #00C896 0%, #3B82F6 100%)",
                    WebkitBackgroundClip: "text",
                    WebkitTextFillColor: "transparent",
                  }}
                >
                  {" "}
                  trade.
                </Box>
              </Typography>

              <Typography
                variant="h6"
                sx={{
                  color: COLORS.MAIN_SUB_TEXT,
                  fontWeight: 400,
                  maxWidth: 600,
                  mx: "auto",
                  lineHeight: 1.6,
                  fontSize: { xs: "1rem", md: "1.15rem" },
                  mb: 4.5,
                }}
              >
                Construct, price, and stress-test multi-leg options strategies
                against real historical chain data — before you risk live
                capital.
              </Typography>

              <Box
                sx={{
                  display: "flex",
                  gap: 2,
                  justifyContent: "center",
                  flexWrap: "wrap",
                }}
              >
                <PrimaryButton
                  variant="contained"
                  size="large"
                  endIcon={<ArrowRight size={18} />}
                  onClick={() => navigate("/login")}
                  sx={{ px: 4, py: 1.4 }}
                >
                  Start replaying free
                </PrimaryButton>
                {/* <SecondaryButton onClick={() => navigate("/login")}>
                  View live demo
                </SecondaryButton> */}
              </Box>

              <Typography
                variant="caption"
                sx={{
                  color: COLORS.MAIN_SUB_TEXT,
                  mt: 3,
                  display: "block",
                  fontWeight: 500,
                }}
              >
                No credit card required · 30 days free
              </Typography>
            </Box>

            <Container maxWidth="lg">
              <Grid container spacing={2.5} justifyContent="center">
                {stats.map((s) => (
                  <Grid key={s.label} size={{ xs: 12, sm: 6, md: 3 }}>
                    <StatCard {...s} />
                  </Grid>
                ))}
              </Grid>
            </Container>
          </Container>
        </Box>

        {/* ── FEATURES ───────────────────────────────────────────────────── */}
        <Box id="features" sx={{ py: { xs: 10 }, background: "transparent" }}>
          <Container maxWidth="lg">
            <Box sx={{ mb: 8, textAlign: "center" }}>
              <Typography
                variant="overline"
                sx={{
                  color: COLORS.GREEN_SUB_TEXT,
                  display: "block",
                  mb: 1,
                  fontWeight: 700,
                  letterSpacing: "0.1em",
                }}
              >
                How the engine works
              </Typography>
              <Typography
                variant="h3"
                sx={{
                  color: COLORS.MAIN_WHITE_TEXT,
                  fontWeight: 800,
                  letterSpacing: "-0.03em",
                  mb: 2,
                }}
              >
                Built for serious options traders
              </Typography>
              <Typography
                variant="body1"
                sx={{
                  color: COLORS.MAIN_SUB_TEXT,
                  maxWidth: 560,
                  mx: "auto",
                  lineHeight: 1.6,
                }}
              >
                Not a static payoff chart. See how Greeks, premium, and P&L
                actually evolve minute-by-minute as the underlying moves and
                time decays.
              </Typography>
            </Box>

            <Grid container spacing={3}>
              {features.map((f) => (
                <Grid key={f.title} size={{ xs: 12, sm: 6, md: 4 }}>
                  <FeatureCard {...f} />
                </Grid>
              ))}
            </Grid>
          </Container>
        </Box>

        {/* ── HOW IT WORKS ───────────────────────────────────────────────── */}
        <Box
          id="how-it-works"
          sx={{
            py: { xs: 10, md: 10 },
            position: "relative",
            background: "transparent",
          }}
        >
          <Container maxWidth="lg">
            <Grid container spacing={6} alignItems="center">
              <Grid size={{ xs: 12, md: 5 }}>
                <Typography
                  variant="overline"
                  sx={{
                    color: COLORS.GREEN_SUB_TEXT,
                    display: "block",
                    mb: 1,
                    fontWeight: 700,
                    letterSpacing: "0.1em",
                  }}
                >
                  The workflow
                </Typography>
                <Typography
                  variant="h3"
                  sx={{
                    color: COLORS.MAIN_WHITE_TEXT,
                    fontWeight: 800,
                    letterSpacing: "-0.03em",
                    mb: 2.5,
                  }}
                >
                  From option chain to payoff chart in minutes
                </Typography>
                <Typography
                  variant="body1"
                  sx={{ color: COLORS.MAIN_SUB_TEXT, lineHeight: 1.7 }}
                >
                  The gap between building a strategy and understanding how it
                  actually behaves should be small. We closed it.
                </Typography>
              </Grid>
              <Grid size={{ xs: 12, md: 7 }}>
                <Box sx={{ display: "flex", flexDirection: "column" }}>
                  {steps.map((step, i) => (
                    <Step
                      key={step.title}
                      index={i + 1}
                      title={step.title}
                      description={step.description}
                      last={i === steps.length - 1}
                    />
                  ))}
                </Box>
              </Grid>
            </Grid>
          </Container>
        </Box>

        {/* ── PROMISE QUOTE ──────────────────────────────────────────────── */}
        <Box sx={{ py: { xs: 6, md: 8 }, background: "transparent" }}>
          <Container maxWidth="md">
            <Box
              sx={{
                borderLeft: `3px solid ${COLORS.GREEN_SUB_TEXT}`,
                background: "rgba(0, 200, 150, 0.02)",
                p: { xs: 3, md: 4 },
                borderRadius: "0 12px 12px 0",
                textAlign: "center",
              }}
            >
              <Typography
                variant="body1"
                sx={{
                  color: COLORS.MAIN_SUB_TEXT,
                  fontStyle: "italic",
                  lineHeight: 1.7,
                  fontSize: { xs: "1rem", md: "1.1rem" },
                }}
              >
                We provide the replay engine, the historical data, and the
                analytics — never a signal, a recommendation, or an automated
                trading loop. Every strategy you build is entirely your own.
              </Typography>
            </Box>
          </Container>
        </Box>

        {/* ── BOTTOM CTA ─────────────────────────────────────────────────── */}
        <Box sx={{ py: { xs: 12, md: 10 }, background: "transparent" }}>
          <Container maxWidth="md">
            <Box
              sx={{
                textAlign: "center",
                p: { xs: 5, md: 8 },
                borderRadius: "24px",
                border: "1px solid rgba(255, 255, 255, 0.1)",
                background: COLORS.CONTAINER_BOX_BG_COLOR,
                position: "relative",
                overflow: "hidden",
              }}
            >
              <Typography
                variant="h3"
                sx={{
                  color: COLORS.MAIN_WHITE_TEXT,
                  fontWeight: 800,
                  letterSpacing: "-0.03em",
                  mb: 2,
                  fontSize: { xs: "2rem", md: "2.6rem" },
                }}
              >
                Ready to see how your strategy really performs?
              </Typography>
              <Typography
                variant="body1"
                sx={{
                  color: COLORS.MAIN_SUB_TEXT,
                  mb: 4.5,
                  maxWidth: 420,
                  mx: "auto",
                  lineHeight: 1.6,
                }}
              >
                Join traders who validate strategies against real historical
                option chains, not gut feeling.
              </Typography>
              <Button
                variant="contained"
                size="large"
                endIcon={<ArrowRight size={18} />}
                onClick={() => navigate("/login")}
                sx={{
                  px: 4.5,
                  py: 1.5,
                  fontSize: "1rem",
                  fontWeight: 600,
                  textTransform: "none",
                  borderRadius: "10px",
                  background:
                    "linear-gradient(135deg, #00C896 0%, #3B82F6 100%)",
                  color: "#020408",
                  boxShadow: "0 4px 25px rgba(0,200,150,0.25)",
                  "&:hover": {
                    boxShadow: "0 6px 30px rgba(0,200,150,0.4)",
                    opacity: 0.95,
                  },
                }}
              >
                Get started — it's free
              </Button>
            </Box>
          </Container>
        </Box>
      </Box>
    </>
  );
}
