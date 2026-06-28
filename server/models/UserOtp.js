import mongoose from "mongoose";

const userOtpSchema = new mongoose.Schema(
  {
    user_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true, // Guarantees a single active OTP row per user
    },
    otp_hash: {
      type: String,
      required: true,
    },
    otp_expires_at: {
      type: Date,
      required: true,
    },
  },
  {
    timestamps: { createdAt: "created_at", updatedAt: false },
  }
);

const UserOtp = mongoose.model("UserOtp", userOtpSchema);
export default UserOtp;