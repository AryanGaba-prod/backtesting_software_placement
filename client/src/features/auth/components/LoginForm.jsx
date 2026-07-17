import React, { useState } from "react";
import { Box, IconButton, InputAdornment } from "@mui/material";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff } from "lucide-react"; // 💡 Import modern Lucide icons
import { loginSchema } from "../../../../../shared/src/validators/authValidator";
import { PrimaryTextField } from "../../../components/ui/Input";
import { PrimaryButton } from "../../../components/ui/Button";

export default function LoginForm({ onSubmit, loading }) {
  const [showPassword, setShowPassword] = useState(false);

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

  return (
    <Box component="form" onSubmit={handleSubmit(onSubmit)} noValidate>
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
                    "&:hover": { color: "#00C896" } 
                  }}
                >
                  {/* 💡 Sized perfectly for typical input layouts using size={20} */}
                  {!showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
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
        {loading ? "Signing In..." : "Sign In"}
      </PrimaryButton>
    </Box>
  );
}