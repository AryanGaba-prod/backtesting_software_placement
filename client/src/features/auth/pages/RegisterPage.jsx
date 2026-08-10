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
import { clientRegisterSchema } from "../../../../../shared/src/validators/authValidator";
import { PrimaryTextField } from "../../../components/ui/Input";
import { PrimaryButton } from "../../../components/ui/Button";
import { COLORS } from "../../../constants/colors";
import { useAuth } from "../hooks/useAuth";
import AuthLayout from "../components/AuthLayout"; // Adjust import path if needed
import { useAuthStore } from "../../../store/authStore";

export default function RegisterPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const { handleRegisterSubmit, loading } = useAuth();

    const navigate = useNavigate();
    const accessToken = useAuthStore((state) => state.accessToken);
  
    useEffect(() => {
      if (accessToken) {
        navigate("/dashboard", { replace: true });
      }
    }, [accessToken, navigate]);
  

  const handlePreventCopyPaste = (e) => {
    e.preventDefault();
  };

  const {
    register,
    handleSubmit,
    trigger,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(clientRegisterSchema),
    defaultValues: {
      username: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
  });

  const handleFormSubmit = (data) => {
    const { confirmPassword, ...apiData } = data;
    handleRegisterSubmit(apiData);
  };

  const passwordRegister = register("password", {
    onChange: () => {
      if (errors.confirmPassword) {
        trigger("confirmPassword");
      }
    },
  });

  return (
    <>
      <title>Register | QuantBack</title>
      <meta
        name="description"
        content="Create your QuantBack account to start backtesting options strategies with high-performance historical data."
      />

      <AuthLayout>
        {/* Header */}
        <Box sx={{ mb: 3, textAlign: "center" }}>
          <Typography
            variant="h4"
            component="h1"
            sx={{ fontWeight: 700, color: "#fff", mb: 1 }}
          >
            Create Account
          </Typography>
          <Typography variant="body2" sx={{ color: COLORS.MAIN_SUB_TEXT }}>
            Join us today and get started
          </Typography>
        </Box>

        {/* Form */}
        <Box
          component="form"
          onSubmit={handleSubmit(handleFormSubmit)}
          noValidate
        >
          <PrimaryTextField
            label="Username"
            type="text"
            required
            disabled={loading}
            {...register("username")}
            error={!!errors.username}
            helperText={errors.username?.message}
          />

          <PrimaryTextField
            label="Email Address"
            type="email"
            required
            disabled={loading}
            {...register("email")}
            error={!!errors.email}
            helperText={errors.email?.message}
          />

          {/* Password Field */}
          <PrimaryTextField
            label="Password"
            type={showPassword ? "text" : "password"}
            required
            disabled={loading}
            {...passwordRegister}
            error={!!errors.password}
            helperText={errors.password?.message}
            onPaste={handlePreventCopyPaste}
            onCopy={handlePreventCopyPaste}
            slotProps={{
              input: {
                endAdornment: (
                  <InputAdornment position="end" sx={{ mr: 1 }}>
                    <IconButton
                      aria-label="toggle password visibility"
                      onClick={() => setShowPassword((prev) => !prev)}
                      onMouseDown={(e) => e.preventDefault()}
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

          {/* Confirm Password Field */}
          <PrimaryTextField
            label="Confirm Password"
            type={showConfirmPassword ? "text" : "password"}
            required
            disabled={loading}
            {...register("confirmPassword")}
            error={!!errors.confirmPassword}
            helperText={errors.confirmPassword?.message}
            onPaste={handlePreventCopyPaste}
            onCopy={handlePreventCopyPaste}
            slotProps={{
              input: {
                endAdornment: (
                  <InputAdornment position="end" sx={{ mr: 1 }}>
                    <IconButton
                      aria-label="toggle confirm password visibility"
                      onClick={() => setShowConfirmPassword((prev) => !prev)}
                      onMouseDown={(e) => e.preventDefault()}
                      edge="end"
                      sx={{
                        color: "rgba(241, 245, 249, 0.4)",
                        "&:hover": { color: "#00C896" },
                      }}
                    >
                      {!showConfirmPassword ? (
                        <EyeOff size={20} />
                      ) : (
                        <Eye size={20} />
                      )}
                    </IconButton>
                  </InputAdornment>
                ),
              },
            }}
          />

          <PrimaryButton
            type="submit"
            fullWidth
            disabled={loading}
            sx={{ mt: "1rem", fontWeight: "700" }}
          >
            {loading ? "Creating Account..." : "Create Account"}
          </PrimaryButton>
        </Box>

        {/* Bottom Switch Link */}
        <Box sx={{ mt: 3, textAlign: "center" }}>
          <Typography variant="body2" sx={{ color: COLORS.MAIN_SUB_TEXT }}>
            Already have an account?{" "}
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
              Sign In
            </Link>
          </Typography>
        </Box>
      </AuthLayout>
    </>
  );
}
