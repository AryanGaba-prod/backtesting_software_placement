import React from "react";
import { Box, TextField, Button } from "@mui/material";
import { PrimaryTextField } from "../../../components/ui/Input";
import { PrimaryButton } from "../../../components/ui/Button";

// Reuses the identical input styling blueprint
const fieldStyles = {
  mb: 2,
  "& .MuiOutlinedInput-root": {
    color: "#F1F5F9",
    backgroundColor: "rgba(2, 4, 8, 0.5)",
    "& fieldset": { borderColor: "rgba(241, 245, 249, 0.12)" },
    "&:hover fieldset": { borderColor: "rgba(0, 200, 150, 0.4)" },
    "&.Mui-focused fieldset": { borderColor: "#00C896" },
  },
  "& .MuiInputLabel-root": {
    color: "#94A3B8",
    "&.Mui-focused": { color: "#00C896" },
  },
};

export default function RegisterForm() {
  const handleSubmit = (e) => {
    e.preventDefault();
    // Connect production registration endpoint hook here
  };

  return (
    <Box component="form" onSubmit={handleSubmit} noValidate>
      {/* <TextField fullWidth label="Full Name" type="text" required sx={fieldStyles} /> */}
      <PrimaryTextField
        label="Email Address"
        type="email"
        required
        value={""}
        // onChange={(e) => setEmail(e.target.value)}
        // disabled={loading}
      />
      <PrimaryTextField
        label="Password"
        type="password"
        required
        value={""}
        // onChange={(e) => setEmail(e.target.value)}
        // disabled={loading}
      />

      <PrimaryTextField
        label="Confirm Password"
        type="confirm_password"
        required
        value={""}
        // onChange={(e) => setEmail(e.target.value)}
        // disabled={loading}
      />

      <PrimaryButton
        type="submit"
        fullWidth
        sx={{
          mt: "1rem",
          fontWeight: "700",
        }}
      >
        Create Free Account
      </PrimaryButton>
    </Box>
  );
}
