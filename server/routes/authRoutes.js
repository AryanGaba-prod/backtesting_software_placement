// routes/authRoutes.js
import express from 'express';
import { 
  register, 
  verifyOtp, 
  login, 
  handleRefreshToken, 
  logout 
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
  verifyOtpSchema 
} from '../../shared/src/validators/authValidator.js';

const router = express.Router();

// 🔐 Authentication Pipeline

// 1. Account Creation & Activation
router.post('/register', validate(registerSchema), register);
router.post('/verify-otp', validate(verifyOtpSchema), verifyOtp);

// 2. Session Initialization
router.post('/login', validate(loginSchema), login);

// 3. Token & Session Management
// ⚡ Changed from .get() to .post() to prevent aggressive browser/CDN network caching layers
router.post('/refresh', handleRefreshToken); 
router.post('/logout', logout);

export default router;