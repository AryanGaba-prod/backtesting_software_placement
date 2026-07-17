import React, { useState, useRef, useEffect } from "react";
import { Box, Typography } from "@mui/material";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { verifyOtpSchema } from "../../../../../shared/src/validators/authValidator";
import { PrimaryTextField } from "../../../components/ui/Input";
import { PrimaryButton } from "../../../components/ui/Button";

export default function OtpForm({ onSubmit, loading }) {
  // Local UI state array to drive the 6 individual text boxes
  const [otpValues, setOtpValues] = useState(Array(6).fill(""));
  const inputRefs = useRef([]);

  // React Hook Form initialization targeting our single hidden 'otp' field
  const {
    register,
    handleSubmit,
    setValue,
    trigger,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(verifyOtpSchema),
    defaultValues: { otp: "" },
    shouldUnregister: false,
  });

  // Keep React Hook Form's hidden field synchronized with the 6 visual boxes
  useEffect(() => {
    const combinedOtp = otpValues.join("");
    setValue("otp", combinedOtp);

    // If the user managed to fill out all 6 digits, clear errors or validate instantly
    if (combinedOtp.length === 6) {
      trigger("otp");
    }
  }, [otpValues, setValue, trigger]);

  // Handle value changes (typing digits)
  const handleChange = (value, index) => {
    if (value && !/^\d+$/.test(value)) return;

    const newOtpValues = [...otpValues];
    newOtpValues[index] = value.slice(-1); // Snag only the last entered digit
    setOtpValues(newOtpValues);

    // Forward shift focus loop
    if (value && index < 5) {
      inputRefs.current[index + 1].focus();
    }
  };

  // Handle key controls (Backspace & Arrow Navigation)
  const handleKeyDown = (e, index) => {
    if (e.key === "Backspace") {
      if (!otpValues[index] && index > 0) {
        const newOtpValues = [...otpValues];
        newOtpValues[index - 1] = "";
        setOtpValues(newOtpValues);
        inputRefs.current[index - 1].focus();
      }
    } else if (e.key === "ArrowLeft" && index > 0) {
      inputRefs.current[index - 1].focus();
    } else if (e.key === "ArrowRight" && index < 5) {
      inputRefs.current[index + 1].focus();
    }
  };

  // Smart Clipboard Paste Handler
  const handlePaste = (e) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData("text").trim();
    
    if (/^\d{6}$/.test(pastedData)) {
      const newOtpValues = pastedData.split("");
      setOtpValues(newOtpValues);
      inputRefs.current[5].focus();
    }
  };

  const handleFormSubmit = (data) => {
    onSubmit(data.otp); // Sends the fully validated 6-digit string back to the parent component
  };

  return (
    <Box component="form" onSubmit={handleSubmit(handleFormSubmit)} noValidate>
      {/* 💡 Explicitly register the hidden tracking input required by React Hook Form */}
      <input type="hidden" {...register("otp")} />

      {/* Container for the 6 distinct digit inputs */}
      <Box 
        sx={{ 
          display: "flex", 
          gap: { xs: "8px", sm: "12px" }, 
          justifyContent: "space-between",
          mb: errors.otp ? "0.5rem" : "1.5rem" // Shrinks spacing slightly if error text is active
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
            error={!!errors.otp} // Highlights borders in error state red synchronously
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
                  padding: "12px 0" 
                }
              }
            }}
            sx={{
              margin: 0,
              "& .MuiOutlinedInput-root": {
                aspectRatio: "1/1",
              }
            }}
          />
        ))}
      </Box>

      {/* Renders error text beneath the entire array block uniformly */}
      {errors.otp && (
        <Typography 
          variant="caption" 
          sx={{ 
            display: "block",
            color: "#d32f2f", 
            mb: "1rem", 
            textAlign: "center",
            fontWeight: "500"
          }}
        >
          {errors.otp.message}
        </Typography>
      )}

      <PrimaryButton
        type="submit"
        fullWidth
        disabled={loading}
        sx={{
          mt: "1rem",
          fontWeight: "700",
        }}
      >
        {loading ? "Verifying..." : "Confirm Code"}
      </PrimaryButton>
    </Box>
  );
}