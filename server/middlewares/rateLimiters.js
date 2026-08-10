// middlewares/rateLimiters.js
import rateLimit from "express-rate-limit";

export const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10, // 10 login attempts per 15 min per IP — stricter than global
  standardHeaders: true,
  legacyHeaders: false,
  message: { status: "fail", message: "Too many login attempts. Please try again later." },
  skipSuccessfulRequests: true, // only counts FAILED attempts — legitimate repeated logins (different tabs, etc.) aren't punished
});

export const otpRequestLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 20, // generous outer bound — your existing checkAndIncrementOtpLimit is the real 5/day logic; this just stops raw request flooding
  standardHeaders: true,
  legacyHeaders: false,
  message: { status: "fail", message: "Too many requests. Please slow down." },
});

export const contactFormLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 5, // outer bound; your 24h-per-user DB check is the real business rule
  standardHeaders: true,
  legacyHeaders: false,
  message: { status: "fail", message: "Too many requests. Please try again later." },
});