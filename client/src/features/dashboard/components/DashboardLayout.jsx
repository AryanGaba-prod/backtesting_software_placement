import React from "react";
import { Box, Container } from "@mui/material";
import { COLORS } from "../../../constants/colors";

export default function DashboardLayout({ children }) {
  return (
    <Box
      sx={{
        background: COLORS.MAIN_BG_COLOR,
        backgroundColor: "#020408", // Clean, leak-free pitch dark layer
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        position: "relative",
        overflowX: "hidden",
        pt: 16, // Lower padding than Auth to maximize upper dashboard fold space
        pb: 4,
        backgroundAttachment: "fixed",
      }}
    >
    {children}
    </Box>
  );
}