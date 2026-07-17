import React from "react";
import { Button } from "@mui/material";
import { COLORS } from "../../constant"; // Adjust path if needed

export function PrimaryButton({ children, sx, ...props }) {
  return (
    <Button
      variant="contained"
      {...props}
      sx={{
        px: 2.8,
        py: 1,
        fontSize: "0.875rem",
        fontWeight: 600,
        textTransform: "none",
        borderRadius: "8px",
        background: COLORS.BUTTON_COLOR,
        color: COLORS.BUTTON_TEXT_COLOR,
        boxShadow: "0 4px 20px rgba(0,200,150,0.15)",
        transition: "all 0.3s ease",
        "&:hover": {
          transform: "translateY(-1px)",
          boxShadow: "0 6px 24px rgba(0,200,150,0.3)",
          opacity: 0.95,
          background: COLORS.BUTTON_COLOR, // Keeps gradient intact
        },
        ...sx, // Merges any extra runtime styles smoothly
      }}
    >
      {children}
    </Button>
  );
}

export function NavLinkButton({ children, sx, ...props }) {
  return (
    <Button
      variant="text"
      {...props}
      sx={{
        color: COLORS.LINK_TEXT_COLOR,
        fontWeight: 500,
        fontSize: "0.875rem",
        textTransform: "none",
        px: 2,
        py: 0.75,
        borderRadius: "8px",
        transition: "all 0.25s ease",
        "&:hover": {
          color: "#F8FAFC",
          // THEME FIX: Uses a high-tech blue tint instead of generic flat white alpha overlays
          background: "rgba(59, 130, 246, 0.05)",
        },
        ...sx, // Merges custom overrides flawlessly
      }}
    >
      {children}
    </Button>
  );
}

export function SecondaryButton({ children, sx, ...props }) {
  return (
    <Button
      variant="outlined"
      size="large"
      {...props}
      sx={{
        px: 4,
        py: 1.4,
        fontSize: "0.95rem",
        fontWeight: 500,
        textTransform: "none",
        borderRadius: "10px",
        borderColor: "rgba(59, 130, 246, 0.25)",
        color: "#94A3B8",
        background: "rgba(59, 130, 246, 0.02)",
        transition: "all 0.3s ease",
        "&:hover": {
          borderColor: "rgba(59, 130, 246, 0.45)",
          background: "rgba(59, 130, 246, 0.06)",
          color: "#F8FAFC",
          transform: "translateY(-1px)",
        },
        ...sx, // Merges custom overrides cleanly
      }}
    >
      {children}
    </Button>
  );
}
