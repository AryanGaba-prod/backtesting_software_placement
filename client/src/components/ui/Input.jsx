// src/components/PrimaryTextField.jsx
import React from "react";
import { TextField, styled } from "@mui/material";
import { COLORS } from "../../constant";

// Create the custom-styled component using MUI's engine
const StyledTextField = styled(TextField)(({ theme }) => ({
  marginBottom: theme.spacing(2.5),
  
  // Custom styling for the outer wrapper container
  "& .MuiOutlinedInput-root": {
    color: "#F1F5F9",
    backgroundColor: "rgba(2, 4, 8, 0.5)",
    backdropFilter: "blur(4px)",
    borderRadius: "10px", // High-end rounded corner profile
    transition: "all 0.2s ease-in-out",

    // Default border state
    "& fieldset": {
      borderColor: "rgba(241, 245, 249, 0.12)",
      borderWidth: "1px",
      transition: "border-color 0.2s ease-in-out",
    },
    // Hover state
    "&:hover fieldset": {
      borderColor: COLORS.TEXT_FIELD_HOVER, // Glow tint on hover
    },
    // Active focused state
    "&.Mui-focused": {
      backgroundColor: COLORS.TEXT_FIELD_BACKGROUND,
      "& fieldset": {
        borderColor: COLORS.TEXT_FIELD_BORDER_COLOR, // Primary core brand color
        borderWidth: "1.5px",
        boxShadow: COLORS.TEXT_FIELD_SHADOW, // Subtle dark ambient glow
      },
    },
    // 💡 FIX: Maintain beautiful consistent styling when component is disabled
    "&.Mui-disabled": {
      backgroundColor: "rgba(2, 4, 8, 0.5)", // Maintain exact matching background base color
      opacity: 0.6, // Smoothly dims the entire container to visually indicate locked state
      "& fieldset": {
        borderColor: "rgba(241, 245, 249, 0.08) !important", // Subtle locked border line
      },
    },
    // Autocomplete background overwrite (fixes browser default yellowing)
    "& input:-webkit-autofill": {
      WebkitBoxShadow: "0 0 0 100px #060B19 inset !important",
      WebkitTextFillColor: "#F1F5F9 !important",
      borderRadius: "inherit",
    },
  },

  // 💡 FIX: Keep text readable and prevent vanishing/blacking out on disabled state
  "& .MuiOutlinedInput-input": {
    "&.Mui-disabled": {
      color: "#F1F5F9 !important", // Override browser gray out
      WebkitTextFillColor: "#F1F5F9 !important", // Force Webkit rendering engines to show text
    },
  },

  // Custom label placement styling text
  "& .MuiInputLabel-root": {
    color: "#94A3B8",
    fontSize: "0.95rem",
    "&.Mui-focused": {
      color: "#00C896", // Label text switches to brand green when active
    },
    // 💡 FIX: Keep the labels looking crisp and visible when disabled
    "&.Mui-disabled": {
      color: "rgba(148, 163, 184, 0.6)",
    },
  },
}));

// Forward ref pattern to make sure integration with form libraries works seamlessly
export const PrimaryTextField = React.forwardRef((props, ref) => {
  return (
    <StyledTextField
      fullWidth
      variant="outlined"
      inputRef={ref}
      {...props} // Spreads out label, type, value, onChange, etc. dynamically
    />
  );
});

PrimaryTextField.displayName = "PrimaryTextField";