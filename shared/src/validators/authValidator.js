import { z } from "zod";

// ==========================================
// REUSABLE FIELD ATOMS
// ==========================================

const email = z
  .string({ required_error: "Email is required" })
  .trim()
  .min(1, "Email is required")
  .email("Invalid email format")
  .toLowerCase();

const password = z
  .string({ required_error: "Password is required" })
  .min(1, "Password is required")
  .min(6, "Password must be at least 6 characters long")
  .max(30, "Password must not be greater than 30 characters")
  .regex(
    /^[a-zA-Z0-9!@#$&]+$/,
    "Password can only contain letters, numbers, and special characters (!@#$&)",
  );

const username = z
  .string({ required_error: "Username is required" })
  .trim()
  .min(1, "Username is required")
  .min(3, "Username must be at least 3 characters long")
  .max(30, "Username cannot exceed 30 characters")
  .regex(
    /^[a-zA-Z0-9_]+$/,
    "Username can only contain letters, numbers, and underscores",
  );

const otp = z
  .string({ required_error: "OTP is required" })
  .trim()
  .length(6, "OTP must be exactly 6 digits")
  .regex(/^\d{6}$/, "OTP must contain numbers only");

const purpose = z.enum(["signup", "password_reset", "email_change"], {
  required_error: "Verification purpose is required",
  invalid_type_error: "Invalid verification purpose",
});

const rememberMe = z.boolean().optional().default(false);

const confirmPassword = (matchField, message) =>
  z
    .string({ required_error: "Please confirm your password" })
    .min(1, "Please confirm your password");

// ==========================================
// ROUTE SCHEMAS (SHARED / SERVER + CLIENT)
// ==========================================

/** Sign In / Login */
export const loginSchema = z.object({
  email,
  password,
  rememberMe,
});

/** Server Registration Schema (Expects clean payload: email, username, password) */
export const registerSchema = z.object({
  username,
  email,
  password,
});

/** Forgot Password / Resend OTP (Requesting email only) */
export const forgotPasswordSchema = z.object({
  email,
});

/** Server Verify OTP Schema (Validates incoming API body) */
export const verifyOtpSchema = z.object({
  email,
  otp,
  purpose,
});

/** Server Reset Password Payload (Matches your current backend requirements) */
export const resetPasswordSchema = z.object({
  newPassword: password,
});

/** Request Email Change (Requesting new email only) */
export const requestEmailChangeSchema = z.object({
  newEmail: email,
});

/** Verify Email Change OTP */
export const verifyEmailChangeOtpSchema = z.object({
  otp,
});

/** Change Password (Authenticated — old + new password) */
export const changePasswordSchema = z.object({
  oldPassword: password,
  newPassword: password,
});

// ==========================================
// CLIENT-ONLY SCHEMAS
// ==========================================

/** Client OTP Form Schema (UI handles purpose separately via context/URL) */
export const clientVerifyOtpSchema = z.object({
  email,
  otp,
});

/** Client Registration Schema with confirmPassword validation */
export const clientRegisterSchema = registerSchema
  .extend({
    confirmPassword: confirmPassword(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

/** Client-Only Reset Password Schema (New Password & Confirm Password only) */
export const clientResetPasswordSchema = z
  .object({
    newPassword: password,
    confirmPassword: confirmPassword(),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

/** Client-Only Change Password Schema (Old + New + Confirm) */
export const clientChangePasswordSchema = z
  .object({
    oldPassword: password,
    newPassword: password,
    confirmPassword: confirmPassword(),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "New passwords do not match",
    path: ["confirmPassword"],
  });