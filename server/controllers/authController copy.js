// controllers/authController.js
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import db from "../database/dbConnection.js";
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
export const register = async (req, res, next) => {
  const { username, email, password } = req.body;

  // Get a single dedicated connection from the pool to handle the transaction safely
  const connection = await db.getConnection();

  try {
    // Check user uniqueness outside the transaction block
    const [existingUser] = await connection.query(
      "SELECT id FROM users WHERE email = ?",
      [email],
    );
    if (existingUser.length > 0) {
      return next(new AppError("Email is already registered", 400));
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    // Generate token values
    const rawOtp = generateOtp();
    const hashedOtp = hashOtp(rawOtp);
    const otpExpiry = new Date(Date.now() + 10 * 60 * 1000); // 10 Minutes

    // START SQL TRANSACTION
    await connection.beginTransaction();

    // Insertion 1: Save Core User Profile data
    const [userResult] = await connection.query(
      `INSERT INTO users (username, email, password, status) VALUES (?, ?, ?, 'pending')`,
      [username, email, hashedPassword],
    );
    const newUserId = userResult.insertId;

    // Insertion 2: Save OTP to its dedicated separate table
    await connection.query(
      `INSERT INTO user_otps (user_id, otp_hash, otp_expires_at) VALUES (?, ?, ?)`,
      [newUserId, hashedOtp, otpExpiry],
    );

    // Commit changes to MySQL permanently
    await connection.commit();

    // --- ✉️ TRIGGER ACTUAL EMAIL INSTANCE ---
    try {
      await sendOtpEmail(email, username, rawOtp);
      console.log(`✉️ Real email sent successfully to ${email}`);
    } catch (emailError) {
      console.error(
        "⚠️ Database succeeded, but email failed to dispatch:",
        emailError.message,
      );
    }

    res.status(201).json({
      status: "success",
      message:
        "Registration successful! Check your email for your 6-digit verification code.",
    });
  } catch (error) {
    // If anything fails during insertion 1 or 2, abort everything to protect integrity!
    await connection.rollback();
    next(error);
  } finally {
    connection.release();
  }
};

// controllers/authController.js

export const verifyOtp = async (req, res, next) => {
  const { email, otp } = req.body;

  // Capture the incoming device fingerprint
  const ipAddress =
    req.ip || req.headers["x-forwarded-for"] || req.socket.remoteAddress;
  const userAgent = req.headers["user-agent"]
    ? req.headers["user-agent"].substring(0, 255)
    : "unknown";

  const connection = await db.getConnection();

  try {
    const [results] = await connection.query(
      `SELECT u.id, u.username, u.role, u.status, o.otp_hash, o.otp_expires_at 
       FROM users u
       INNER JOIN user_otps o ON u.id = o.user_id
       WHERE u.email = ?`,
      [email],
    );

    if (results.length === 0) {
      return next(
        new AppError("Verification record not found or already verified.", 404),
      );
    }

    const userRecord = results[0];

    // Status & Safety Gates
    if (userRecord.status === "active") {
      return next(new AppError("Account is already active.", 400));
    }
    if (new Date() > new Date(userRecord.otp_expires_at)) {
      return next(
        new AppError(
          "Verification code has expired. Please request a new one.",
          400,
        ),
      );
    }
    if (hashOtp(otp) !== userRecord.otp_hash) {
      return next(new AppError("Invalid verification code.", 400));
    }

    // Generate tokens
    const accessToken = signAccessToken(userRecord.id, userRecord.role);
    const refreshToken = signRefreshToken(userRecord.id);
    const sessionExpiry = new Date(Date.now() + 1 * 24 * 60 * 60 * 1000); // 1 Day lifespan

    // ==========================================
    // ⚡ START ATOMIC TRANSACTION BLOCK ⚡
    // ==========================================
    await connection.beginTransaction();

    // 1. Fetch total current active sessions for the user
    const [activeSessions] = await connection.query(
      `SELECT id FROM user_sessions WHERE user_id = ? AND expires_at > NOW()`,
      [userRecord.id],
    );

    // 2. Check if this specific machine already has a tracked session
    const [currentDeviceSession] = await connection.query(
      `SELECT id FROM user_sessions WHERE user_id = ? AND ip_address = ? AND user_agent = ?`,
      [userRecord.id, ipAddress, userAgent],
    );

    // 🛑 MAX 5 DEVICE CHECK: If hitting the ceiling on a brand new device, prune the least active session
    if (activeSessions.length >= 5 && currentDeviceSession.length === 0) {
      const [leastRecent] = await connection.query(
        `SELECT id FROM user_sessions WHERE user_id = ? ORDER BY updated_at ASC LIMIT 1`,
        [userRecord.id],
      );
      if (leastRecent.length > 0) {
        await connection.query(`DELETE FROM user_sessions WHERE id = ?`, [
          leastRecent[0].id,
        ]);
      }
    }

    // 3. Update main profile architecture status
    await connection.query(`UPDATE users SET status = 'active' WHERE id = ?`, [
      userRecord.id,
    ]);

    // 4. THE MAGIC UPSERT: Track the device session smoothly without spamming duplicates
    await connection.query(
      `INSERT INTO user_sessions (user_id, refresh_token, ip_address, user_agent, expires_at) 
       VALUES (?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE 
          refresh_token = VALUES(refresh_token), 
          expires_at = VALUES(expires_at),
          updated_at = CURRENT_TIMESTAMP`,
      [userRecord.id, refreshToken, ipAddress, userAgent, sessionExpiry],
    );

    // 5. Purge temporary registration token out of memory
    await connection.query(`DELETE FROM user_otps WHERE user_id = ?`, [
      userRecord.id,
    ]);

    await connection.commit();

    // Append security client payload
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
        id: userRecord.id,
        username: userRecord.username,
        role: userRecord.role,
      },
    });
  } catch (error) {
    await connection.rollback();
    next(error);
  } finally {
    connection.release();
  }
};

// 2. LOGIN USER (With "Remember Me" Checkbox)
export const login = async (req, res, next) => {
  const { email, password, rememberMe } = req.body;
  const ipAddress =
    req.ip || req.headers["x-forwarded-for"] || req.socket.remoteAddress;
  const userAgent = req.headers["user-agent"];

  const connection = await db.getConnection();

  try {
    const [users] = await connection.query(
      "SELECT * FROM users WHERE email = ?",
      [email],
    );
    if (users.length === 0)
      return next(new AppError("Incorrect email or password", 401));
    const user = users[0];

    const isPasswordCorrect = await bcrypt.compare(password, user.password);
    if (!isPasswordCorrect)
      return next(new AppError("Incorrect email or password", 401));

    const refreshTokenExpiry = rememberMe ? "30d" : "1d";
    const daysMultiplier = rememberMe ? 30 : 1;
    const cookieMaxAge = rememberMe
      ? daysMultiplier * 24 * 60 * 60 * 1000
      : null;
    const sessionExpiry = new Date(
      Date.now() + daysMultiplier * 24 * 60 * 60 * 1000,
    );

    const accessToken = signAccessToken(user.id, user.role);
    const refreshToken = jwt.sign(
      { id: user.id },
      process.env.JWT_REFRESH_SECRET,
      { expiresIn: refreshTokenExpiry },
    );

    // ==========================================
    // ⚡ START ATOMIC TRANSACTION BLOCK ⚡
    // ==========================================
    await connection.beginTransaction();

    // 1. Check how many TRULY UNIQUE devices this user has
    const [activeSessions] = await connection.query(
      `SELECT id FROM user_sessions WHERE user_id = ? AND expires_at > NOW()`,
      [user.id],
    );

    // 2. Check if this exact current device already has a session
    const [currentDeviceSession] = await connection.query(
      `SELECT id FROM user_sessions WHERE user_id = ? AND ip_address = ? AND user_agent = ?`,
      [user.id, ipAddress, userAgent],
    );

    // 🛑 If they are at 5 devices, and this is a completely NEW 6th device, kick the Least Recently Used (updated_at)
    if (activeSessions.length >= 5 && currentDeviceSession.length === 0) {
      // Find and delete the session that hasn't been refreshed for the longest time
      const [oldest] = await connection.query(
        `SELECT id FROM user_sessions WHERE user_id = ? ORDER BY updated_at ASC LIMIT 1`,
        [user.id],
      );
      if (oldest.length > 0) {
        await connection.query(`DELETE FROM user_sessions WHERE id = ?`, [
          oldest[0].id,
        ]);
      }
    }

    // 3. THE MAGIC UPSERT: Insert new row, OR update token/expiry if device matches perfectly
    await connection.query(
      `INSERT INTO user_sessions (user_id, refresh_token, ip_address, user_agent, expires_at) 
       VALUES (?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE 
          refresh_token = VALUES(refresh_token), 
          expires_at = VALUES(expires_at),
          updated_at = CURRENT_TIMESTAMP`,
      [user.id, refreshToken, ipAddress, userAgent, sessionExpiry],
    );

    await connection.commit();

    const cookieOptions = {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
    };
    if (cookieMaxAge) cookieOptions.maxAge = cookieMaxAge;

    res.cookie("refreshToken", refreshToken, cookieOptions);
    res.status(200).json({ status: "success", accessToken });
  } catch (error) {
    await connection.rollback();
    next(error);
  } finally {
    connection.release();
  }
};

export const handleRefreshToken = async (req, res, next) => {
  const cookies = req.cookies;
  if (!cookies?.refreshToken) {
    return next(new AppError("Unauthorized: No session token found", 401));
  }
  const oldRefreshToken = cookies.refreshToken;

  try {
    // 1. Look up the active session along with user metadata using an INNER JOIN
    const [sessions] = await db.query(
      `SELECT s.id AS session_id, s.expires_at, s.is_revoked, u.id AS user_id, u.role 
       FROM user_sessions s
       INNER JOIN users u ON s.user_id = u.id
       WHERE s.refresh_token = ?`,
      [oldRefreshToken],
    );

    // Security Guard: Token isn't in DB (already used, deleted, or fraud attempt)
    if (sessions.length === 0) {
      return next(new AppError("Forbidden: Invalid session state", 403));
    }

    const session = sessions[0];

    // Security Guard: If an admin or security script revoked this specific session
    if (session.is_revoked) {
      return next(new AppError("Forbidden: Session has been terminated", 403));
    }

    // Security Guard: Check database time constraint expiration
    if (new Date() > new Date(session.expires_at)) {
      // Clean up the expired database row right away
      await db.query("DELETE FROM user_sessions WHERE id = ?", [
        session.session_id,
      ]);
      return next(new AppError("Session expired. Please log in again.", 401));
    }

    // 2. Crypto Signature Verification using a clean synchronous pattern
    let decoded;
    try {
      decoded = jwt.verify(oldRefreshToken, process.env.JWT_REFRESH_SECRET);
    } catch (err) {
      // JWT signature failed or natively expired
      return next(new AppError("Session expired. Please log in again.", 401));
    }

    // 3. Generate a fresh set of tokens (Token Rotation UX)
    const newAccessToken = signAccessToken(session.user_id, session.role);
    const newRefreshToken = signRefreshToken(session.user_id);

    // Calculate new expiration date matching your standard lifespan (e.g., 1 day)
    const newSessionExpiry = new Date(Date.now() + 1 * 24 * 60 * 60 * 1000);

    // 4. Update the existing session row with the rotated refresh token string
    await db.query(
      `UPDATE user_sessions 
       SET refresh_token = ?, expires_at = ? 
       WHERE id = ?`,
      [newRefreshToken, newSessionExpiry, session.session_id],
    );

    // 5. Overwrite cookie configuration
    res.cookie("refreshToken", newRefreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
    });

    // 6. Return new access token payload back to application runtime memory
    res.json({ accessToken: newAccessToken });
  } catch (error) {
    next(error);
  }
};

export const logout = async (req, res, next) => {
  const cookies = req.cookies;

  // If no refresh token cookie exists, the user is already practically logged out on the client side
  if (!cookies?.refreshToken) {
    // return res.sendStatus(204); // 204: No Content (successful exit, nothing to clear)
    return res.status(200).json({
      status: "success",
      message: "Logged out successfully.",
    });
  }
  const refreshToken = cookies.refreshToken;

  try {
    // 1. Purge ONLY this specific session row from your multi-device tracking table
    await db.query("DELETE FROM user_sessions WHERE refresh_token = ?", [
      refreshToken,
    ]);

    // 2. Clear the cookie from the user's web browser storage
    res.clearCookie("refreshToken", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
    });

    // 3. Return success status code
    res.status(200).json({
      status: "success",
      message: "Logged out successfully from this device.",
    });
  } catch (error) {
    next(error);
  }
};
