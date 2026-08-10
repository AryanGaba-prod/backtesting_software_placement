import React from "react";
import { useNavigate } from "react-router-dom";
import { Container, Typography, Box, Button } from "@mui/material";
import { AlertTriangle, Home, ChevronLeft } from "lucide-react";
import { COLORS } from "../constants/colors";

export default function NotFoundPage() {
  const navigate = useNavigate();

  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "#050913", // Your core deep dark application background
        p: 3,
      }}
    >
      {/* Structural Neon Blurs matching your premium landing sections */}
      <Box
        sx={{
          position: "absolute",
          width: "300px",
          height: "300px",
          background: "rgba(0, 200, 150, 0.08)",
          filter: "blur(100px)",
          top: "20%",
          left: "25%",
          pointerEvents: "none",
        }}
      />
      <Box
        sx={{
          position: "absolute",
          width: "300px",
          height: "300px",
          background: "rgba(37, 99, 235, 0.06)",
          filter: "blur(100px)",
          bottom: "20%",
          right: "25%",
          pointerEvents: "none",
        }}
      />

      {/* Main Container Core Box */}
      <Container
        maxWidth="sm"
        sx={{
          position: "relative",
          zIndex: 1,
          textAlign: "center",
          py: { xs: 6, sm: 8 },
          px: { xs: 4, sm: 6 },
          borderRadius: "24px",
          border: "1px solid rgba(241, 245, 249, 0.06)",
          background: COLORS.CONTAINER_BOX_BG_COLOR || "rgba(11, 18, 31, 0.8)",
          boxShadow: "0 20px 50px rgba(0, 0, 0, 0.6)",
          backdropFilter: "blur(16px)",
        }}
      >
        {/* Animated Warning Icon with Glow */}
        <Box
          sx={{
            display: "inline-flex",
            p: 2,
            borderRadius: "16px",
            bgcolor: "rgba(239, 68, 68, 0.1)",
            border: "1px solid rgba(239, 68, 68, 0.2)",
            boxShadow: "0 0 20px rgba(239, 68, 68, 0.15)",
            mb: 3,
          }}
        >
          <AlertTriangle size={40} color="#ef4444" />
        </Box>

        {/* 404 Status Code Big Gradient Text */}
        <Typography
          variant="h1"
          sx={{
            fontWeight: 900,
            fontSize: { xs: "5rem", sm: "6.5rem" },
            lineHeight: 1,
            letterSpacing: "-0.05em",
            background: COLORS.BLUE_GRADIENT || "linear-gradient(90deg, #3B82F6 0%, #00C896 100%)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            mb: 1,
          }}
        >
          404
        </Typography>

        {/* Informative Error Copy */}
        <Typography
          variant="h5"
          component="h2"
          sx={{
            color: COLORS.MAIN_WHITE_TEXT || "#ffffff",
            fontWeight: 700,
            mb: 1.5,
            fontSize: { xs: "1.25rem", sm: "1.5rem" },
          }}
        >
          Page Not Found
        </Typography>
        
        <Typography
          variant="body2"
          sx={{
            color: COLORS.MAIN_SUB_TEXT || "#94a3b8",
            maxWidth: "380px",
            mx: "auto",
            mb: 4,
            lineHeight: 1.6,
          }}
        >
          The route you are trying to access doesn't exist or has been shifted to a new strategy sector.
        </Typography>

        {/* Action Controls Panel */}
        <Box
          sx={{
            display: "flex",
            flexDirection: { xs: "column", sm: "row" },
            justifyContent: "center",
            gap: 2,
          }}
        >
          {/* Secondary Action: Go Back */}
          <Button
            variant="outlined"
            startIcon={<ChevronLeft size={16} />}
            onClick={() => navigate(-1)}
            sx={{
              borderColor: COLORS.CARD_BORDER || "rgba(255, 255, 255, 0.1)",
              color: COLORS.LINK_TEXT_COLOR || "#94a3b8",
              textTransform: "none",
              fontWeight: 600,
              borderRadius: "10px",
              px: 3,
              py: 1.2,
              whiteSpace: "nowrap", // Prevents broken layouts on small displays
              transition: "all 0.2s common",
              "&:hover": {
                borderColor: COLORS.TEXT_FIELD_BORDER_COLOR || "#00C896",
                color: COLORS.MAIN_WHITE_TEXT || "#ffffff",
                bgcolor: "rgba(255, 255, 255, 0.02)",
              },
            }}
          >
            Go back
          </Button>

          {/* Primary Action: Teleport Home */}
          <Button
            variant="contained"
            startIcon={<Home size={16} />}
            onClick={() => navigate("/dashboard")}
            sx={{
              background: "linear-gradient(135deg, #2563EB 0%, #1D4ED8 100%)",
              color: "#ffffff",
              textTransform: "none",
              fontWeight: 700,
              borderRadius: "10px",
              px: 3,
              py: 1.2,
              whiteSpace: "nowrap", // Safeguards button single-line behavior
              boxShadow: "0 4px 14px rgba(37, 99, 235, 0.4)",
              transition: "all 0.2s common",
              "&:hover": {
                background: "linear-gradient(135deg, #3B82F6 0%, #2563EB 100%)",
                boxShadow: "0 6px 20px rgba(37, 99, 235, 0.6)",
              },
            }}
          >
            Back to Dashboard
          </Button>
        </Box>
      </Container>
    </Box>
  );
}