import React from "react";
import { Box, Typography } from "@mui/material";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { PrimaryTextField } from "../../../components/ui/Input";
import { PrimaryButton } from "../../../components/ui/Button";
import { COLORS } from "../../../constants/colors";
import { useAuth } from "../hooks/useAuth";
import AuthLayout from "../components/AuthLayout";
import { requestEmailChangeSchema } from "../../../../../shared/src/validators/authValidator";

export default function ChangeEmailPage() {
  const { handleRequestEmailChange, loading } = useAuth();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(requestEmailChangeSchema),
    defaultValues: { newEmail: "" },
  });

  return (
    <>
      <title>Change Email | QuantBack</title>
      <meta name="robots" content="noindex, nofollow" />

      <AuthLayout>
        {/* Header */}
        <Box sx={{ mb: 3, textAlign: "center" }}>
          <Typography
            variant="h4"
            component="h1"
            sx={{ fontWeight: 700, color: "#fff", mb: 1 }}
          >
            Change Email
          </Typography>
          <Typography variant="body2" sx={{ color: COLORS.MAIN_SUB_TEXT }}>
            Enter your new email address below
          </Typography>
        </Box>

        {/* Form */}
        <Box
          component="form"
          onSubmit={handleSubmit(handleRequestEmailChange)}
          noValidate
        >
          <PrimaryTextField
            label="New Email Address"
            type="email"
            required
            disabled={loading}
            {...register("newEmail")}
            error={!!errors.newEmail}
            helperText={errors.newEmail?.message}
          />

          <PrimaryButton
            type="submit"
            fullWidth
            disabled={loading}
            sx={{ mt: "1rem", fontWeight: "700" }}
          >
            {loading ? "Updating Email..." : "Update Email"}
          </PrimaryButton>
        </Box>
      </AuthLayout>
    </>
  );
}
