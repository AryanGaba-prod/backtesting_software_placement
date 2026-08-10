import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Box,
  Typography,
  IconButton,
  InputAdornment,
  Link,
  CircularProgress,
} from "@mui/material";
import { Link as RouterLink } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff } from "lucide-react";
import { clientResetPasswordSchema } from "../../../../../shared/src/validators/authValidator";
import { PrimaryTextField } from "../../../components/ui/Input";
import { PrimaryButton } from "../../../components/ui/Button";
import { COLORS } from "../../../constants/colors";
import { useAuth } from "../hooks/useAuth";
import { AuthService } from "../services/AuthService";
import { customToast } from "../../../toast/toastService";
import AuthLayout from "../components/AuthLayout";
import { MESSAGES } from "../../../constants/toastMessage";

export const ResetPasswordPage = () => {
  const navigate = useNavigate();
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [checkingSession, setCheckingSession] = useState(true);
  const { handleResetPasswordSubmit, loading, checkResetSession } = useAuth();

  useEffect(() => {
    let cancelled = false;

    checkResetSession().then((isValid) => {
      if (cancelled) return;
      if (!isValid) {
        customToast(MESSAGES.AUTH.SESSION_EXPIRED, "info");
        navigate("/login", { replace: true });
      } else {
        setCheckingSession(false);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [navigate, checkResetSession]);

  const handleToggleNewPassword = () => setShowNewPassword((prev) => !prev);
  const handleToggleConfirmPassword = () =>
    setShowConfirmPassword((prev) => !prev);
  const handleMouseDownPassword = (event) => event.preventDefault();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(clientResetPasswordSchema),
    defaultValues: { newPassword: "", confirmPassword: "" },
  });

  if (checkingSession) {
    return (
      <AuthLayout>
        <Box sx={{ display: "flex", justifyContent: "center", py: 6 }}>
          <CircularProgress />
        </Box>
      </AuthLayout>
    );
  }

  return (
    <>
      <title>Reset Password | QuantBack</title>
      <meta name="robots" content="noindex, nofollow" />
      <AuthLayout>
        <Box sx={{ mb: 3, textAlign: "center" }}>
          <Typography
            variant="h4"
            component="h1"
            sx={{ fontWeight: 700, color: "#fff", mb: 1 }}
          >
            Reset Password
          </Typography>
          <Typography variant="body2" sx={{ color: COLORS.MAIN_SUB_TEXT }}>
            Please enter your new password below
          </Typography>
        </Box>

        <Box
          component="form"
          onSubmit={handleSubmit(handleResetPasswordSubmit)}
          noValidate
        >
          <PrimaryTextField
            label="New Password"
            type={showNewPassword ? "text" : "password"}
            required
            disabled={loading}
            {...register("newPassword")}
            error={!!errors.newPassword}
            helperText={errors.newPassword?.message}
            slotProps={{
              input: {
                endAdornment: (
                  <InputAdornment position="end" sx={{ mr: 1 }}>
                    <IconButton
                      aria-label="toggle new password visibility"
                      onClick={handleToggleNewPassword}
                      onMouseDown={handleMouseDownPassword}
                      edge="end"
                      sx={{
                        color: "rgba(241, 245, 249, 0.4)",
                        "&:hover": { color: "#00C896" },
                      }}
                    >
                      {!showNewPassword ? (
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

          <PrimaryTextField
            label="Confirm New Password"
            type={showConfirmPassword ? "text" : "password"}
            required
            disabled={loading}
            {...register("confirmPassword")}
            error={!!errors.confirmPassword}
            helperText={errors.confirmPassword?.message}
            slotProps={{
              input: {
                endAdornment: (
                  <InputAdornment position="end" sx={{ mr: 1 }}>
                    <IconButton
                      aria-label="toggle confirm password visibility"
                      onClick={handleToggleConfirmPassword}
                      onMouseDown={handleMouseDownPassword}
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
            {loading ? "Resetting Password..." : "Reset Password"}
          </PrimaryButton>
        </Box>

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
              Sign In
            </Link>
          </Typography>
        </Box>
      </AuthLayout>
    </>
  );
};

export default ResetPasswordPage;
