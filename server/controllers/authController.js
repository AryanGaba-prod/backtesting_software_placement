// controllers/authController.js
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import mongoose from "mongoose"; // 👈 Required for native session transactions
import User from "../models/User.js";
import UserOtp from "../models/UserOtp.js";
import UserSession from "../models/UserSession.js";
import PasswordResetToken from "../models/PasswordResetToken.js";
import AuditLog from "../models/AuditLog.js";
import AppError from "../utils/appError.js";
import crypto, { randomUUID } from "crypto";
import { sendOtpEmail } from "../utils/sendOtp.js";
import {
  generateOtp,
  hashOtp,
  signAccessToken,
  signRefreshToken,
} from "../helper/authHelper.js";
import { getClientIp, getUserAgent } from "../utils/getUserDetails.js";
import { sendEmailChangeOtpEmail, sendForgotPasswordOtpEmail, sendSignupOtpEmail } from "../utils/EmailService.js";

const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

export const checkResetSession = async (req, res, next) => {
  const jti = req.cookies?.password_reset_session;

  if (!jti) {
    return res.status(200).json({ status: "success", valid: false });
  }

  const tokenRecord = await PasswordResetToken.findOne({
    jti,
    used: false,
    expires_at: { $gt: new Date() },
  });

  return res.status(200).json({ status: "success", valid: !!tokenRecord });
};

//   const now = new Date();
//   const ONE_MINUTE_MS = 60 * 1000;
//   const MAX_DAILY_LIMIT = 5;

//   if (otpRecord) {
//     // 1. Check 1-minute cooldown
//     if (otpRecord.last_requested_at) {
//       const timeSinceLastRequest =
//         now.getTime() - new Date(otpRecord.last_requested_at).getTime();

//       if (timeSinceLastRequest < ONE_MINUTE_MS) {
//         const remainingSeconds = Math.ceil(
//           (ONE_MINUTE_MS - timeSinceLastRequest) / 1000,
//         );
//         throw new AppError(
//           `Please wait ${remainingSeconds} second(s) before requesting another code.`,
//           429,
//         );
//       }
//     }

//     // 2. Check daily rate limit (Reset at UTC midnight)
//     const lastReset = otpRecord.daily_reset_at
//       ? new Date(otpRecord.daily_reset_at)
//       : null;

//     const isSameDay =
//       lastReset &&
//       lastReset.getUTCFullYear() === now.getUTCFullYear() &&
//       lastReset.getUTCMonth() === now.getUTCMonth() &&
//       lastReset.getUTCDate() === now.getUTCDate();

//     let dailyCount = isSameDay ? otpRecord.daily_count || 0 : 0;

//     if (dailyCount >= MAX_DAILY_LIMIT) {
//       throw new AppError(
//         "You have reached the maximum limit of 5 verification codes for today. Please try again tomorrow.",
//         429,
//       );
//     }

//     dailyCount += 1;

//     return {
//       now,
//       dailyCount,
//       dailyResetAt: isSameDay ? otpRecord.daily_reset_at : now,
//       otpExpiry: new Date(now.getTime() + 10 * 60 * 1000), // 10 min validity
//     };
//   }

//   // Initial state for brand new user registration
//   return {
//     now,
//     dailyCount: 1,
//     dailyResetAt: now,
//     otpExpiry: new Date(now.getTime() + 10 * 60 * 1000),
//   };
// };

// export const register = async (req, res, next) => {
//   const { username, email, password } = req.body;
//   const session = await mongoose.startSession();

//   try {
//     let newUser;
//     let rawOtp;

//     await session.withTransaction(async () => {
//       const existingUser = await User.findOne({ email }).session(session);

//       if (existingUser) {
//         throw new AppError("Email is already registered", 400);
//       }

//       const hashedPassword = await bcrypt.hash(password, 10);

//       rawOtp = generateOtp();

//       const hashedOtp = hashOtp(rawOtp);
//       const otpExpiry = new Date(Date.now() + 10 * 60 * 1000);

//       [newUser] = await User.create(
//         [
//           {
//             username,
//             email,
//             password: hashedPassword,
//             status: "pending",
//           },
//         ],
//         { session },
//       );

//       await UserOtp.create(
//         [
//           {
//             user_id: newUser._id,
//             otp_hash: hashedOtp,
//             otp_expires_at: otpExpiry,
//           },
//         ],
//         { session },
//       );
//     });

//     await sendOtpEmail(email, username, rawOtp);

//     return res.status(201).json({
//       status: "success",
//       message:
//         "Registration successful! Check your email for your verification code.",
//     });
//   } catch (error) {
//     if (error.code === 11000) {
//       return next(new AppError("Email is already registered", 400));
//     }

//     return next(error);
//   } finally {
//     await session.endSession();
//   }
// };

// 2. VERIFY OTP

export const checkAndIncrementOtpLimit = (otpRecord) => {
  const now = new Date();
  const ONE_MINUTE_MS = 60 * 1000;
  const ONE_DAY_MS = 24 * 60 * 60 * 1000;
  const MAX_DAILY_LIMIT = process.env.MAX_DAILY_LIMIT;

  // Helper to format a Date as "HH:MM AM/PM UTC" for user-facing messages
  const formatRetryTime = (date) => {
    const hours = date.getUTCHours();
    const minutes = date.getUTCMinutes();
    const period = hours >= 12 ? "PM" : "AM";
    const hour12 = hours % 12 === 0 ? 12 : hours % 12;
    const minuteStr = minutes.toString().padStart(2, "0");
    return `${hour12}:${minuteStr} ${period} UTC`;
  };

  if (otpRecord) {
    // 1. Check 1-minute cooldown
    if (otpRecord.last_requested_at) {
      const timeSinceLastRequest =
        now.getTime() - new Date(otpRecord.last_requested_at).getTime();

      if (timeSinceLastRequest < ONE_MINUTE_MS) {
        const remainingSeconds = Math.ceil(
          (ONE_MINUTE_MS - timeSinceLastRequest) / 1000,
        );
        throw new AppError(
          `Please wait ${remainingSeconds} second(s) before requesting another code.`,
          429,
        );
      }
    }

    // 2. Check daily rate limit — rolling 24h window from the first
    //    request in the current window (daily_reset_at), NOT UTC midnight.
    const windowStart = otpRecord.daily_reset_at
      ? new Date(otpRecord.daily_reset_at)
      : null;

    const windowAge = windowStart
      ? now.getTime() - windowStart.getTime()
      : null;
    const isWithinWindow = windowStart !== null && windowAge < ONE_DAY_MS;

    let dailyCount = isWithinWindow ? otpRecord.daily_count || 0 : 0;

    if (dailyCount >= MAX_DAILY_LIMIT) {
      // windowStart is guaranteed non-null here since isWithinWindow was true
      const retryAt = new Date(windowStart.getTime() + ONE_DAY_MS);
      throw new AppError(
        `You have reached the maximum limit of 5 verification codes for today. Please try again after ${formatRetryTime(
          retryAt,
        )}.`,
        429,
      );
    }

    dailyCount += 1;

    return {
      now,
      dailyCount,
      // Keep the original window start if still within it; otherwise start a new window now.
      dailyResetAt: isWithinWindow ? otpRecord.daily_reset_at : now,
      otpExpiry: new Date(now.getTime() + 10 * 60 * 1000), // 10 min validity
    };
  }

  // Initial state for brand new user registration
  return {
    now,
    dailyCount: 1,
    dailyResetAt: now,
    otpExpiry: new Date(now.getTime() + 10 * 60 * 1000),
  };
};

export const register = async (req, res, next) => {
  const { username, email, password } = req.body;
  const session = await mongoose.startSession();

  let rawOtp;
  let targetUsername = username;
  let targetEmail = email;

  try {
    await session.withTransaction(async () => {
      const existingUser = await User.findOne({ email }).session(session);

      if (existingUser && existingUser.status === "active") {
        throw new AppError("Email is already registered", 400);
      }

      let userId;
      const purpose = "signup";

      if (existingUser && existingUser.status === "pending") {
        const existingOtp = await UserOtp.findOne({
          user_id: existingUser._id,
          purpose,
        }).session(session);

        // Enforces: 1-min cooldown + max 5 OTPs/day
        const { now, dailyCount, dailyResetAt, otpExpiry } =
          checkAndIncrementOtpLimit(existingOtp);

        rawOtp = generateOtp();
        const hashedOtp = hashOtp(rawOtp);
        const hashedPassword = await bcrypt.hash(password, 10);

        existingUser.username = username;
        existingUser.password = hashedPassword;
        await existingUser.save({ session });

        await UserOtp.updateOne(
          { user_id: existingUser._id, purpose },
          {
            otp_hash: hashedOtp,
            otp_expires_at: otpExpiry,
            last_requested_at: now,
            daily_count: dailyCount,
            daily_reset_at: dailyResetAt,
          },
          { session },
        );

        userId = existingUser._id;
      } else {
        const { now, dailyCount, dailyResetAt, otpExpiry } =
          checkAndIncrementOtpLimit(null);

        const hashedPassword = await bcrypt.hash(password, 10);
        rawOtp = generateOtp();
        const hashedOtp = hashOtp(rawOtp);

        const [newUser] = await User.create(
          [{ username, email, password: hashedPassword, status: "pending" }],
          { session },
        );

        await UserOtp.create(
          [
            {
              user_id: newUser._id,
              purpose,
              otp_hash: hashedOtp,
              otp_expires_at: otpExpiry,
              last_requested_at: now,
              daily_count: dailyCount,
              daily_reset_at: dailyResetAt,
            },
          ],
          { session },
        );

        userId = newUser._id;
      }
    });
  } catch (error) {
    // Errors here mean the transaction was rolled back — nothing was saved.
    if (error.code === 11000) {
      return next(new AppError("Email is already registered", 400));
    }
    return next(error);
  } finally {
    await session.endSession();
  }

  // Transaction is already committed at this point. Email failure must NOT
  // be reported as a registration failure — the account + OTP already exist.
  try {
    // await sendOtpEmail(targetEmail, targetUsername, rawOtp);
    await sendSignupOtpEmail(targetEmail, targetUsername, rawOtp);
  } catch (emailError) {
    console.error("Failed to send OTP email after registration:", emailError);
    return res.status(201).json({
      status: "success",
      message:
        "Registration successful, but we couldn't send the verification email right now. Please use 'Resend code' in a minute.",
    });
  }

  return res.status(201).json({
    status: "success",
    message:
      "Registration successful! Check your email for your verification code.",
  });
};

export const verifyOtp = async (req, res, next) => {
  const { email, otp, purpose } = req.body; // purpose: "signup" | "password_reset"

  if (!email || !otp || !purpose) {
    return next(new AppError("Email, code, and purpose are required.", 400));
  }

  if (!["signup", "password_reset", "email_change"].includes(purpose)) {
    return next(new AppError("Invalid verification purpose.", 400));
  }

  const ipAddress = getClientIp(req);
  const userAgent = getUserAgent(req);

  const session = await mongoose.startSession();
  let transactionStarted = false;

  try {
    const userRecord = await User.findOne({ email });
    if (!userRecord) {
      return next(new AppError("Verification record not found.", 404));
    }

    // Purpose-specific pre-checks
    if (purpose === "signup" && userRecord.status === "active") {
      return next(new AppError("Account is already active.", 400));
    }
    // if (purpose === "password_reset" && userRecord.status !== "active") {
    //   return next(
    //     new AppError(
    //       "Account must be verified before resetting password.",
    //       400,
    //     ),
    //   );
    // }

    // Scope the OTP lookup by purpose — this is the key fix
    const otpRecord = await UserOtp.findOne({
      user_id: userRecord._id,
      purpose,
    });

    if (!otpRecord) {
      return next(
        new AppError("Verification record not found or already used.", 404),
      );
    }

    if (new Date() > new Date(otpRecord.otp_expires_at)) {
      return next(
        new AppError(
          "Verification code has expired. Please request a new one.",
          400,
        ),
      );
    }

    if (hashOtp(otp) !== otpRecord.otp_hash) {
      return next(new AppError("Invalid verification code.", 400));
    }

    session.startTransaction();
    transactionStarted = true;

    if (purpose === "password_reset") {
      if (userRecord.status === "pending") {
        userRecord.status = "active";
        await userRecord.save({ session });
      }

      const jti = randomUUID();
      const PASSWORD_RESET_WINDOW_MS = 10 * 60 * 1000;

      await PasswordResetToken.create(
        [
          {
            user_id: userRecord._id,
            jti,
            expires_at: new Date(Date.now() + PASSWORD_RESET_WINDOW_MS),
          },
        ],
        { session },
      );

      await UserOtp.deleteOne({ user_id: userRecord._id, purpose }).session(
        session,
      );
      await session.commitTransaction();

      // The client never sees or holds the jti directly — it lives only in
      // this httpOnly cookie, scoped narrowly to the reset-password endpoint.
      res.cookie("password_reset_session", jti, {
        httpOnly: true,
        // secure: process.env.NODE_ENV === "production",
        secure: true,
        sameSite: "none",
        maxAge: PASSWORD_RESET_WINDOW_MS,
        path: "/api/v1/auth/reset-password", // narrow scope — sent only to reset endpoints, not every request
      });

      return res.status(200).json({
        status: "success",
        message: "Code verified. You may now reset your password.",
      });
    }

    // purpose === "signup" flow — activate account + log in
    const accessToken = signAccessToken(userRecord._id, userRecord.role);
    const refreshToken = signRefreshToken(userRecord._id);
    const sessionExpiry = new Date(Date.now() + 1 * 24 * 60 * 60 * 1000);

    const activeSessionsCount = await UserSession.countDocuments({
      user_id: userRecord._id,
      expires_at: { $gt: new Date() },
    }).session(session);

    const currentDeviceSession = await UserSession.findOne({
      user_id: userRecord._id,
      ip_address: ipAddress,
      user_agent: userAgent,
    }).session(session);

    if (activeSessionsCount >= 5 && !currentDeviceSession) {
      const leastRecent = await UserSession.findOne({ user_id: userRecord._id })
        .sort({ updated_at: 1 })
        .session(session);

      if (leastRecent) {
        await UserSession.deleteOne({ _id: leastRecent._id }).session(session);
      }
    }

    userRecord.status = "active";
    await userRecord.save({ session });

    await UserSession.findOneAndUpdate(
      { user_id: userRecord._id, ip_address: ipAddress, user_agent: userAgent },
      { refresh_token: refreshToken, expires_at: sessionExpiry },
      { upsert: true, session },
    );

    await UserOtp.deleteOne({ user_id: userRecord._id, purpose }).session(
      session,
    );

    await session.commitTransaction();

    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      // secure: process.env.NODE_ENV === "production",
      secure: true,
      sameSite: "none",
      maxAge: sessionExpiry.getTime() - Date.now(), // was missing — cookie had no expiry set
    });

    return res.status(200).json({
      status: "success",
      message: "Account verified and logged in successfully!",
      accessToken,
      user: {
        id: userRecord._id,
        username: userRecord.username,
        role: userRecord.role,
      },
    });
  } catch (error) {
    if (transactionStarted && session.inTransaction()) {
      await session.abortTransaction();
    }
    next(error);
  } finally {
    session.endSession();
  }
};

// 3. LOGIN USER (With "Remember Me" Checkbox)
// export const login = async (req, res, next) => {
//   const { email, password, rememberMe } = req.body;
//   const ipAddress = getClientIp(req);
//   const userAgent = getUserAgent(req);

//   const session = await mongoose.startSession();

//   try {
//     const user = await User.findOne({ email });
//     if (!user) return next(new AppError("Incorrect email or password", 401));

//     const isPasswordCorrect = await bcrypt.compare(password, user.password);
//     if (!isPasswordCorrect)
//       return next(new AppError("Incorrect email or password", 401));

//     if (user.status === "pending") {
//       return res.status(403).json({
//         status: "fail",
//         message: "Your account is not yet verified. Please verify your email.",
//         email: user.email, // 💡 Send the email so frontend can bundle it for the verifyOtp payload
//       });
//     }

//     const refreshTokenExpiry = rememberMe ? "30d" : "1d";
//     const daysMultiplier = rememberMe ? 30 : 1;
//     const cookieMaxAge = rememberMe
//       ? daysMultiplier * 24 * 60 * 60 * 1000
//       : null;
//     const sessionExpiry = new Date(
//       Date.now() + daysMultiplier * 24 * 60 * 60 * 1000,
//     );

//     const accessToken = signAccessToken(user._id, user.role);
//     const refreshToken = jwt.sign(
//       { id: user._id },
//       process.env.JWT_REFRESH_SECRET,
//       { expiresIn: refreshTokenExpiry },
//     );

//     // START TRANSACTION
//     session.startTransaction();

//     // 1. Check active unique session structures
//     const activeSessionsCount = await UserSession.countDocuments({
//       user_id: user._id,
//       expires_at: { $gt: new Date() },
//     }).session(session);

//     // 2. Check if this exact current device already has a session
//     const currentDeviceSession = await UserSession.findOne({
//       user_id: user._id,
//       ip_address: ipAddress,
//       user_agent: userAgent,
//     }).session(session);

//     // 🛑 If at ceiling on a brand new 6th device, drop the oldest tracked entry
//     if (activeSessionsCount >= 5 && !currentDeviceSession) {
//       const oldest = await UserSession.findOne({ user_id: user._id })
//         .sort({ updated_at: 1 })
//         .session(session);

//       if (oldest) {
//         await UserSession.deleteOne({ _id: oldest._id }).session(session);
//       }
//     }

//     // 3. THE MAGIC UPSERT (Mongoose Find-And-Modify)
//     await UserSession.findOneAndUpdate(
//       { user_id: user._id, ip_address: ipAddress, user_agent: userAgent },
//       { refresh_token: refreshToken, expires_at: sessionExpiry },
//       { upsert: true, returnDocument: "after", session },
//     );

//     await session.commitTransaction();

//     const cookieOptions = {
//       httpOnly: true,
//       secure: process.env.NODE_ENV === "production",
//       sameSite: "strict",
//     };
//     if (cookieMaxAge) cookieOptions.maxAge = cookieMaxAge;

//     res.cookie("refreshToken", refreshToken, cookieOptions);
//     res.status(200).json({ status: "success", accessToken });
//   } catch (error) {
//     await session.abortTransaction();
//     next(error);
//   } finally {
//     session.endSession();
//   }
// };

// export const login = async (req, res, next) => {
//   const { email, password, rememberMe } = req.body;
//   const ipAddress = getClientIp(req);
//   const userAgent = getUserAgent(req);

//   const session = await mongoose.startSession();
//   let transactionStarted = false;

//   // Dummy hash for timing-safe comparison when no user is found.
//   // Precompute this once at module load, not per-request — hashing plaintext
//   // "dummy" as a bcrypt HASH would be wrong; this should be a real bcrypt hash string.
//   const DUMMY_HASH =
//     "$2b$10$CwTycUXWue0Thq9StjUM0uJ8OQKmQfXjXHiKtHEdVQKGyHkNL8Y0e";

//   try {
//     const user = await User.findOne({ email });

//     // Always run bcrypt.compare — on the real user's hash if found,
//     // otherwise against a dummy hash — so response time doesn't
//     // reveal whether the email exists.
//     const isPasswordCorrect = await bcrypt.compare(
//       password,
//       user ? user.password : DUMMY_HASH,
//     );

//     if (!user || !isPasswordCorrect) {
//       return next(new AppError("Incorrect email or password", 401));
//     }

//     if (user.status === "pending") {
//       // Auto-send a fresh signup OTP so the frontend always lands on a
//       // screen with a valid code in flight. Reuses your existing rate
//       // limiter — if the user already has a recent OTP, this just
//       // respects the cooldown/daily cap rather than erroring the login itself.
//       try {
//         const existingOtp = await UserOtp.findOne({
//           user_id: user._id,
//           purpose: "signup",
//         });
//         const { now, dailyCount, dailyResetAt, otpExpiry } =
//           checkAndIncrementOtpLimit(existingOtp);

//         const rawOtp = generateOtp();
//         const hashedOtp = hashOtp(rawOtp);

//         await UserOtp.findOneAndUpdate(
//           { user_id: user._id, purpose: "signup" },
//           {
//             otp_hash: hashedOtp,
//             otp_expires_at: otpExpiry,
//             last_requested_at: now,
//             daily_count: dailyCount,
//             daily_reset_at: dailyResetAt,
//           },
//           { upsert: true },
//         );

//         await sendOtpEmail(email, user.username, rawOtp);
//       } catch (otpError) {
//         // If rate-limited (429) or email send fails, don't block the
//         // 403 response below — the frontend still directs the user to
//         // the OTP screen, where "resend" is always available as a fallback.
//         console.error("Auto-resend signup OTP during login failed:", otpError);
//       }

//       return res.status(403).json({
//         status: "fail",
//         step: "OTP",
//         message: "Your account is not yet verified. Please verify your email.",
//         email: user.email,
//       });
//     }

//     const refreshTokenExpiry = rememberMe ? "30d" : "1d";
//     const daysMultiplier = rememberMe ? 30 : 1;
//     const cookieMaxAge = rememberMe
//       ? daysMultiplier * 24 * 60 * 60 * 1000
//       : null;
//     const sessionExpiry = new Date(
//       Date.now() + daysMultiplier * 24 * 60 * 60 * 1000,
//     );

//     const accessToken = signAccessToken(user._id, user.role);
//     const refreshToken = jwt.sign(
//       { id: user._id },
//       process.env.JWT_REFRESH_SECRET,
//       { expiresIn: refreshTokenExpiry },
//     );

//     session.startTransaction();
//     transactionStarted = true;

//     const activeSessionsCount = await UserSession.countDocuments({
//       user_id: user._id,
//       expires_at: { $gt: new Date() },
//     }).session(session);

//     const currentDeviceSession = await UserSession.findOne({
//       user_id: user._id,
//       ip_address: ipAddress,
//       user_agent: userAgent,
//     }).session(session);

//     if (activeSessionsCount >= 5 && !currentDeviceSession) {
//       const oldest = await UserSession.findOne({ user_id: user._id })
//         .sort({ updated_at: 1 })
//         .session(session);

//       if (oldest) {
//         await UserSession.deleteOne({ _id: oldest._id }).session(session);
//       }
//     }

//     await UserSession.findOneAndUpdate(
//       { user_id: user._id, ip_address: ipAddress, user_agent: userAgent },
//       { refresh_token: refreshToken, expires_at: sessionExpiry },
//       { upsert: true, session },
//     );

//     await session.commitTransaction();

//     const cookieOptions = {
//       httpOnly: true,
//       secure: process.env.NODE_ENV === "production",
//       sameSite: "strict",
//     };
//     if (cookieMaxAge) cookieOptions.maxAge = cookieMaxAge;

//     res.cookie("refreshToken", refreshToken, cookieOptions);
//     return res.status(200).json({ status: "success", accessToken });
//   } catch (error) {
//     if (transactionStarted && session.inTransaction()) {
//       await session.abortTransaction();
//     }
//     next(error);
//   } finally {
//     session.endSession();
//   }
// };

export const login = async (req, res, next) => {
  const { email, password } = req.body;
  const ipAddress = getClientIp(req);
  const userAgent = getUserAgent(req);

  const session = await mongoose.startSession();
  let transactionStarted = false;

  // Dummy hash for timing-safe comparison when no user is found.
  const DUMMY_HASH =
    "$2b$10$CwTycUXWue0Thq9StjUM0uJ8OQKmQfXjXHiKtHEdVQKGyHkNL8Y0e";

  try {
    const user = await User.findOne({ email });

    // Always run bcrypt.compare to protect against timing attacks
    const isPasswordCorrect = await bcrypt.compare(
      password,
      user ? user.password : DUMMY_HASH,
    );

    if (!user || !isPasswordCorrect) {
      return next(new AppError("Incorrect email or password", 401));
    }

    if (user.status === "pending") {
      try {
        const existingOtp = await UserOtp.findOne({
          user_id: user._id,
          purpose: "signup",
        });
        const { now, dailyCount, dailyResetAt, otpExpiry } =
          checkAndIncrementOtpLimit(existingOtp);

        const rawOtp = generateOtp();
        const hashedOtp = hashOtp(rawOtp);

        await UserOtp.findOneAndUpdate(
          { user_id: user._id, purpose: "signup" },
          {
            otp_hash: hashedOtp,
            otp_expires_at: otpExpiry,
            last_requested_at: now,
            daily_count: dailyCount,
            daily_reset_at: dailyResetAt,
          },
          { upsert: true },
        );

        // await sendOtpEmail(email, user.username, rawOtp);
        await sendSignupOtpEmail(email, user.username, rawOtp);
      } catch (otpError) {
        console.error("Auto-resend signup OTP during login failed:", otpError);
      }

      return res.status(403).json({
        status: "fail",
        step: "OTP",
        message: "Your account is not yet verified. Please verify your email.",
        email: user.email,
      });
    }

    // Standardized to 1 day for both JWT and Mongo session expiry
    const ONE_DAY_MS = 24 * 60 * 60 * 1000;
    const sessionExpiry = new Date(Date.now() + ONE_DAY_MS);

    const accessToken = signAccessToken(user._id, user.role);
    const refreshToken = jwt.sign(
      { id: user._id },
      process.env.JWT_REFRESH_SECRET,
      { expiresIn: "1d" },
    );

    session.startTransaction();
    transactionStarted = true;

    const activeSessionsCount = await UserSession.countDocuments({
      user_id: user._id,
      expires_at: { $gt: new Date() },
    }).session(session);

    const currentDeviceSession = await UserSession.findOne({
      user_id: user._id,
      ip_address: ipAddress,
      user_agent: userAgent,
    }).session(session);

    if (activeSessionsCount >= 5 && !currentDeviceSession) {
      const oldest = await UserSession.findOne({ user_id: user._id })
        .sort({ updated_at: 1 })
        .session(session);

      if (oldest) {
        await UserSession.deleteOne({ _id: oldest._id }).session(session);
      }
    }

    await UserSession.findOneAndUpdate(
      { user_id: user._id, ip_address: ipAddress, user_agent: userAgent },
      { refresh_token: refreshToken, expires_at: sessionExpiry },
      { upsert: true, session },
    );

    await session.commitTransaction();

    // Cookie expires automatically in 1 day to match the JWT & Session duration
    const cookieOptions = {
      httpOnly: true,
      // secure: process.env.NODE_ENV === "production",
      secure: true,
      sameSite: "none",
      maxAge: ONE_DAY_MS,
    };

    res.cookie("refreshToken", refreshToken, cookieOptions);
    return res.status(200).json({ status: "success", accessToken });
  } catch (error) {
    if (transactionStarted && session.inTransaction()) {
      await session.abortTransaction();
    }
    next(error);
  } finally {
    session.endSession();
  }
};

// 4. HANDLE REFRESH TOKEN (Rotation UX)
export const handleRefreshToken = async (req, res, next) => {
  const cookies = req.cookies;
  if (!cookies?.refreshToken) {
    return next(new AppError("Unauthorized: No session token found", 401));
  }
  const oldRefreshToken = cookies.refreshToken;

  try {
    // 1. Look up active session and populate user data (Replaces INNER JOIN)
    const activeSession = await UserSession.findOne({
      refresh_token: oldRefreshToken,
    }).populate("user_id");

    if (!activeSession || !activeSession.user_id) {
      return next(new AppError("Forbidden: Invalid session state", 403));
    }

    // Access nested populated core user metrics
    const user = activeSession.user_id;

    if (activeSession.is_revoked) {
      return next(new AppError("Forbidden: Session has been terminated", 403));
    }

    if (new Date() > new Date(activeSession.expires_at)) {
      await UserSession.deleteOne({ _id: activeSession._id });
      return next(new AppError("Session expired. Please log in again.", 401));
    }

    // 2. Token Cryptographic verification
    let decoded;
    try {
      decoded = jwt.verify(oldRefreshToken, process.env.JWT_REFRESH_SECRET);
    } catch (err) {
      return next(new AppError("Session expired. Please log in again.", 401));
    }

    // 3. Generate fresh token updates
    const newAccessToken = signAccessToken(user._id, user.role);
    const newRefreshToken = signRefreshToken(user._id);
    const newSessionExpiry = new Date(Date.now() + 1 * 24 * 60 * 60 * 1000);

    // 4. Update existing session variables
    activeSession.refresh_token = newRefreshToken;
    activeSession.expires_at = newSessionExpiry;
    await activeSession.save();

    res.cookie("refreshToken", newRefreshToken, {
      httpOnly: true,
      // secure: process.env.NODE_ENV === "production",
      secure: true,
      sameSite: "none",
    });

    res.json({ accessToken: newAccessToken });
  } catch (error) {
    next(error);
  }
};

// export const resendOtp = async (req, res, next) => {
//   const { email, purpose } = req.body;

//   const VALID_PURPOSES = ["signup", "password_reset", "email_change"];
//   if (!email) {
//     return next(new AppError("Email address is required.", 400));
//   }

//   if (!VALID_PURPOSES.includes(purpose)) {
//     return next(
//       new AppError(
//         "Invalid purpose. Must be 'signup' or 'password_reset'.",
//         400,
//       ),
//     );
//   }

//   const session = await mongoose.startSession();
//   let rawOtp;
//   let userRecord;
//   let remainingCount = 0;

//   try {
//     await session.withTransaction(async () => {
//       userRecord = await User.findOne({ email }).session(session);

//       if (!userRecord) {
//         throw new AppError("No account found with this email address.", 404);
//       }

//       if (purpose === "signup" && userRecord.status === "active") {
//         throw new AppError("Account is already active. Please log in.", 400);
//       }

//       const existingOtpRecord = await UserOtp.findOne({
//         user_id: userRecord._id,
//         purpose,
//       }).session(session);

//       // Enforces: 1-min cooldown + max 5 OTPs/day
//       const { now, dailyCount, dailyResetAt, otpExpiry } =
//         checkAndIncrementOtpLimit(existingOtpRecord);

//       rawOtp = generateOtp();
//       const hashedOtp = hashOtp(rawOtp);
//       remainingCount = dailyCount;

//       await UserOtp.findOneAndUpdate(
//         { user_id: userRecord._id, purpose },
//         {
//           otp_hash: hashedOtp,
//           otp_expires_at: otpExpiry,
//           last_requested_at: now,
//           daily_count: dailyCount,
//           daily_reset_at: dailyResetAt,
//         },
//         { upsert: true, session },
//       );
//     });
//   } catch (error) {
//     return next(error);
//   } finally {
//     await session.endSession();
//   }

//   try {
//     // await sendOtpEmail(email, userRecord.username, rawOtp);
//     await sendOtpEmail(email, userRecord.username, rawOtp);
//   } catch (emailError) {
//     console.error("Failed to send resend-OTP email:", emailError);
//     return res.status(200).json({
//       status: "success",
//       message:
//         "Code generated, but we couldn't send the email right now. Please try 'Resend' again shortly.",
//     });
//   }

//   return res.status(200).json({
//     status: "success",
//     message: "A new verification code has been sent to your email.",
//     remainingOtp: process.env.MAX_DAILY_LIMIT - remainingCount,
//   });
// };


export const resendOtp = async (req, res, next) => {
  const { email, purpose } = req.body;

  const VALID_PURPOSES = ["signup", "password_reset", "email_change"];
  if (!email) {
    return next(new AppError("Email address is required.", 400));
  }

  if (!VALID_PURPOSES.includes(purpose)) {
    return next(
      new AppError(
        "Invalid purpose. Must be 'signup', 'password_reset', or 'email_change'.",
        400,
      ),
    );
  }

  const session = await mongoose.startSession();
  let rawOtp;
  let userRecord;
  let remainingCount = 0;

  try {
    await session.withTransaction(async () => {
      userRecord = await User.findOne({ email }).session(session);

      if (!userRecord) {
        throw new AppError("No account found with this email address.", 404);
      }

      if (purpose === "signup" && userRecord.status === "active") {
        throw new AppError("Account is already active. Please log in.", 400);
      }

      const existingOtpRecord = await UserOtp.findOne({
        user_id: userRecord._id,
        purpose,
      }).session(session);

      // Enforces: 1-min cooldown + max 5 OTPs/day
      const { now, dailyCount, dailyResetAt, otpExpiry } =
        checkAndIncrementOtpLimit(existingOtpRecord);

      rawOtp = generateOtp();
      const hashedOtp = hashOtp(rawOtp);
      remainingCount = dailyCount;

      await UserOtp.findOneAndUpdate(
        { user_id: userRecord._id, purpose },
        {
          otp_hash: hashedOtp,
          otp_expires_at: otpExpiry,
          last_requested_at: now,
          daily_count: dailyCount,
          daily_reset_at: dailyResetAt,
        },
        { upsert: true, session },
      );
    });
  } catch (error) {
    return next(error);
  } finally {
    await session.endSession();
  }

  try {
    switch (purpose) {
      case "signup":
        await sendSignupOtpEmail(email, userRecord.username, rawOtp);
        break;
      case "password_reset":
        await sendForgotPasswordOtpEmail(email, userRecord.username, rawOtp);
        break;
      case "email_change":
        await sendEmailChangeOtpEmail(email, userRecord.username, rawOtp);
        break;
    }
  } catch (emailError) {
    console.error("Failed to send resend-OTP email:", emailError);
    return res.status(200).json({
      status: "success",
      message:
        "Code generated, but we couldn't send the email right now. Please try 'Resend' again shortly.",
    });
  }

  return res.status(200).json({
    status: "success",
    message: "A new verification code has been sent to your email.",
    remainingOtp: process.env.MAX_DAILY_LIMIT - remainingCount,
  });
};


export const forgotPassword = async (req, res, next) => {
  const { email } = req.body;

  if (!email) {
    return next(new AppError("Email address is required.", 400));
  }

  const session = await mongoose.startSession();
  let rawOtp;
  let userRecord;

  try {
    await session.withTransaction(async () => {
      userRecord = await User.findOne({ email }).session(session);

      if (!userRecord) {
        throw new AppError("No account found with this email address.", 404);
      }

      // 🛑 Block suspended users
      if (userRecord.status === "suspended") {
        throw new AppError(
          "Your account has been suspended. Please contact support.",
          403,
        );
      }

      // ✅ BOTH "active" AND "pending" users are allowed to receive a reset OTP!
      const existingOtpRecord = await UserOtp.findOne({
        user_id: userRecord._id,
        purpose: "password_reset",
      }).session(session);

      const { now, dailyCount, dailyResetAt, otpExpiry } =
        checkAndIncrementOtpLimit(existingOtpRecord);

      rawOtp = generateOtp();
      const hashedOtp = hashOtp(rawOtp);

      await UserOtp.findOneAndUpdate(
        { user_id: userRecord._id, purpose: "password_reset" },
        {
          otp_hash: hashedOtp,
          otp_expires_at: otpExpiry,
          last_requested_at: now,
          daily_count: dailyCount,
          daily_reset_at: dailyResetAt,
        },
        { upsert: true, session },
      );
    });
  } catch (error) {
    return next(error);
  } finally {
    await session.endSession();
  }

  try {
    // await sendOtpEmail(email, userRecord.username, rawOtp);
    await sendForgotPasswordOtpEmail(email, userRecord.username, rawOtp);
  } catch (emailError) {
    console.error("Failed to send password-reset OTP email:", emailError);
  }

  return res.status(200).json({
    status: "success",
    message: "Verification code sent to your email.",
  });
};

export const resetPassword = async (req, res, next) => {
  const { newPassword } = req.body;
  const jti = req.cookies?.password_reset_session;

  if (!jti) {
    return next(
      new AppError("Reset session expired or invalid. Please start over.", 401),
    );
  }

  const hashedPassword = await bcrypt.hash(newPassword, 10);
  const session = await mongoose.startSession();

  try {
    await session.withTransaction(async () => {
      const tokenRecord = await PasswordResetToken.findOne({
        jti,
        used: false,
        expires_at: { $gt: new Date() },
      }).session(session);

      if (!tokenRecord) {
        throw new AppError(
          "Reset session expired or invalid. Please start over.",
          401,
        );
      }

      const userRecord = await User.findById(tokenRecord.user_id).session(
        session,
      );
      if (!userRecord) {
        throw new AppError(
          "Reset session expired or invalid. Please start over.",
          401,
        );
      }

      const isSamePassword = await bcrypt.compare(
        newPassword,
        userRecord.password,
      );
      if (isSamePassword) {
        throw new AppError(
          "New password must be different from the current password.",
          400,
        );
      }

      userRecord.password = hashedPassword;
      await userRecord.save({ session });

      tokenRecord.used = true;
      await tokenRecord.save({ session });

      await UserSession.deleteMany({ user_id: userRecord._id }).session(
        session,
      );
      await UserOtp.deleteOne({
        user_id: userRecord._id,
        purpose: "password_reset",
      }).session(session);
    });
  } catch (error) {
    return next(error);
  } finally {
    await session.endSession();
  }

  // Burn the cookie now that the reset is complete — same path/options
  // must be passed to clearCookie or the browser won't match it.
  res.clearCookie("password_reset_session", {
    path: "/api/v1/auth/reset-password",
  });

  return res.status(200).json({
    status: "success",
    message:
      "Password has been reset successfully. Please log in with your new password.",
  });
};

export const changePassword = async (req, res, next) => {
  const { oldPassword, newPassword } = req.body;
  const userId = req.user.id;
  const ipAddress = getClientIp(req);
  const userAgent = getUserAgent(req);

  const session = await mongoose.startSession();
  let transactionStarted = false;

  try {
    const user = await User.findById(userId);
    if (!user) return next(new AppError("User not found.", 404));

    if (user.password_last_changed_at) {
      const elapsed = Date.now() - user.password_last_changed_at.getTime();
      const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;
      if (elapsed < SEVEN_DAYS_MS) {
        const retryAt = new Date(
          user.password_last_changed_at.getTime() + SEVEN_DAYS_MS,
        );
        const daysLeft = Math.ceil(
          (retryAt.getTime() - Date.now()) / (24 * 60 * 60 * 1000),
        );
        return next(
          new AppError(
            `You can only change your password once every 7 days. Try again in ~${daysLeft} day(s).`,
            429,
          ),
        );
      }
    }

    const isOldPasswordCorrect = await bcrypt.compare(
      oldPassword,
      user.password,
    );
    if (!isOldPasswordCorrect) {
      return next(new AppError("Current password is incorrect.", 400));
    }

    const isSameAsOld = await bcrypt.compare(newPassword, user.password);
    if (isSameAsOld) {
      return next(
        new AppError(
          "New password must be different from your current password.",
          400,
        ),
      );
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);

    session.startTransaction();
    transactionStarted = true;

    user.password = hashedPassword;
    user.password_last_changed_at = new Date();
    await user.save({ session });

    // Keep the CURRENT device's session alive — the user just proved
    // themselves twice (valid login session + correct old password).
    // Kill every OTHER session, since a password change is still a
    // security-relevant event other devices should be logged out of.
    await UserSession.deleteMany({
      user_id: userId,
      $or: [
        { ip_address: { $ne: ipAddress } },
        { user_agent: { $ne: userAgent } },
      ],
    }).session(session);

    await AuditLog.create(
      [
        {
          user_id: userId,
          event_type: "password_changed",
          ip_address: ipAddress,
          user_agent: userAgent,
        },
      ],
      { session },
    );

    await session.commitTransaction();

    return res.status(200).json({
      status: "success",
      message:
        "Password changed successfully. You've been logged out of all other devices.",
    });
  } catch (error) {
    if (transactionStarted && session.inTransaction()) {
      await session.abortTransaction();
    }
    next(error);
  } finally {
    session.endSession();
  }
};

// export const requestEmailChange = async (req, res, next) => {
//   const { newEmail } = req.body;
//   const userId = req.user.id;
//   const normalizedNewEmail = newEmail.trim().toLowerCase();

//   const session = await mongoose.startSession();
//   let transactionStarted = false;
//   let rawOtp;
//   let user = null;
//   try {
//     user = await User.findById(userId);
//     if (!user) return next(new AppError("User not found.", 404));

//     const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;
//     if (user.email_last_changed_at) {
//       const elapsed = Date.now() - user.email_last_changed_at.getTime();
//       if (elapsed < SEVEN_DAYS_MS) {
//         const retryAt = new Date(
//           user.email_last_changed_at.getTime() + SEVEN_DAYS_MS,
//         );
//         const daysLeft = Math.ceil(
//           (retryAt.getTime() - Date.now()) / (24 * 60 * 60 * 1000),
//         );
//         return next(
//           new AppError(
//             `You can only change your email once every 7 days. Try again in ~${daysLeft} day(s).`,
//             429,
//           ),
//         );
//       }
//     }

//     if (normalizedNewEmail === user.email) {
//       return next(new AppError("This is already your current email.", 400));
//     }

//     const existingUser = await User.findOne({ email: normalizedNewEmail });
//     if (existingUser) {
//       return next(new AppError("This email is already in use.", 400));
//     }

//     session.startTransaction();
//     transactionStarted = true;

//     user.pending_email = normalizedNewEmail;
//     await user.save({ session });

//     const existingOtp = await UserOtp.findOne({
//       user_id: userId,
//       purpose: "email_change",
//     }).session(session);

//     const { now, dailyCount, dailyResetAt, otpExpiry } =
//       checkAndIncrementOtpLimit(existingOtp);

//     rawOtp = generateOtp();
//     const hashedOtp = hashOtp(rawOtp);

//     await UserOtp.findOneAndUpdate(
//       { user_id: userId, purpose: "email_change" },
//       {
//         otp_hash: hashedOtp,
//         otp_expires_at: otpExpiry,
//         last_requested_at: now,
//         daily_count: dailyCount,
//         daily_reset_at: dailyResetAt,
//       },
//       { upsert: true, session },
//     );

//     await session.commitTransaction();
//   } catch (error) {
//     if (transactionStarted && session.inTransaction()) {
//       await session.abortTransaction();
//     }
//     return next(error);
//   } finally {
//     await session.endSession();
//   }

//   // Email send happens AFTER commit — same pattern as register/resendOtp.
//   // A send failure must never be reported as if the DB state failed too.
//   try {
//     // await sendOtpEmail(normalizedNewEmail, user.username, rawOtp);
//     await sendEmailChangeOtpEmail(normalizedNewEmail, user.username, rawOtp);
//   } catch (emailError) {
//     console.error("Failed to send email-change OTP:", emailError);
//     return res.status(200).json({
//       status: "success",
//       message:
//         "Request received, but we couldn't send the verification email right now. Please use 'Resend code' shortly.",
//     });
//   }

//   return res.status(200).json({
//     status: "success",
//     message: "A verification code has been sent to your new email address.",
//   });
// };


export const requestEmailChange = async (req, res, next) => {
  const { newEmail } = req.body;
  const userId = req.user.id;
  const normalizedNewEmail = newEmail.trim().toLowerCase();

  // Generic response used for BOTH the "email taken" and "success" paths —
  // this is the part that actually closes the enumeration hole. Don't
  // change one without changing the other back to match.
  const GENERIC_RESPONSE = {
    status: "success",
    message:
      "If this email is available, a verification code has been sent to it.",
  };

  const session = await mongoose.startSession();
  let transactionStarted = false;
  let rawOtp;
  let user = null;
  try {
    user = await User.findById(userId);
    if (!user) return next(new AppError("User not found.", 404));

    const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;
    if (user.email_last_changed_at) {
      const elapsed = Date.now() - user.email_last_changed_at.getTime();
      if (elapsed < SEVEN_DAYS_MS) {
        const retryAt = new Date(
          user.email_last_changed_at.getTime() + SEVEN_DAYS_MS,
        );
        const daysLeft = Math.ceil(
          (retryAt.getTime() - Date.now()) / (24 * 60 * 60 * 1000),
        );
        return next(
          new AppError(
            `You can only change your email once every 7 days. Try again in ~${daysLeft} day(s).`,
            429,
          ),
        );
      }
    }

    if (normalizedNewEmail === user.email) {
      return next(new AppError("This is already your current email.", 400));
    }

    const existingUser = await User.findOne({ email: normalizedNewEmail });
    if (existingUser) {
      // Don't leak that this email belongs to someone else. Optionally
      // notify the actual owner that someone tried to link their email
      // to another account — this alerts them without telling the
      // requester anything.
      // await sendEmailAlreadyLinkedNoticeEmail(existingUser.email, existingUser.username);

      await session.endSession();
      return res.status(200).json(GENERIC_RESPONSE);
    }

    session.startTransaction();
    transactionStarted = true;

    user.pending_email = normalizedNewEmail;
    await user.save({ session });

    const existingOtp = await UserOtp.findOne({
      user_id: userId,
      purpose: "email_change",
    }).session(session);

    const { now, dailyCount, dailyResetAt, otpExpiry } =
      checkAndIncrementOtpLimit(existingOtp);

    rawOtp = generateOtp();
    const hashedOtp = hashOtp(rawOtp);

    await UserOtp.findOneAndUpdate(
      { user_id: userId, purpose: "email_change" },
      {
        otp_hash: hashedOtp,
        otp_expires_at: otpExpiry,
        last_requested_at: now,
        daily_count: dailyCount,
        daily_reset_at: dailyResetAt,
      },
      { upsert: true, session },
    );

    await session.commitTransaction();
  } catch (error) {
    if (transactionStarted && session.inTransaction()) {
      await session.abortTransaction();
    }
    return next(error);
  } finally {
    if (session.inTransaction()) await session.abortTransaction();
    await session.endSession();
  }

  // Email send happens AFTER commit — same pattern as register/resendOtp.
  // A send failure must never be reported as if the DB state failed too.
  try {
    await sendEmailChangeOtpEmail(normalizedNewEmail, user.username, rawOtp);
  } catch (emailError) {
    console.error("Failed to send email-change OTP:", emailError);
    return res.status(200).json({
      status: "success",
      message:
        "Request received, but we couldn't send the verification email right now. Please use 'Resend code' shortly.",
    });
  }

  return res.status(200).json(GENERIC_RESPONSE);
};

export const verifyEmailChangeOtp = async (req, res, next) => {
  const { otp } = req.body;
  const userId = req.user.id;
  const ipAddress = getClientIp(req);
  const userAgent = getUserAgent(req);

  const session = await mongoose.startSession();
  let transactionStarted = false;

  try {
    const user = await User.findById(userId);
    if (!user) return next(new AppError("User not found.", 404));

    if (!user.pending_email) {
      return next(new AppError("No pending email change request found.", 400));
    }

    const otpRecord = await UserOtp.findOne({
      user_id: userId,
      purpose: "email_change",
    });
    if (!otpRecord) {
      return next(
        new AppError("Verification record not found or already used.", 404),
      );
    }

    if (new Date() > new Date(otpRecord.otp_expires_at)) {
      return next(
        new AppError(
          "Verification code has expired. Please request a new one.",
          400,
        ),
      );
    }

    if (hashOtp(otp) !== otpRecord.otp_hash) {
      return next(new AppError("Invalid verification code.", 400));
    }

    session.startTransaction();
    transactionStarted = true;

    const previousEmail = user.email;
    const newEmail = user.pending_email;

    user.email = newEmail;
    user.pending_email = null;
    user.email_last_changed_at = new Date();
    await user.save({ session });

    await UserOtp.deleteOne({
      user_id: userId,
      purpose: "email_change",
    }).session(session);

    // Preserve the CURRENT device's session — same reasoning as changePassword.
    // Kill every OTHER session, since email change is still security-relevant.
    await UserSession.deleteMany({
      user_id: userId,
      $or: [
        { ip_address: { $ne: ipAddress } },
        { user_agent: { $ne: userAgent } },
      ],
    }).session(session);

    await AuditLog.create(
      [
        {
          user_id: userId,
          event_type: "email_changed",
          metadata: { previous_email: previousEmail, new_email: newEmail },
          ip_address: ipAddress,
          user_agent: userAgent,
        },
      ],
      { session },
    );

    await session.commitTransaction();

    return res.status(200).json({
      status: "success",
      message:
        "Your email has been updated successfully. You've been logged out of all other devices.",
    });
  } catch (error) {
    if (transactionStarted && session.inTransaction()) {
      await session.abortTransaction();
    }
    next(error);
  } finally {
    await session.endSession();
  }
};

export const resendEmailChangeOtp = async (req, res, next) => {
  const userId = req.user.id;

  const user = await User.findById(userId);
  if (!user) return next(new AppError("User not found.", 404));

  if (!user.pending_email) {
    return next(new AppError("No pending email change request found.", 400));
  }

  const existingOtp = await UserOtp.findOne({
    user_id: userId,
    purpose: "email_change",
  });
  const { now, dailyCount, dailyResetAt, otpExpiry } =
    checkAndIncrementOtpLimit(existingOtp);

  const rawOtp = generateOtp();
  const hashedOtp = hashOtp(rawOtp);

  await UserOtp.findOneAndUpdate(
    { user_id: userId, purpose: "email_change" },
    {
      otp_hash: hashedOtp,
      otp_expires_at: otpExpiry,
      last_requested_at: now,
      daily_count: dailyCount,
      daily_reset_at: dailyResetAt,
    },
    { upsert: true },
  );

  // await sendOtpEmail(user.pending_email, user.username, rawOtp);
  await sendEmailChangeOtpEmail(user.pending_email, user.username, rawOtp);

  return res.status(200).json({
    status: "success",
    message: "A new verification code has been sent to your new email address.",
  });
};

export const logout = async (req, res, next) => {
  const refreshToken = req.cookies?.refreshToken;

  try {
    if (refreshToken) {
      // Remove this specific session so the refresh token can't be reused
      await UserSession.deleteOne({ refresh_token: refreshToken });
    }
  } catch (error) {
    console.error("Failed to delete session during logout:", error);
    // Don't block logout over this — still clear the cookie below regardless
  }

  res.clearCookie("refreshToken", {
    httpOnly: true,
    // secure: process.env.NODE_ENV === "production",
    secure: true,
    sameSite: "none",
  });

  return res
    .status(200)
    .json({ status: "success", message: "Logged out successfully." });
};
