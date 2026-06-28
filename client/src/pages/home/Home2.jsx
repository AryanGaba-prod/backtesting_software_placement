import { useNavigate } from "react-router-dom";
import { Box, Button, Chip, Container, Grid, Typography } from "@mui/material";
import {
  ArrowRight,
  BarChart2,
  Cpu,
  DatabaseZap,
  FlaskConical,
  ShieldCheck,
  Zap,
} from "lucide-react";
import PublicLayout from "../../components/layout/Layout";
import { COLORS } from "../../constant";
import { SecondaryButton } from "../../components/ui/Button";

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
        p: 2.5,
        borderRadius: "12px",
        // UPDATED: Shifted from white to our tech wireframe blue border accent
        border: "1px solid rgba(59, 130, 246, 0.12)",
        // UPDATED: Darkened slightly to sit perfectly on top of pitch black
        background: "rgba(6, 11, 25, 0.4)",
        backdropFilter: "blur(8px)",
        display: "flex",
        flexDirection: "column",
        gap: 0.5,
        minWidth: 180,
        flexShrink: 0,
      }}
    >
      <Typography
        variant="caption"
        // FIXED: Hardcoded to clean slate gray for visibility
        sx={{ color: "#64748B", letterSpacing: "0.08em", textTransform: "uppercase" }}
      >
        {label}
      </Typography>
      <Typography
        sx={{
          fontSize: "1.6rem",
          fontWeight: 700,
          letterSpacing: "-0.03em",
          // FIXED: Hardcoded fallback to clean white instead of default dark text tokens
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
        <Typography variant="caption" sx={{ color: "#94A3B8" }}>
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
        // UPDATED: Standardized to our blue tech wireframe border accent
        border: "1px solid rgba(59, 130, 246, 0.12)",
        // UPDATED: Shifted background from slate gray (17,24,39) to our theme's onyx background tint
        background: "rgba(6, 11, 25, 0.6)",
        backdropFilter: "blur(8px)",
        transition: "border-color 0.25s, transform 0.25s",
        "&:hover": {
          borderColor: "rgba(0,200,150,0.3)", // Glows your custom teal green accent on hover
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
          color: "#00C896", // FIXED: Set icon color explicitly to your theme teal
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
          color: COLORS.MAIN_WHITE_TEXT // FIXED: Forced crisp, highly visible near-white title text
        }}
      >
        {title}
      </Typography>
      <Typography
        variant="body2"
        sx={{ 
          color: COLORS.MAIN_SUB_TEXT, // FIXED: Shifted from gray to high-contrast clear slate typography
          lineHeight: 1.7 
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
      {/* Connector line */}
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
      {/* Step indicator */}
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
            color: "#00C896", // FIXED: Changed from primary.main to clear theme teal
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
            color: COLORS.MAIN_WHITE_TEXT // FIXED: Forced bright near-white for step heading visibility
          }}
        >
          {title}
        </Typography>
        <Typography
          variant="body2"
          sx={{ 
            color: COLORS.MAIN_SUB_TEXT, // FIXED: Changed from text.secondary to high-contrast slate
            lineHeight: 1.7 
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

  const stats = [
    {
      label: "SHARPE RATIO",
      value: "2.41",
      sub: "vs. 0.8 baseline",
      color: "#00C896",
      points: [1, 1.4, 1.1, 1.8, 1.6, 2.1, 2.41],
    },
    {
      label: "MAX DRAWDOWN",
      value: "-8.3%",
      sub: "S&P worst: -34%",
      color: "#F43F5E",
      points: [18, 14, 12, 15, 10, 9, 8.3],
    },
    {
      label: "WIN RATE",
      value: "67.2%",
      sub: "over 3,400 trades",
      color: "#3B82F6",
      points: [55, 58, 60, 63, 64, 66, 67.2],
    },
    {
      label: "CAGR",
      value: "+31.8%",
      sub: "5-year backtest",
      color: "#F59E0B",
      points: [10, 14, 18, 22, 25, 28, 31.8],
    },
  ];

  const features = [
    {
      icon: <DatabaseZap size={20} />,
      title: "Decades of market data",
      description:
        "Stocks, ETFs, forex, crypto, and commodities — tick-level and OHLCV — going back 20+ years.",
    },
    {
      icon: <Cpu size={20} />,
      title: "Strategy as code",
      description:
        "Write your logic in Python. Import pandas, NumPy, or TA-Lib — the environment is fully preloaded.",
    },
    {
      icon: <BarChart2 size={20} />,
      title: "Deep performance analytics",
      description:
        "Sharpe, Sortino, Calmar, drawdown curves, monthly return heatmaps — every metric that matters.",
    },
    {
      icon: <FlaskConical size={20} />,
      title: "Walk-forward testing",
      description:
        "Guard against overfitting with out-of-sample windows and Monte Carlo simulations baked in.",
    },
    {
      icon: <Zap size={20} />,
      title: "Runs in seconds",
      description:
        "Parallel execution on vectorized data. A 10-year backtest on daily bars completes in under 2 seconds.",
    },
    {
      icon: <ShieldCheck size={20} />,
      title: "Realistic cost modeling",
      description:
        "Commission, slippage, and borrow costs are built into every simulation — no fantasy numbers.",
    },
  ];

  const steps = [
    {
      title: "Write your strategy",
      description:
        "Define entry and exit logic in plain Python. Use any indicator or custom signal you want.",
    },
    {
      title: "Choose your universe and window",
      description:
        "Select instruments, date range, and data resolution. Start broad or go granular.",
    },
    {
      title: "Run the backtest",
      description:
        "Hit run. Results land in under 5 seconds with a full equity curve and trade log.",
    },
    {
      title: "Analyse and iterate",
      description:
        "Spot weaknesses in your edge, tweak parameters, re-run. The loop is built to be fast.",
    },
  ];

  return (
    // MASTER WRAPPER: Handles the continuous, high-fidelity bluish-black gradient globally
    <Box
      sx={{
        background:
          COLORS.MAIN_BG_COLOR,
        color: "#F1F5F9",
        minHeight: "100vh",
      }}
    >
      {/* ── HERO ───────────────────────────────────────────────────────── */}
      <Box
        sx={{
          position: "relative",
          pt: { xs: 16, md: 22 },
          pb: { xs: 10, md: 5 },
          overflow: "hidden",
          // Transparent backing allows the master background wrapper gradient to flow smoothly
          background: "transparent",
        }}
      >
        {/* Deep background ambient tech orbs */}
        <Box
          sx={{
            position: "absolute",
            inset: 0,
            pointerEvents: "none",
            zIndex: 0,
            "&::before": {
              content: '""',
              position: "absolute",
              top: "-15%",
              left: "50%",
              transform: "translateX(-50%)",
              width: "85vw",
              height: "65vh",
              background:
                "radial-gradient(ellipse, rgba(0,200,150,0.06) 0%, transparent 65%)",
            },
            "&::after": {
              content: '""',
              position: "absolute",
              top: "25%",
              right: "-5%",
              width: "45vw",
              height: "45vw",
              background:
                "radial-gradient(ellipse, rgba(59,130,246,0.05) 0%, transparent 65%)",
            },
          }}
        />

        <Container maxWidth="lg" sx={{ position: "relative", zIndex: 1 }}>
          <Box sx={{ textAlign: "center", mb: 6 }}>
            {/* <Chip
              label="Now in public beta"
              size="small"
              sx={{
                mb: 3,
                bgcolor: 'rgba(0,200,150,0.06)',
                color: '#00C896',
                border: '1px solid rgba(0,200,150,0.2)',
                fontWeight: 600,
                fontSize: '0.72rem',
                letterSpacing: '0.05em',
                textTransform: 'uppercase',
              }}
            /> */}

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
              Test before you{" "}
              <Box
                component="span"
                sx={{
                  background:
                    "linear-gradient(90deg, #00C896 0%, #3B82F6 100%)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                }}
              >
                trade.
              </Box>
            </Typography>

            <Typography
              variant="h6"
              sx={{
                color: COLORS.MAIN_SUB_TEXT,
                fontWeight: 400,
                maxWidth: 580,
                mx: "auto",
                lineHeight: 1.6,
                fontSize: { xs: "1rem", md: "1.15rem" },
                mb: 4.5,
              }}
            >
              Backtest any strategy against real historical market data. Know
              your edge before you risk a single dollar.
            </Typography>

            <Box
              sx={{
                display: "flex",
                gap: 2,
                justifyContent: "center",
                flexWrap: "wrap",
              }}
            >
              <Button
                variant="contained"
                size="large"
                endIcon={<ArrowRight size={18} />}
                onClick={() => navigate("/signup")}
                sx={{
                  px: 4,
                  py: 1.4,
                  fontSize: "0.95rem",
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
                Start backtesting free
              </Button>
              <SecondaryButton onClick={() => navigate("/login")}>
                View live demo
              </SecondaryButton>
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

          {/* Stats Row Wrapper */}
          <Box
            sx={{
              display: "flex",
              gap: 2,
              overflowX: "auto",
              pb: 1,
              justifyContent: { md: "center" },
              "&::-webkit-scrollbar": { display: "none" },
            }}
          >
            {stats.map((s) => (
              <StatCard key={s.label} {...s} />
            ))}
          </Box>
        </Container>
      </Box>

      {/* ── FEATURES ───────────────────────────────────────────────────── */}
      <Box
        id="features"
        sx={{ py: { xs: 10 }, background: "transparent" }}
      >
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
              Everything you need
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
              Built for serious quants
            </Typography>
            <Typography
              variant="body1"
              sx={{
                color: COLORS.MAIN_SUB_TEXT,
                maxWidth: 500,
                mx: "auto",
                lineHeight: 1.6,
              }}
            >
              Not a toy. Every feature was designed for the kind of rigour that
              real strategy development demands.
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
          // borderTop: '1px solid rgba(59, 130, 246, 0.05)',
          // borderBottom: '1px solid rgba(59, 130, 246, 0.05)',
          // Removed local gradient string background override to prevent hard layout cuts
          background: "transparent",
          "&::before": {
            content: '""',
            position: "absolute",
            inset: 0,
            background:
              "radial-gradient(ellipse at 50% 50%, rgba(59,130,246,0.03) 0%, transparent 70%)",
            pointerEvents: "none",
          },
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
                From idea to insight in minutes
              </Typography>
              <Typography
                variant="body1"
                sx={{ color: COLORS.MAIN_SUB_TEXT, lineHeight: 1.7 }}
              >
                The feedback loop between strategy idea and quantified result
                should be fast. We made it that way.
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

      {/* ── BOTTOM CTA ─────────────────────────────────────────────────── */}
      {/* FIXED: Removed corrupted background assignment inside the responsive padding config block */}
      <Box sx={{ py: { xs: 12, md: 10}, background: "transparent" }}>
        <Container maxWidth="md">
          <Box
            sx={{
              textAlign: "center",
              p: { xs: 5, md: 8 },
              borderRadius: "24px",
              border: "1px solid rgba(59, 130, 246, 0.12)",
              background:
                "linear-gradient(135deg, rgba(6, 11, 25, 0.8) 0%, rgba(2, 4, 8, 0.95) 100%)",
              position: "relative",
              overflow: "hidden",
              boxShadow: "0 20px 50px rgba(0,0,0,0.6)",
              "&::before": {
                content: '""',
                position: "absolute",
                top: "-50%",
                left: "50%",
                transform: "translateX(-50%)",
                width: "70%",
                height: "100%",
                background:
                  "radial-gradient(ellipse, rgba(0,200,150,0.05) 0%, transparent 70%)",
                pointerEvents: "none",
              },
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
              Ready to know your edge?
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
              Join traders who validate strategies with data, not gut feeling.
            </Typography>
            <Button
              variant="contained"
              size="large"
              endIcon={<ArrowRight size={18} />}
              onClick={() => navigate("/signup")}
              sx={{
                px: 4.5,
                py: 1.5,
                fontSize: "1rem",
                fontWeight: 600,
                textTransform: "none",
                borderRadius: "10px",
                background: "linear-gradient(135deg, #00C896 0%, #3B82F6 100%)",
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
  );
}
