import cron from "node-cron";
import { reconcileOrphanedAttachments } from "./reconcileOrphanedAttachments.js";

export function startScheduledJobs() {
  // Runs once every hour, at minute 0
  // cron.schedule("0 * * * *", () => {
  //   reconcileOrphanedAttachments();
  // });
  // cron.schedule("*/10 * * * * *", () => {
  //   reconcileOrphanedAttachments();
  // });

  cron.schedule("0 0 * * *", () => {
    reconcileOrphanedAttachments();
  });

  console.log(
    "[scheduler] Orphaned attachment reconciliation job scheduled (hourly)",
  );
}
