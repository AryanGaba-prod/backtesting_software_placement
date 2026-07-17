// // schemas/authSchema.js
// import { z } from "zod";

// export const registerSchema = z.object({
//   username: z
//     .string({ required_error: "Username is required" })
//     .trim()
//     .min(3, "Username must be at least 3 characters long")
//     .max(30, "Username cannot exceed 30 characters"),

//   email: z
//     .string({ required_error: "Email is required" })
//     .trim()
//     .email("Invalid email format")
//     .toLowerCase(),

//   password: z
//     .string({ required_error: "Password is required" })
//     .min(6, "Password must be at least 6 characters long")
//     .max(30, "Password must not be greater than 30 characters"),

//   rememberMe: z.boolean().optional().default(false),
// });

// export const loginSchema = z.object({
//   email: z
//     .string({ required_error: "Email is required" })
//     .email("Invalid email format")
//     .toLowerCase()
//     .trim(),

//   password: z
//     .string({ required_error: "Password is required" })
//     .min(6, "Password must be at least 6 characters long")
//     .max(30, "Password must not be greater than 30 characters"),

//   rememberMe: z.boolean().optional().default(false),
// });

// export const verifyOtpSchema = z.object({
//   email: z.string().email("Invalid email format"),
//   otp: z.string().length(6, "OTP must be exactly 6 digits"), // Adjusted to match your OTP setup
// });




// schemas/authSchema.js
import { z } from "zod";


const email = z.string({ required_error: "Email is required" }).trim().email("Invalid email format").toLowerCase();
const password = z.string({ required_error: "Password is required" }).min(6, "Password must be at least 6 characters long").max(30, "Password must not be greater than 30 characters");
const rememberMe = z.boolean().optional().default(false);


export const loginSchema = z.object({ email, password, rememberMe });

export const registerSchema = loginSchema.extend({
  username: z
    .string({ required_error: "Username is required" })
    .trim()
    .min(3, "Username must be at least 3 characters long")
    .max(30, "Username cannot exceed 30 characters"),
});

export const verifyOtpSchema = z.object({
  email: z.string().email("Invalid email format"),
  otp: z.string().length(6, "OTP must be exactly 6 digits"),
});