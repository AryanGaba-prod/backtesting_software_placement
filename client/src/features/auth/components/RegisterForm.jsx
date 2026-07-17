import React, { useState } from "react";
import { Box, IconButton, InputAdornment } from "@mui/material";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff } from "lucide-react";
import { clientRegisterSchema } from "../../../../../shared/src/validators/authValidator";
import { PrimaryTextField } from "../../../components/ui/Input";
import { PrimaryButton } from "../../../components/ui/Button";

export default function RegisterForm({ onSubmit, loading }) {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const handlePreventCopyPaste = (e) => {
    e.preventDefault();
  };

  const {
    register,
    handleSubmit,
    trigger, // 💡 Extract the trigger function from useForm
    watch,   // 💡 Extract watch to monitor password changes
    formState: { errors },
  } = useForm({
    resolver: zodResolver(clientRegisterSchema),
    defaultValues: { username: "", email: "", password: "", confirmPassword: "" },
  });

  // Intermediate submit handler to strip confirmPassword before hitting the backend
  const handleFormSubmit = (data) => {
    const { confirmPassword, ...apiData } = data;
    onSubmit(apiData);
  };

  // 1. We register the fields but add an onChange trigger to the main password field
  const passwordRegister = register("password", {
    onChange: () => {
      // If there is already an active error on confirmPassword, clear/revalidate it 
      if (errors.confirmPassword) {
        trigger("confirmPassword");
      }
    }
  });

  return (
    <Box component="form" onSubmit={handleSubmit(handleFormSubmit)} noValidate>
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
        // 2. Destructure our custom password registration containing the onChange trigger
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
                  sx={{ color: "rgba(241, 245, 249, 0.4)", "&:hover": { color: "#00C896" } }}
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
                  sx={{ color: "rgba(241, 245, 249, 0.4)", "&:hover": { color: "#00C896" } }}
                >
                  {!showConfirmPassword ? <EyeOff size={20} /> : <Eye size={20} />}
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
  );
}