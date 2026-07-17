import React from "react";
import { Box, Typography, Link, Fade, Alert } from "@mui/material";
import { useAuth } from "../hooks/useAuth";
import LoginForm from "../components/LoginForm";
import RegisterForm from "../components/RegisterForm";
import OtpForm from "../components/OtpFormPage";
import { COLORS } from "../../../constant";
import AuthLayout from "../components/AuthLayout";

export default function AuthPage() {
  const {
    step,
    loading,
    error,
    toggleAuthMode,
    handleLoginSubmit,
    handleRegisterSubmit,
    handleOtpSubmit,
  } = useAuth();

  // Handle descriptive text updates contextually
  const getHeaderMeta = () => {
    switch (step) {
      case "OTP":
        return {
          title: "Verify your identity",
          subtitle: "Get 30 days of full backtesting access free",
        };
      case "REGISTER":
        return {
          title: "Create your quant account",
          subtitle: "Get 30 days of full backtesting access free",
        };
      case "LOGIN":
      default:
        return {
          title: "Welcome back",
          subtitle: "Enter your credentials to access the platform",
        };
    }
  };

  const headerMeta = getHeaderMeta();

  return (
    <AuthLayout>
      <Box sx={{ mb: 3, textAlign: "center" }}>
        <Typography
          variant="h4"
          sx={{ fontWeight: 800, color: COLORS.MAIN_WHITE_TEXT, mb: 1 }}
        >
          {headerMeta.title}
        </Typography>
        <Typography variant="body2" sx={{ color: COLORS.MAIN_SUB_TEXT }}>
          {headerMeta.subtitle}
        </Typography>
      </Box>

      {error && (
        <Alert
          severity="error"
          sx={{ mb: 2, bgcolor: "rgba(239, 68, 68, 0.1)", color: "#FCA5A5" }}
        >
          {error}
        </Alert>
      )}

      <Box
        sx={{
          position: "relative",
          minHeight: step === "LOGIN" ? "260px" : step === "OTP" ? "200px" : "340px",
          transition: "min-height 0.3s ease-in-out",
        }}
      >
        {step === "LOGIN" && (
          <Fade in={step === "LOGIN"} timeout={300}>
            <Box>
              <LoginForm onSubmit={handleLoginSubmit} loading={loading} />
            </Box>
          </Fade>
        )}

        {step === "REGISTER" && (
          <Fade in={step === "REGISTER"} timeout={300}>
            <Box>
              <RegisterForm onSubmit={handleRegisterSubmit} loading={loading} />
            </Box>
          </Fade>
        )}

        {step === "OTP" && (
          <Fade in={step === "OTP"} timeout={300}>
            <Box>
              <OtpForm onSubmit={handleOtpSubmit} loading={loading} />
            </Box>
          </Fade>
        )}
      </Box>

      {step !== "OTP" && (
        <Box sx={{ textAlign: "center", mt: 2 }}>
          <Typography variant="body2" sx={{ color: "#94A3B8" }}>
            {step === "LOGIN" ? "Don't have an account? " : "Already have an account? "}
            <Link
              component="button"
              onClick={toggleAuthMode}
              sx={{
                color: COLORS.MAIN_SUB_TEXT,
                fontWeight: 600,
                textDecoration: "none",
                cursor: "pointer",
                verticalAlign: "baseline",
                font: "inherit",
                p: 0,
              }}
            >
              {step === "LOGIN" ? "Sign up free" : "Log in"}
            </Link>
          </Typography>
        </Box>
      )}
    </AuthLayout>
  );
}