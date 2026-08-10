import React, { useState } from "react";
import { Box, Typography, IconButton, InputAdornment } from "@mui/material";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Eye, EyeOff } from "lucide-react";
import { PrimaryTextField } from "../../../components/ui/Input";
import { PrimaryButton } from "../../../components/ui/Button";
import { COLORS } from "../../../constants/colors";
import { useAuth } from "../hooks/useAuth";
import AuthLayout from "../components/AuthLayout";
import { clientChangePasswordSchema } from "../../../../../shared/src/validators/authValidator";

export default function ChangePasswordPage() {
  const [showOldPassword, setShowOldPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const { handleChangePasswordSubmit, loading } = useAuth();

  const handleMouseDownPassword = (event) => event.preventDefault();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(clientChangePasswordSchema),
    defaultValues: {
      oldPassword: "",
      newPassword: "",
      confirmPassword: "",
    },
  });

  const renderVisibilityAdornment = (isVisible, toggleFunc) => (
    <InputAdornment position="end" sx={{ mr: 1 }}>
      <IconButton
        aria-label="toggle password visibility"
        onClick={() => toggleFunc((prev) => !prev)}
        onMouseDown={handleMouseDownPassword}
        edge="end"
        sx={{
          color: "rgba(241, 245, 249, 0.4)",
          "&:hover": { color: "#00C896" },
        }}
      >
        {!isVisible ? <EyeOff size={20} /> : <Eye size={20} />}
      </IconButton>
    </InputAdornment>
  );

  return (
    <>
      <title>Change Password | QuantBack</title>
      <meta name="robots" content="noindex, nofollow" />
      <AuthLayout>
        {/* Header */}
        <Box sx={{ mb: 3, textAlign: "center" }}>
          <Typography
            variant="h4"
            component="h1"
            sx={{ fontWeight: 700, color: "#fff", mb: 1 }}
          >
            Change Password
          </Typography>
          <Typography variant="body2" sx={{ color: COLORS.MAIN_SUB_TEXT }}>
            Update your account password
          </Typography>
        </Box>

        {/* Form */}
        <Box
          component="form"
          onSubmit={handleSubmit(handleChangePasswordSubmit)}
          noValidate
        >
          {/* Old Password */}
          <PrimaryTextField
            label="Old Password"
            type={showOldPassword ? "text" : "password"}
            required
            disabled={loading}
            {...register("oldPassword")}
            error={!!errors.oldPassword}
            helperText={errors.oldPassword?.message}
            slotProps={{
              input: {
                endAdornment: renderVisibilityAdornment(
                  showOldPassword,
                  setShowOldPassword,
                ),
              },
            }}
          />

          {/* New Password */}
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
                endAdornment: renderVisibilityAdornment(
                  showNewPassword,
                  setShowNewPassword,
                ),
              },
            }}
          />

          {/* Confirm New Password */}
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
                endAdornment: renderVisibilityAdornment(
                  showConfirmPassword,
                  setShowConfirmPassword,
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
            {loading ? "Updating Password..." : "Update Password"}
          </PrimaryButton>
        </Box>
      </AuthLayout>
    </>
  );
}
