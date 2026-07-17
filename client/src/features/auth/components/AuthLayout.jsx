import React from "react";
import { Box, Container } from "@mui/material";
import { COLORS } from "../../../constant";

export default function AuthLayout({ children }) {
  return (
    <Box
      sx={{
        background: COLORS.MAIN_BG_COLOR,
        backgroundColor: "#020408", // Fallback color to ensure zero white leaks
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",   // Switches alignment flow vertically
        alignItems: "center",
        justifyContent: "flex-start", // Aligns content to the top instead of center
        position: "relative",
        overflow: "hidden",
        pt: 20, // Pushes the inner form down by 160px from the absolute top safely
        pb: 4,  // Bottom padding so it doesn't clip on small screens
        backgroundAttachment: "fixed",
      }}
    >
      {/* Background radial glow */}
      <Box
        sx={{
          position: "absolute",
          width: "50vw",
          height: "50vh",
          top: "25%",
          left: "25%",
          background: "radial-gradient(circle, rgba(0,200,150,0.04) 0%, transparent 70%)",
          pointerEvents: "none",
        }}
      />

      <Container maxWidth="sm" sx={{ position: "relative", zIndex: 1 }}>
        <Box
          sx={{
            p: { xs: 4, md: 5 },
            borderRadius: "20px",
            border: "1px solid rgba(241, 245, 249, 0.08)",
            background: COLORS.CONTAINER_BOX_BG_COLOR,
            boxShadow: "0 24px 60px rgba(0, 0, 0, 0.8)",
            backdropFilter: "blur(12px)",
            mb: 2
          }}
        >
          {children}
        </Box>
      </Container>
    </Box>
  );
}