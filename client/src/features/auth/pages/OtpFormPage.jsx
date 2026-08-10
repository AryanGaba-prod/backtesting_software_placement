import React, { useState, useRef, useEffect, useCallback } from "react";
import { Box, Typography, Link } from "@mui/material";
import { Link as RouterLink, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { clientVerifyOtpSchema } from "../../../../../shared/src/validators/authValidator";
import { PrimaryTextField } from "../../../components/ui/Input";
import { PrimaryButton } from "../../../components/ui/Button";
import { COLORS } from "../../../constants/colors";
import { useAuth } from "../hooks/useAuth";
import AuthLayout from "../components/AuthLayout"; // Adjust import path if needed

const INITIAL_TIMER = 60; // 60 seconds (1 minute)

export default function OtpFormPage() {
  const {
    handleOtpSubmit,
    handleResendOtp,
    loading,
    registeredEmail,
    otpPurpose,
  } = useAuth();
  const [checkingAccess, setCheckingAccess] = useState(true);
  const navigate = useNavigate();

  // Local UI state for 6 digit inputs
  const [otpValues, setOtpValues] = useState(Array(6).fill(""));
  const inputRefs = useRef([]);

  // Timer state
  const [timer, setTimer] = useState(INITIAL_TIMER);
  const [isResending, setIsResending] = useState(false);

  // React Hook Form setup
  const {
    register,
    handleSubmit,
    setValue,
    trigger,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(clientVerifyOtpSchema),
    defaultValues: { otp: "", email: registeredEmail || "" },
    shouldUnregister: false,
  });

  useEffect(() => {
    if (!registeredEmail || !otpPurpose) {
      const fallback =
        otpPurpose === "password_reset"
          ? "/forgot-password"
          : otpPurpose === "email_change"
            ? "/profile"
            : "/login";
      navigate(fallback, { replace: true });
      return;
    }
    setCheckingAccess(false);
  }, [otpPurpose, navigate]);

  // Countdown Interval Effect
  useEffect(() => {
    let interval = null;
    if (timer > 0) {
      interval = setInterval(() => {
        setTimer((prevTimer) => prevTimer - 1);
      }, 1000);
    } else {
      clearInterval(interval);
    }
    return () => clearInterval(interval);
  }, [timer]);

  // Keep React Hook Form hidden field synced
  useEffect(() => {
    const combinedOtp = otpValues.join("");
    setValue("otp", combinedOtp);

    if (combinedOtp.length === 6) {
      trigger("otp");
    }
  }, [otpValues, setValue, trigger]);

  // Input change handler
  const handleChange = (value, index) => {
    if (value && !/^\d+$/.test(value)) return;

    const newOtpValues = [...otpValues];
    newOtpValues[index] = value.slice(-1);
    setOtpValues(newOtpValues);

    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  // Backspace & arrow keys navigation
  const handleKeyDown = (e, index) => {
    if (e.key === "Backspace") {
      if (!otpValues[index] && index > 0) {
        const newOtpValues = [...otpValues];
        newOtpValues[index - 1] = "";
        setOtpValues(newOtpValues);
        inputRefs.current[index - 1]?.focus();
      }
    } else if (e.key === "ArrowLeft" && index > 0) {
      inputRefs.current[index - 1]?.focus();
    } else if (e.key === "ArrowRight" && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  // Clipboard paste handler
  const handlePaste = (e) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData("text").trim();

    if (/^\d{6}$/.test(pastedData)) {
      const newOtpValues = pastedData.split("");
      setOtpValues(newOtpValues);
      inputRefs.current[5]?.focus();
    }
  };

  // Handle Resend Trigger
  const handleResendClick = useCallback(async () => {
    if (timer > 0 || isResending) return;

    setIsResending(true);
    try {
      await handleResendOtp();
      setOtpValues(Array(6).fill(""));
      setTimer(INITIAL_TIMER);
    } catch (err) {
      console.error("Resend OTP failed:", err);
    } finally {
      setIsResending(false);
    }
  }, [timer, isResending, handleResendOtp]);

  const handleFormSubmit = (data) => {
    handleOtpSubmit({ email: data.email, otp: data.otp });
  };

  // Format seconds into MM:SS
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? "0" : ""}${secs}`;
  };

  // always called last after all hooks
  if (checkingAccess) return null;

  return (
    <>
      <title>Verify Code | QuantBack</title>
      <meta name="robots" content="noindex, nofollow" />
      <AuthLayout>
        {/* Header */}
        <Box sx={{ mb: 3, textAlign: "center" }}>
          <Typography
            variant="h4"
            component="h1"
            sx={{ fontWeight: 700, color: "#fff", mb: 1 }}
          >
            Verify Email
          </Typography>
          <Typography variant="body2" sx={{ color: COLORS.MAIN_SUB_TEXT }}>
            We sent a 6-digit verification code to{" "}
            <Box component="span" sx={{ color: "#fff", fontWeight: 600 }}>
              {registeredEmail || "your email"}
            </Box>
          </Typography>
        </Box>

        {/* Form */}
        <Box
          component="form"
          onSubmit={handleSubmit(handleFormSubmit)}
          noValidate
        >
          <input type="hidden" {...register("otp")} />

          {/* 6 Digit Input Group */}
          <Box
            sx={{
              display: "flex",
              gap: { xs: "8px", sm: "12px" },
              justify: "space-between",
              mb: errors.otp ? "0.5rem" : "1.5rem",
            }}
          >
            {otpValues.map((digit, index) => (
              <PrimaryTextField
                key={index}
                inputRef={(el) => (inputRefs.current[index] = el)}
                value={digit}
                onChange={(e) => handleChange(e.target.value, index)}
                onKeyDown={(e) => handleKeyDown(e, index)}
                onPaste={index === 0 ? handlePaste : undefined}
                disabled={loading}
                error={!!errors.otp}
                required
                type="text"
                slotProps={{
                  htmlInput: {
                    maxLength: 1,
                    inputMode: "numeric",
                    pattern: "[0-9]*",
                    style: {
                      textAlign: "center",
                      fontSize: "1.5rem",
                      fontWeight: "700",
                      padding: "12px 0",
                    },
                  },
                }}
                sx={{
                  margin: 0,
                  "& .MuiOutlinedInput-root": {
                    aspectRatio: "1/1",
                  },
                }}
              />
            ))}
          </Box>

          {/* Error Message */}
          {errors.otp && (
            <Typography
              variant="caption"
              sx={{
                display: "block",
                color: "#d32f2f",
                mb: "1rem",
                textAlign: "center",
                fontWeight: "500",
              }}
            >
              {errors.otp.message}
            </Typography>
          )}

          {/* Submit Button */}
          <PrimaryButton
            type="submit"
            fullWidth
            disabled={loading}
            sx={{ fontWeight: "700" }}
          >
            {loading ? "Verifying..." : "Confirm Code"}
          </PrimaryButton>

          {/* Timer / Resend Action */}
          <Box sx={{ mt: 2.5, textAlign: "center" }}>
            <Typography variant="body2" sx={{ color: COLORS.MAIN_SUB_TEXT }}>
              {timer > 0 ? (
                <>
                  Resend code in{" "}
                  <Box
                    component="span"
                    sx={{ color: "#00C896", fontWeight: 600 }}
                  >
                    {formatTime(timer)}
                  </Box>
                </>
              ) : (
                <Link
                  component="button"
                  type="button"
                  onClick={handleResendClick}
                  disabled={isResending}
                  sx={{
                    color: "#00C896",
                    fontWeight: 600,
                    textDecoration: "none",
                    cursor: "pointer",
                    display: "inline",
                    "&:hover": { textDecoration: "underline" },
                    "&.Mui-disabled": { color: "#64748B" },
                  }}
                >
                  {isResending ? "Sending..." : "Resend Code"}
                </Link>
              )}
            </Typography>
          </Box>
        </Box>

        {/* Bottom Switch Link */}
        <Box sx={{ mt: 3, textAlign: "center" }}>
          <Typography variant="body2" sx={{ color: COLORS.MAIN_SUB_TEXT }}>
            Need to change your account?{" "}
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
              Back to Sign In
            </Link>
          </Typography>
        </Box>
      </AuthLayout>
    </>
  );
}
