import React from "react";
import { Box, Typography, Link, Fade, Alert } from "@mui/material";
import { useAuth } from "../hooks/useAuth";
import LoginForm from "../components/LoginForm";
import RegisterForm from "../components/RegisterForm";
import OtpForm from "../components/OtpFormPage";
import ForgotPasswordEmailForm from "../components/ForgotPasswordEmailForm";
import ResetPasswordForm from "../components/ResetPasswordForm";
import { COLORS } from "../../../constants/colors";
import AuthLayout from "../components/AuthLayout";

export default function AuthPage() {
  const {
    step,
    setStep,
    loading,
    error,
    toggleAuthMode,
    handleLoginSubmit,
    handleRegisterSubmit,
    handleForgotPasswordSubmit,
    handleOtpSubmit,
    handleResetPasswordSubmit,
  } = useAuth();

  const getHeaderMeta = () => {
    switch (step) {
      case "FORGOT_EMAIL":
        return {
          title: "Reset password",
          subtitle: "Enter your email to receive a verification code",
        };
      case "RESET_PASSWORD":
        return {
          title: "Set new password",
          subtitle:
            "Your new password must be different from previous passwords",
        };
      case "OTP":
        return {
          title: "Verify your identity",
          subtitle: "Enter the code sent to your email",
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
    <>
      <title>Dashboard | QuantBack</title>
      <meta name="description" content="..." />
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

        {/* Form Content Wrapper */}
        <Box sx={{ position: "relative" }}>
          {step === "LOGIN" && (
            <Fade in={step === "LOGIN"} timeout={300}>
              <Box>
                <LoginForm
                  onSubmit={handleLoginSubmit}
                  loading={loading}
                  onForgotPassword={() => setStep("FORGOT_EMAIL")}
                />
              </Box>
            </Fade>
          )}

          {step === "REGISTER" && (
            <Fade in={step === "REGISTER"} timeout={300}>
              <Box>
                <RegisterForm
                  onSubmit={handleRegisterSubmit}
                  loading={loading}
                />
              </Box>
            </Fade>
          )}

          {step === "FORGOT_EMAIL" && (
            <Fade in={step === "FORGOT_EMAIL"} timeout={300}>
              <Box>
                <ForgotPasswordEmailForm
                  onSubmit={handleForgotPasswordSubmit}
                  loading={loading}
                />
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

          {step === "RESET_PASSWORD" && (
            <Fade in={step === "RESET_PASSWORD"} timeout={300}>
              <Box>
                <ResetPasswordForm
                  onSubmit={handleResetPasswordSubmit}
                  loading={loading}
                />
              </Box>
            </Fade>
          )}
        </Box>

        {/* Footer link toggles with standardized top spacing */}
        {step !== "OTP" && step !== "RESET_PASSWORD" && (
          <Box
            sx={{
              display: "flex",
              flexWrap: "nowrap",
              alignItems: "center",
              justifyContent: "center",
              gap: 0.75,
              mt: 6, // Uniform top margin relative to whatever form is active
              px: 1,
            }}
          >
            <Typography
              variant="body2"
              sx={{
                color: "#94A3B8",
                fontSize: { xs: "0.75rem", sm: "0.85rem" },
                lineHeight: 1,
                whiteSpace: "nowrap",
              }}
            >
              {step === "FORGOT_EMAIL"
                ? "Remembered your password?"
                : step === "LOGIN"
                  ? "Don't have an account?"
                  : "Already have an account?"}
            </Typography>

            <Link
              component="button"
              type="button"
              onClick={() => {
                if (step === "FORGOT_EMAIL") {
                  setStep("LOGIN");
                } else {
                  toggleAuthMode();
                }
              }}
              sx={{
                color: COLORS.MAIN_SUB_TEXT,
                fontSize: { xs: "0.75rem", sm: "0.85rem" },
                fontWeight: 500,
                textDecoration: "none",
                cursor: "pointer",
                lineHeight: 1,
                p: 0,
                m: 0,
                whiteSpace: "nowrap",
                verticalAlign: "middle",
                transition: "color 0.2s ease-in-out",
                "&:hover": {
                  color: "#00C896",
                  textDecoration: "underline",
                },
              }}
            >
              {step === "FORGOT_EMAIL"
                ? "Log in"
                : step === "LOGIN"
                  ? "Sign up free"
                  : "Log in"}
            </Link>
          </Box>
        )}
      </AuthLayout>
    </>
  );
}
