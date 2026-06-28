import React from "react";
import { Box, Typography, Link, Fade, Alert } from "@mui/material";
import { useAuth } from "./hooks/useAuth";
import AuthLayout from "./components/AuthLayout";
import LoginForm from "./components/LoginForm";
import RegisterForm from "./components/RegisterForm";

export default function AuthPage() {
  const {
    isLogin,
    loading,
    error,
    toggleAuthMode,
    handleLoginSubmit,
    handleRegisterSubmit,
  } = useAuth();

  return (
    <AuthLayout>
      <Box sx={{ mb: 3, textAlign: "center" }}>
        <Typography
          variant="h4"
          sx={{ fontWeight: 800, color: "#F8FAFC", mb: 1 }}
        >
          {isLogin ? "Welcome back" : "Create your quant account"}
        </Typography>
        <Typography variant="body2" sx={{ color: "#94A3B8" }}>
          {isLogin
            ? "Enter your credentials to access the platform"
            : "Get 30 days of full backtesting access free"}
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
          minHeight: isLogin ? "260px" : "340px",
          transition: "min-height 0.3s",
        }}
      >
        {isLogin ? (
          <Fade in={isLogin} timeout={300}>
            <Box>
              <LoginForm onSubmit={handleLoginSubmit} loading={loading} />
            </Box>
          </Fade>
        ) : (
          <Fade in={!isLogin} timeout={300}>
            <Box>
              <RegisterForm onSubmit={handleRegisterSubmit} loading={loading} />
            </Box>
          </Fade>
        )}
      </Box>

      <Box sx={{ textAlign: "center" }}>
        <Typography variant="body2" sx={{ color: "#94A3B8" }}>
          {isLogin ? "Don't have an account? " : "Already have an account? "}
          <Link
            component="button"
            onClick={toggleAuthMode}
            sx={{
              color: "#00C896",
              fontWeight: 600,
              textDecoration: "none",
              cursor: "pointer",
              verticalAlign: "baseline", 
              font: "inherit",
              p: 0, 
            }}
          >
            {isLogin ? "Sign up free" : "Log in"}
          </Link>
        </Typography>
      </Box>
    </AuthLayout>
  );
}
