// scripts/seedPlans.js
import mongoose from "mongoose";
import Plan from "../models/Plan.js";

const PLANS = [
  {
    key: "free",
    name: "Free",
    tier_rank: 0,
    duration_days: 0,
    price_inr: 0,
    features: ["basic_backtesting"],
  },
  {
    key: "basic_3m",
    name: "Basic — 3 Months",
    tier_rank: 1,
    duration_days: 90,
    price_inr: 999, // adjust to your actual pricing
    features: ["basic_backtesting", "unlimited_backtests"],
  },
  {
    key: "advance_6m",
    name: "Advance — 6 Months",
    tier_rank: 2,
    duration_days: 180,
    price_inr: 1799,
    features: ["basic_backtesting", "unlimited_backtests", "advanced_metrics"],
  },
];

async function planSeeder() {
  await mongoose.connect(process.env.DATABASE_URL);

  for (const plan of PLANS) {
    await Plan.findOneAndUpdate(
      { key: plan.key },
      plan,
      { upsert: true, new: true } // creates if missing, updates if key already exists
    );
    console.log(`Upserted plan: ${plan.key}`);
  }

  console.log("Plan seeding complete.");
  await mongoose.disconnect();
}

planSeeder().catch((err) => {
  console.error("Seeding failed:", err);
  process.exit(1);
});