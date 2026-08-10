import mongoose from "mongoose";

const userOtpSchema = new mongoose.Schema(
  {
    user_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    purpose: {
      type: String,
      enum: ["signup", "password_reset","email_change"],
      required: true,
    },
    otp_hash: {
      type: String,
      required: true,
    },
    otp_expires_at: {
      type: Date,
      required: true,
    },
    // Enforces the 1-minute cooldown window
    last_requested_at: {
      type: Date,
      default: Date.now,
    },
    // Tracks requests within the current 24-hour rolling window (Max 5)
    daily_count: {
      type: Number,
      default: 1,
    },
    // Tracks start of current 24-hour window
    daily_reset_at: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: { createdAt: "created_at", updatedAt: "updated_at" },
  }
);

// Compound index guarantees 1 active OTP document per (user_id, purpose) pair
userOtpSchema.index({ user_id: 1, purpose: 1 }, { unique: true });

const UserOtp = mongoose.model("UserOtp", userOtpSchema);
export default UserOtp;