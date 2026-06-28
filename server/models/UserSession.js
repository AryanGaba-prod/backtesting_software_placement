import mongoose from "mongoose";

const userSessionSchema = new mongoose.Schema(
  {
    user_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    refresh_token: {
      type: String,
      required: true,
    },
    ip_address: {
      type: String,
      required: true,
    },
    user_agent: {
      type: String,
      required: true,
    },
    is_revoked: {
      type: Boolean,
      default: false,
    },
    expires_at: {
      type: Date,
      required: true,
    },
  },
  {
    // Replicates your DEFAULT CURRENT_TIMESTAMP and ON UPDATE CURRENT_TIMESTAMP behaviors
    timestamps: { createdAt: "created_at", updatedAt: "updated_at" }, 
  }
);

// 🔒 REPLICATE MULTI-COLUMN UNIQUE CONSTRAINT:
// Compound index ensures a user can't create multiple identical sessions on the exact same device and IP combination.
userSessionSchema.index(
  { user_id: 1, ip_address: 1, user_agent: 1 }, 
  { unique: true, name: "unique_device_session" }
);

const UserSession = mongoose.model("UserSession", userSessionSchema);
export default UserSession;