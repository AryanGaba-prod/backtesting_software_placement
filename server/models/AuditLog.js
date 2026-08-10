// models/AuditLog.js
import mongoose from "mongoose";

const AuditLogSchema = new mongoose.Schema(
  {
    user_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    event_type: {
      type: String,
      required: true,
      enum: [
        // ── Auth lifecycle ──
        "user_registered",
        "otp_verified_signup",
        "otp_resent",
        "user_login",
        "login_failed",
        "user_logout",

        // ── Password / email changes ──
        "password_changed",
        "email_changed",

        // ── Forgot password flow ──
        "password_reset_requested",
        "password_reset_otp_verified",
        "password_reset_completed",

        // ── Session / security ──
        "session_revoked",
        "all_sessions_revoked",

        // ── Support ──
        "contact_ticket_submitted",

        // trade specific
        "save_trade",
        "edit_save_trade",
        "delete_save_trade",
      ],
      index: true,
    },

    // Flexible, event-specific details — shape varies per event_type,
    // deliberately untyped so new event types never require a schema change.
    metadata: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },

    ip_address: { type: String },
    user_agent: { type: String },
  },
  {
    timestamps: { createdAt: "created_at", updatedAt: false }, // logs are immutable — no updated_at needed
  }
);

// Primary access pattern: "show this user's activity, most recent first"
AuditLogSchema.index({ user_id: 1, created_at: -1 });

// Secondary pattern: "show all events of a given type across users" (e.g. security review)
AuditLogSchema.index({ event_type: 1, created_at: -1 });

const AuditLog = mongoose.model("AuditLog", AuditLogSchema);
export default AuditLog;