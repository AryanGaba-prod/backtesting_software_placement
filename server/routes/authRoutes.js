// routes/authRoutes.js
import express from 'express';
import { 
  register, 
  verifyOtp, 
  login, 
  handleRefreshToken, 
  logout, 
  resendOtp,
  forgotPassword,
  resetPassword,
  checkResetSession,
  requestEmailChange,
  verifyEmailChangeOtp,
  changePassword,
  resendEmailChangeOtp
} from '../controllers/authController.js';
import { validate } from '../middlewares/validateRequest.js';
// import { 
//   registerSchema, 
//   loginSchema, 
//   verifyOtpSchema 
// } from '../validators/authValidator.js';
import { 
  registerSchema, 
  loginSchema, 
  verifyOtpSchema, 
  forgotPasswordSchema,
  resetPasswordSchema,
  requestEmailChangeSchema,
  verifyEmailChangeOtpSchema,
  changePasswordSchema
} from '../../shared/src/validators/authValidator.js';
import { verifyToken } from '../middlewares/verifyToken.js';
import { loginLimiter, otpRequestLimiter } from '../middlewares/rateLimiters.js';

const router = express.Router();

// 🔐 Authentication Pipeline

// 1. Account Creation & Activation
router.post('/register', otpRequestLimiter,validate(registerSchema), register);
router.post('/verify-otp', validate(verifyOtpSchema), verifyOtp);

// 2. Session Initialization
router.post('/login',loginLimiter, validate(loginSchema), login);

// 3. Token & Session Management
// ⚡ Changed from .get() to .post() to prevent aggressive browser/CDN network caching layers
router.post('/refresh', handleRefreshToken); 
router.post('/logout', logout);
router.post('/resend-otp',otpRequestLimiter, resendOtp);

router.post('/forgot-password',otpRequestLimiter,validate(forgotPasswordSchema), forgotPassword);
router.post('/reset-password', validate(resetPasswordSchema),resetPassword);
router.get("/reset-password/check-session", checkResetSession);




router.use(verifyToken);
router.post("/email/request-change", validate(requestEmailChangeSchema), requestEmailChange);
router.post("/email/verify-change", validate(verifyEmailChangeOtpSchema), verifyEmailChangeOtp);
router.post("/change-password", validate(changePasswordSchema), changePassword);
router.post("/email/resend-change-otp", resendEmailChangeOtp);
router.post("/logout", logout);

export default router;