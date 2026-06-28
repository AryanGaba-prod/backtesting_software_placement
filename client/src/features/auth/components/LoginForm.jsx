import React from "react";
import { Box, TextField, Button } from "@mui/material";
import { PrimaryTextField } from "../../../components/ui/Input";
import { PrimaryButton } from "../../../components/ui/Button";

// Standard production sx configuration object for clean dark text fields
const fieldStyles = {
  mb: 2.5,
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

export default function LoginForm() {
  const handleSubmit = (e) => {
    e.preventDefault();
    // Connect production handling logic here
  };

  return (
    <Box component="form" onSubmit={handleSubmit} noValidate>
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

      {/* <Button
        type="submit"
        fullWidth
        variant="contained"
        sx={{
          py: 1.4,
          mt: 1,
          fontWeight: 600,
          textTransform: "none",
          borderRadius: "10px",
          background: "linear-gradient(135deg, #00C896 0%, #3B82F6 100%)",
          color: "#020408",
          "&:hover": { opacity: 0.95 },
        }}
      >
        Sign In
      </Button> */}

      <PrimaryButton
        type="submit"
        fullWidth
        sx={{
          mt : '1rem',
          fontWeight : '700'
        }}
      >
        Sign In
      </PrimaryButton>
    </Box>
  );
}
