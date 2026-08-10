// src/components/PrimaryTextField.jsx
import React from "react";
import { TextField, MenuItem, styled } from "@mui/material";
import { COLORS } from "../../constants/colors";


const StyledTextField = styled(TextField)(({ theme }) => ({
  marginBottom: theme.spacing(2.5),


  "& .MuiOutlinedInput-root": {
    color: "#F1F5F9",
    backgroundColor: "rgba(2, 4, 8, 0.5)",
    backdropFilter: "blur(4px)",
    borderRadius: "10px",
    transition: "all 0.2s ease-in-out",

    "& input": {
      colorScheme: "dark",
    },


    "& input[type='date']::-webkit-calendar-picker-indicator, & input[type='time']::-webkit-calendar-picker-indicator":
      {
        filter: "brightness(0) invert(1) !important",
        cursor: "pointer",
        opacity: 0.8,
        "&:hover": {
          opacity: 1,
        },
      },


    "& fieldset": {
      borderColor: "rgba(241, 245, 249, 0.12)",
      borderWidth: "1px",
      transition: "border-color 0.2s ease-in-out",
    },

    // Hover state
    "&:hover fieldset": {
      borderColor: COLORS.TEXT_FIELD_HOVER,
    },

    // Active focused state
    "&.Mui-focused": {
      backgroundColor: COLORS.TEXT_FIELD_BACKGROUND,
      "& fieldset": {
        borderColor: COLORS.TEXT_FIELD_BORDER_COLOR, 
        borderWidth: "1.5px",
        boxShadow: COLORS.TEXT_FIELD_SHADOW, 
      },
    },

    "&.Mui-disabled": {
      backgroundColor: "rgba(2, 4, 8, 0.5)", 
      opacity: 0.6,
      "& fieldset": {
        borderColor: "rgba(241, 245, 249, 0.08) !important",
      },
    },

    "& input:-webkit-autofill": {
      WebkitBoxShadow: "0 0 0 100px #060B19 inset !important",
      WebkitTextFillColor: "#F1F5F9 !important",
      borderRadius: "inherit",
    },
  },


  "& .MuiOutlinedInput-input": {
    "&.Mui-disabled": {
      color: "#F1F5F9 !important", 
      WebkitTextFillColor: "#F1F5F9 !important",
    },
  },


  "& .MuiInputLabel-root": {
    color: "#94A3B8",
    fontSize: "0.95rem",
    "&.Mui-focused": {
      color: COLORS.GREEN_SUB_TEXT,
    },

    "&.Mui-disabled": {
      color: "rgba(148, 163, 184, 0.6)",
    },
  },

  "& .MuiFormHelperText-root": {
    color: "#F1F5F9 !important",
    fontSize: "0.75rem",
    marginLeft: "4px",
    "&.Mui-disabled": {
      color: "#F1F5F9 !important",
      opacity: 0.9,
    },
  },


  "& .MuiSelect-icon": {
    color: "#94A3B8",
  },
}));


export const PrimaryTextField = React.forwardRef((props, ref) => {
  return (
    <StyledTextField
      fullWidth
      variant="outlined"
      inputRef={ref}
      {...props} 
    />
  );
});

PrimaryTextField.displayName = "PrimaryTextField";

const selectMenuProps = {
  slotProps: {
    paper: {
      style: {
        backgroundColor: "#000000",
        backgroundImage: "none",
      },
      sx: {
        border: "1px solid rgba(241, 245, 249, 0.12)",
        boxShadow: "0 10px 30px rgba(0, 0, 0, 0.8)",
        borderRadius: "10px",
        "& .MuiMenuItem-root": {
          fontSize: "0.875rem",
          color: "#F1F5F9",
          py: 1.2,
          "&:hover": { backgroundColor: "rgba(0, 200, 150, 0.08)" },
          "&.Mui-selected": {
            backgroundColor: "rgba(0, 200, 150, 0.15)",
            fontWeight: 600,
          },
        },
      },
    },
  },
};

export const PrimarySelect = React.forwardRef(
  ({ options = [], children, SelectProps, slotProps, ...props }, ref) => {
    return (
      <StyledTextField
        select
        fullWidth
        variant="outlined"
        inputRef={ref}
        slotProps={{
          select: {
            MenuProps: selectMenuProps,
            ...(SelectProps || {}),
            ...(slotProps?.select || {}),
          },
          ...slotProps,
        }}
        {...props}
      >
        {options.length > 0
          ? options.map((opt) => (
              <MenuItem key={opt.value} value={opt.value}>
                {opt.label}
              </MenuItem>
            ))
          : children}
      </StyledTextField>
    );
  },
);

PrimarySelect.displayName = "PrimarySelect";
