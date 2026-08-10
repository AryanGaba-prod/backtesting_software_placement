// middlewares/requirePlan.js
import Subscription from "../models/Subscription.js";
import AppError from "../utils/appError.js";

export const requirePlan = (minTierRank) => async (req, res, next) => {
  try {
    const sub = await Subscription.findOne({
      user_id: req.user.id,
      status: "active",
    }).populate("plan_id");

    const currentTierRank =
      sub && sub.expires_at > new Date() ? sub.plan_id.tier_rank : 0;

    // If an active subscription has actually expired but status wasn't
    // updated yet (cron hasn't run), don't silently trust it either.
    if (sub && sub.expires_at <= new Date() && sub.status === "active") {
      sub.status = "expired";
      await sub.save(); // lazy correction — also see cron note below
    }

    if (currentTierRank < minTierRank) {
      return next(new AppError("This feature requires a higher plan.", 403));
    }

    req.subscriptionTier = currentTierRank;
    next();
  } catch (error) {
    next(error);
  }
};