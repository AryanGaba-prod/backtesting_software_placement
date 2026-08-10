// models/Subscription.js
import mongoose from "mongoose";

const subscriptionSchema = new mongoose.Schema(
  {
    user_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    plan_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Plan",
      required: true,
    },
    status: {
      type: String,
      enum: ["active", "expired", "cancelled"],
      default: "active",
    },
    started_at: {
      type: Date,
      default: Date.now,
    },
    expires_at: {
      type: Date,
      required: true, // computed as started_at + plan.duration_days at creation time
    },
    payment_ref: {
      type: String, // Stripe/Razorpay session or subscription ID, for reconciliation
      default: null,
    },
  },
  { timestamps: { createdAt: "created_at", updatedAt: false } }
);

// Common access pattern: "does this user have an active subscription right now"
subscriptionSchema.index({ user_id: 1, status: 1 });

const Subscription = mongoose.model("Subscription", subscriptionSchema);
export default Subscription;