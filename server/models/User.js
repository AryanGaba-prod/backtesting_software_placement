import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
    },
    password: {
      type: String,
      required: true,
    },
    status: {
      type: String,
      enum: ["pending", "active", "suspended"],
      default: "pending",
    },
    role: {
      type: String,
      enum: ["user", "admin"],
      default: "user",
    },
  },
  {
    timestamps: { createdAt: "created_at", updatedAt: false }, // Replicates your TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  }
);

// 💥 CASCADE DELETE MIDDLEWARE:
// When a user is deleted, automatically wipe out their OTPs and Sessions just like MySQL's ON DELETE CASCADE
userSchema.pre("deleteOne", { document: true, query: false }, async function (next) {
  try {
    await mongoose.model("UserOtp").deleteMany({ user_id: this._id });
    await mongoose.model("UserSession").deleteMany({ user_id: this._id });
    next();
  } catch (err) {
    next(err);
  }
});

const User = mongoose.model("User", userSchema);
export default User;