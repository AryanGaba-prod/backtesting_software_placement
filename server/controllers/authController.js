// controllers/authController.js
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import mongoose from "mongoose"; // 👈 Required for native session transactions
import User from "../models/User.js";
import UserOtp from "../models/UserOtp.js";
import UserSession from "../models/UserSession.js";
import AppError from "../utils/appError.js";
import crypto from "crypto";
import { sendOtpEmail } from "../utils/sendOtp.js";

// Helper function to sign tokens cleanly
const signAccessToken = (userId, role) => {
  return jwt.sign({ id: userId, role }, process.env.JWT_ACCESS_SECRET, {
    expiresIn: "15m",
  });
};

const signRefreshToken = (userId) => {
  return jwt.sign({ id: userId }, process.env.JWT_REFRESH_SECRET, {
    expiresIn: "1d",
  });
};

const generateOtp = () => crypto.randomInt(100000, 999999).toString();
const hashOtp = (otpString) =>
  crypto.createHash("sha256").update(otpString).digest("hex");

// 1. REGISTER USER
// export const register = async (req, res, next) => {
//   const { username, email, password } = req.body;

//   // Start a Mongoose client session to mimic an ACID transaction pipeline
//   const session = await mongoose.startSession();

//   try {
//     // Check user uniqueness
//     const existingUser = await User.findOne({ email });
//     if (existingUser) {
//       return next(new AppError("Email is already registered", 400));
//     }

//     const hashedPassword = await bcrypt.hash(password, 10);

//     const rawOtp = generateOtp();
//     const hashedOtp = hashOtp(rawOtp);
//     const otpExpiry = new Date(Date.now() + 10 * 60 * 1000); // 10 Minutes

//     // START TRANSACTION
//     session.startTransaction();

//     // Insertion 1: Save Core User Profile data
//     const [newUser] = await User.create(
//       [{ username, email, password: hashedPassword, status: "pending" }],
//       { session }
//     );

//     // Insertion 2: Save OTP to its dedicated separate collection
//     await UserOtp.create(
//       [{ user_id: newUser._id, otp_hash: hashedOtp, otp_expires_at: otpExpiry }],
//       { session }
//     );

//     // Commit changes to MongoDB permanently
//     await session.commitTransaction();

//     // --- ✉️ TRIGGER ACTUAL EMAIL INSTANCE ---
//     try {
//       await sendOtpEmail(email, username, rawOtp);
//       console.log(`✉️ Real email sent successfully to ${email}`);
//     } catch (emailError) {
//       console.error(
//         "⚠️ Database succeeded, but email failed to dispatch:",
//         emailError.message
//       );
//     }

//     res.status(201).json({
//       status: "success",
//       message:
//         "Registration successful! Check your email for your 6-digit verification code.",
//     });
//   } catch (error) {
//     await session.abortTransaction();
//     next(error);
//   } finally {
//     session.endSession();
//   }
// };

export const register = async (req, res, next) => {
  const { username, email, password } = req.body;

  const session = await mongoose.startSession();

  try {
    let newUser;
    let rawOtp;

    await session.withTransaction(async () => {
      const existingUser = await User.findOne({ email }).session(session);

      if (existingUser) {
        throw new AppError("Email is already registered", 400);
      }

      const hashedPassword = await bcrypt.hash(password, 10);

      rawOtp = generateOtp();

      const hashedOtp = hashOtp(rawOtp);
      const otpExpiry = new Date(Date.now() + 10 * 60 * 1000);

      [newUser] = await User.create(
        [
          {
            username,
            email,
            password: hashedPassword,
            status: "pending",
          },
        ],
        { session }
      );

      await UserOtp.create(
        [
          {
            user_id: newUser._id,
            otp_hash: hashedOtp,
            otp_expires_at: otpExpiry,
          },
        ],
        { session }
      );
    });

    await sendOtpEmail(email, username, rawOtp);

    return res.status(201).json({
      status: "success",
      message:
        "Registration successful! Check your email for your verification code.",
    });
  } catch (error) {
    if (error.code === 11000) {
      return next(new AppError("Email is already registered", 400));
    }

    return next(error);
  } finally {
    await session.endSession();
  }
};

// 2. VERIFY OTP
export const verifyOtp = async (req, res, next) => {
  const { email, otp } = req.body;

  // Capture the incoming device fingerprint
  const ipAddress =
    req.ip || req.headers["x-forwarded-for"] || req.socket.remoteAddress;
  const userAgent = req.headers["user-agent"]
    ? req.headers["user-agent"].substring(0, 255)
    : "unknown";

  const session = await mongoose.startSession();

  try {
    // Find user record first
    const userRecord = await User.findOne({ email });
    if (!userRecord) {
      return next(new AppError("Verification record not found or already verified.", 404));
    }

    if (userRecord.status === "active") {
      return next(new AppError("Account is already active.", 400));
    }

    // Find the associated OTP document
    const otpRecord = await UserOtp.findOne({ user_id: userRecord._id });
    if (!otpRecord) {
      return next(new AppError("Verification record not found or already verified.", 404));
    }

    if (new Date() > new Date(otpRecord.otp_expires_at)) {
      return next(
        new AppError("Verification code has expired. Please request a new one.", 400)
      );
    }

    if (hashOtp(otp) !== otpRecord.otp_hash) {
      return next(new AppError("Invalid verification code.", 400));
    }

    // Generate tokens
    const accessToken = signAccessToken(userRecord._id, userRecord.role);
    const refreshToken = signRefreshToken(userRecord._id);
    const sessionExpiry = new Date(Date.now() + 1 * 24 * 60 * 60 * 1000); // 1 Day lifespan

    // START TRANSACTION
    session.startTransaction();

    // 1. Fetch total current active sessions for the user
    const activeSessionsCount = await UserSession.countDocuments({
      user_id: userRecord._id,
      expires_at: { $gt: new Date() },
    }).session(session);

    // 2. Check if this specific machine already has a tracked session
    const currentDeviceSession = await UserSession.findOne({
      user_id: userRecord._id,
      ip_address: ipAddress,
      user_agent: userAgent,
    }).session(session);

    // 🛑 MAX 5 DEVICE CHECK: Kick the least active session if hitting ceiling
    if (activeSessionsCount >= 5 && !currentDeviceSession) {
      const leastRecent = await UserSession.findOne({ user_id: userRecord._id })
        .sort({ updated_at: 1 })
        .session(session);
        
      if (leastRecent) {
        await UserSession.deleteOne({ _id: leastRecent._id }).session(session);
      }
    }

    // 3. Update main profile status to active
    userRecord.status = "active";
    await userRecord.save({ session });

    // 4. THE MAGIC UPSERT: Replaces the ON DUPLICATE KEY UPDATE flow from SQL
    await UserSession.findOneAndUpdate(
      { user_id: userRecord._id, ip_address: ipAddress, user_agent: userAgent },
      { refresh_token: refreshToken, expires_at: sessionExpiry },
      { upsert: true, returnDocument: 'after', session }
    );

    // 5. Purge temporary registration token out of memory
    await UserOtp.deleteOne({ user_id: userRecord._id }).session(session);

    await session.commitTransaction();

    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
    });

    res.status(200).json({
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
    await session.abortTransaction();
    next(error);
  } finally {
    session.endSession();
  }
};

// 3. LOGIN USER (With "Remember Me" Checkbox)
export const login = async (req, res, next) => {
  const { email, password, rememberMe } = req.body;
  const ipAddress =
    req.ip || req.headers["x-forwarded-for"] || req.socket.remoteAddress;
  const userAgent = req.headers["user-agent"] || "unknown";

  const session = await mongoose.startSession();

  try {
    const user = await User.findOne({ email });
    if (!user) return next(new AppError("Incorrect email or password", 401));

    const isPasswordCorrect = await bcrypt.compare(password, user.password);
    if (!isPasswordCorrect) return next(new AppError("Incorrect email or password", 401));

    const refreshTokenExpiry = rememberMe ? "30d" : "1d";
    const daysMultiplier = rememberMe ? 30 : 1;
    const cookieMaxAge = rememberMe ? daysMultiplier * 24 * 60 * 60 * 1000 : null;
    const sessionExpiry = new Date(Date.now() + daysMultiplier * 24 * 60 * 60 * 1000);

    const accessToken = signAccessToken(user._id, user.role);
    const refreshToken = jwt.sign(
      { id: user._id },
      process.env.JWT_REFRESH_SECRET,
      { expiresIn: refreshTokenExpiry }
    );

    // START TRANSACTION
    session.startTransaction();

    // 1. Check active unique session structures
    const activeSessionsCount = await UserSession.countDocuments({
      user_id: user._id,
      expires_at: { $gt: new Date() },
    }).session(session);

    // 2. Check if this exact current device already has a session
    const currentDeviceSession = await UserSession.findOne({
      user_id: user._id,
      ip_address: ipAddress,
      user_agent: userAgent,
    }).session(session);

    // 🛑 If at ceiling on a brand new 6th device, drop the oldest tracked entry
    if (activeSessionsCount >= 5 && !currentDeviceSession) {
      const oldest = await UserSession.findOne({ user_id: user._id })
        .sort({ updated_at: 1 })
        .session(session);
        
      if (oldest) {
        await UserSession.deleteOne({ _id: oldest._id }).session(session);
      }
    }

    // 3. THE MAGIC UPSERT (Mongoose Find-And-Modify)
    await UserSession.findOneAndUpdate(
      { user_id: user._id, ip_address: ipAddress, user_agent: userAgent },
      { refresh_token: refreshToken, expires_at: sessionExpiry },
      { upsert: true, returnDocument: 'after', session }
    );

    await session.commitTransaction();

    const cookieOptions = {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
    };
    if (cookieMaxAge) cookieOptions.maxAge = cookieMaxAge;

    res.cookie("refreshToken", refreshToken, cookieOptions);
    res.status(200).json({ status: "success", accessToken });
  } catch (error) {
    await session.abortTransaction();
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
    const activeSession = await UserSession.findOne({ refresh_token: oldRefreshToken }).populate("user_id");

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
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
    });

    res.json({ accessToken: newAccessToken });
  } catch (error) {
    next(error);
  }
};

// 5. LOGOUT
export const logout = async (req, res, next) => {
  const cookies = req.cookies;

  if (!cookies?.refreshToken) {
    return res.status(200).json({
      status: "success",
      message: "Logged out successfully.",
    });
  }
  const refreshToken = cookies.refreshToken;

  try {
    // 1. Purge only this device's specific refresh token document
    await UserSession.deleteOne({ refresh_token: refreshToken });

    // 2. Clear browser client cookie metrics
    res.clearCookie("refreshToken", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
    });

    res.status(200).json({
      status: "success",
      message: "Logged out successfully from this device.",
    });
  } catch (error) {
    next(error);
  }
};