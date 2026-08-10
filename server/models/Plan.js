// models/Plan.js
import mongoose from "mongoose";

const planSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      required: true,
      unique: true, // "free", "basic_3m", "advance_6m", "advance_yearly" (future)
      trim: true,
    },
    name: {
      type: String,
      required: true, // display name, e.g. "Advance — 6 Months"
      trim: true,
    },
    tier_rank: {
      type: Number,
      required: true, // 0 = free, 1 = basic, 2 = advance — used for access comparisons
    },
    duration_days: {
      type: Number,
      required: true, // 0 for free (no expiry), 90, 180, 365...
    },
    price_inr: {
      type: Number,
      required: true,
      default: 0,
    },
    features: {
      type: [String],
      default: [], // e.g. ["advanced_metrics", "unlimited_backtests"]
    },
    is_active: {
      type: Boolean,
      default: true, // false = retired, hidden from checkout, but old subscriptions still reference it
    },
  },
  { timestamps: { createdAt: "created_at", updatedAt: "updated_at" } }
);

const Plan = mongoose.model("Plan", planSchema);
export default Plan;