import jwt from "jsonwebtoken";
import crypto from "crypto";

export const signAccessToken = (userId, role) => {
  return jwt.sign({ id: userId, role }, process.env.JWT_ACCESS_SECRET, {
    expiresIn: "15m",
  });
};

export const signRefreshToken = (userId) => {
  return jwt.sign({ id: userId }, process.env.JWT_REFRESH_SECRET, {
    expiresIn: "1d",
  });
};

export const generateOtp = () => crypto.randomInt(100000, 999999).toString();
export const hashOtp = (otpString) =>
  crypto.createHash("sha256").update(otpString).digest("hex");