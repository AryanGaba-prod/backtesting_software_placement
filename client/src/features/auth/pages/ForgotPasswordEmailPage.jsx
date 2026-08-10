import React, { useEffect } from "react";
import { Box, Typography, Link } from "@mui/material";
import { Link as RouterLink, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { PrimaryTextField } from "../../../components/ui/Input";
import { PrimaryButton } from "../../../components/ui/Button";
import { COLORS } from "../../../constants/colors";
import { useAuth } from "../hooks/useAuth";
import AuthLayout from "../components/AuthLayout"; // Adjust import path if needed
import { forgotPasswordSchema } from "../../../../../shared/src/validators/authValidator";
import { useAuthStore } from "../../../store/authStore";

export default function ForgotPasswordEmailPage() {
  const { handleForgotPasswordSubmit, loading } = useAuth();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: "" },
  });

    const navigate = useNavigate();
    const accessToken = useAuthStore((state) => state.accessToken);
  
    useEffect(() => {
      if (accessToken) {
        navigate("/dashboard", { replace: true });
      }
    }, [accessToken, navigate]);
  

  return (
    <>
      <title>Forgot Password | QuantBack</title>
      <meta
        name="description"
        content="Recover your QuantBack account access. Enter your email address to securely reset your password."
      />
      <AuthLayout>
        {/* Header */}
        <Box sx={{ mb: 3, textAlign: "center" }}>
          <Typography
            variant="h4"
            component="h1"
            sx={{ fontWeight: 700, color: "#fff", mb: 1 }}
          >
            Forgot Password?
          </Typography>
          <Typography variant="body2" sx={{ color: COLORS.MAIN_SUB_TEXT }}>
            Enter your registered email address and we'll send you a
            verification code.
          </Typography>
        </Box>

        {/* Form */}
        <Box
          component="form"
          onSubmit={handleSubmit(handleForgotPasswordSubmit)}
          noValidate
        >
          <PrimaryTextField
            label="Email Address"
            type="email"
            required
            disabled={loading}
            {...register("email")}
            error={!!errors.email}
            helperText={errors.email?.message}
          />

          <PrimaryButton
            type="submit"
            fullWidth
            disabled={loading}
            sx={{ mt: "1rem", fontWeight: "700" }}
          >
            {loading ? "Sending Code..." : "Send Verification Code"}
          </PrimaryButton>
        </Box>

        {/* Bottom Switch Link */}
        <Box sx={{ mt: 3, textAlign: "center" }}>
          <Typography variant="body2" sx={{ color: COLORS.MAIN_SUB_TEXT }}>
            Remember your password?{" "}
            <Link
              component={RouterLink}
              to="/login"
              sx={{
                color: "#00C896",
                fontWeight: 600,
                textDecoration: "none",
                display: "inline",
                "&:hover": { textDecoration: "underline" },
              }}
            >
              Back to Sign In
            </Link>
          </Typography>
        </Box>
      </AuthLayout>
    </>
  );
}
