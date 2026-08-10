import React, { useEffect, useState } from "react";
import {
  Box,
  Typography,
  IconButton,
  InputAdornment,
  Link,
} from "@mui/material";
import { Link as RouterLink, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff } from "lucide-react";
import { loginSchema } from "../../../../../shared/src/validators/authValidator";
import { PrimaryTextField } from "../../../components/ui/Input";
import { PrimaryButton } from "../../../components/ui/Button";
import { COLORS } from "../../../constants/colors";
import { useAuth } from "../hooks/useAuth";
import AuthLayout from "../components/AuthLayout"; // Adjust import path if needed
import { useAuthStore } from "../../../store/authStore";

export default function LoginPage() {
  const [showPassword, setShowPassword] = useState(false);
  const { handleLoginSubmit, loading } = useAuth();

  const navigate = useNavigate();
  const accessToken = useAuthStore((state) => state.accessToken);

  useEffect(() => {
    if (accessToken) {
      navigate("/dashboard", { replace: true });
    }
  }, [accessToken, navigate]);

  const handleClickShowPassword = () => setShowPassword((prev) => !prev);
  const handleMouseDownPassword = (event) => event.preventDefault();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  if (accessToken) return null;
  return (
    <>
      <title>Log In | QuantBack</title>
      <meta
        name="description"
        content="Log in to QuantBack to access your options strategy backtesting dashboard."
      />
      <AuthLayout>
        {/* Header */}
        <Box sx={{ mb: 3, textAlign: "center" }}>
          <Typography
            variant="h4"
            component="h1"
            sx={{ fontWeight: 700, color: "#fff", mb: 1 }}
          >
            Welcome Back
          </Typography>
          <Typography variant="body2" sx={{ color: COLORS.MAIN_SUB_TEXT }}>
            Sign in to your account to continue
          </Typography>
        </Box>

        {/* Form */}
        <Box
          component="form"
          onSubmit={handleSubmit(handleLoginSubmit)}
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

          <PrimaryTextField
            label="Password"
            type={showPassword ? "text" : "password"}
            required
            disabled={loading}
            {...register("password")}
            error={!!errors.password}
            helperText={errors.password?.message}
            slotProps={{
              input: {
                endAdornment: (
                  <InputAdornment position="end" sx={{ mr: 1 }}>
                    <IconButton
                      aria-label="toggle password visibility"
                      onClick={handleClickShowPassword}
                      onMouseDown={handleMouseDownPassword}
                      edge="end"
                      sx={{
                        color: "rgba(241, 245, 249, 0.4)",
                        "&:hover": { color: "#00C896" },
                      }}
                    >
                      {!showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                    </IconButton>
                  </InputAdornment>
                ),
              },
            }}
          />

          {/* Forgot Password Link */}
          <Box
            sx={{ display: "flex", justifyContent: "flex-end", mt: 0.5, mb: 1 }}
          >
            <Link
              component={RouterLink}
              to="/forgot-password"
              sx={{
                color: COLORS.MAIN_SUB_TEXT,
                fontSize: "0.85rem",
                fontWeight: 500,
                textDecoration: "none",
                transition: "color 0.2s ease-in-out",
                "&:hover": {
                  color: "#00C896",
                  textDecoration: "underline",
                },
              }}
            >
              Forgot password?
            </Link>
          </Box>

          <PrimaryButton
            type="submit"
            fullWidth
            disabled={loading}
            sx={{ mt: "0.5rem", fontWeight: "700" }}
          >
            {loading ? "Signing In..." : "Sign In"}
          </PrimaryButton>
        </Box>

        {/* Bottom Switch Link */}
        <Box sx={{ mt: 3, textAlign: "center" }}>
          <Typography variant="body2" sx={{ color: COLORS.MAIN_SUB_TEXT }}>
            Don't have an account?{" "}
            <Link
              component={RouterLink}
              to="/register"
              sx={{
                color: "#00C896",
                fontWeight: 600,
                textDecoration: "none",
                display: "inline",
                "&:hover": { textDecoration: "underline" },
              }}
            >
              Sign Up
            </Link>
          </Typography>
        </Box>
      </AuthLayout>
    </>
  );
}
