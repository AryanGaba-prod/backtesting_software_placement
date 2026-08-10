import cloudinary from "../config/cloudinary.js";
import ContactTicket from "../models/ContactTicket.js";

const GRACE_PERIOD_MS = 60 * 60 * 1000; // 1 hour — give in-flight uploads time to complete

export async function reconcileOrphanedAttachments() {
  console.log("[reconcile] Starting orphaned attachment sweep...");

  let totalScanned = 0;
  let totalDeleted = 0;
  let nextCursor = null;

  try {
    // Build a set of every public_id currently referenced by a real ticket —
    // do this once per run, not per-image, to avoid N+1 DB queries.
    const tickets = await ContactTicket.find({}, { "attachments.public_id": 1 }).lean();
    const referencedIds = new Set();
    for (const ticket of tickets) {
      for (const attachment of ticket.attachments || []) {
        referencedIds.add(attachment.public_id);
      }
    }

    do {
      const result = await cloudinary.api.resources({
        type: "upload",
        prefix: "contact-tickets/",
        max_results: 100,
        next_cursor: nextCursor,
      });

      for (const resource of result.resources) {
        totalScanned++;

        const createdAt = new Date(resource.created_at).getTime();
        const age = Date.now() - createdAt;

        // Skip anything still within the grace period — might be an
        // in-flight upload whose ticket hasn't been created yet.
        if (age < GRACE_PERIOD_MS) continue;

        // If this image isn't referenced by any real ticket, it's orphaned.
        if (!referencedIds.has(resource.public_id)) {
          await cloudinary.uploader.destroy(resource.public_id);
          totalDeleted++;
          console.log(`[reconcile] Deleted orphaned image: ${resource.public_id}`);
        }
      }

      nextCursor = result.next_cursor;
    } while (nextCursor);

    console.log(
      `[reconcile] Sweep complete. Scanned: ${totalScanned}, Deleted: ${totalDeleted}`
    );
  } catch (error) {
    console.error("[reconcile] Sweep failed:", error);
  }
}