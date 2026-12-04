import { cleanupExpiredHolds } from "../services/inventoryService.js";

let intervalId = null;

export function startHoldCleanupWorker(intervalMs = 2 * 60 * 1000) {
  if (intervalId) return;

  console.log(`[Job Worker] Starting inventory hold cleanup sweeper (every ${intervalMs / 1000}s)...`);

  intervalId = setInterval(async () => {
    try {
      const result = await cleanupExpiredHolds();
      if (result.releasedCount > 0) {
        console.log(`[Job Worker] Swept and released ${result.releasedCount} expired inventory holds.`);
      }
    } catch (err) {
      console.error("[Job Worker] Error running hold cleanup:", err.message);
    }
  }, intervalMs);
}

export function stopHoldCleanupWorker() {
  if (intervalId) {
    clearInterval(intervalId);
    intervalId = null;
  }
}
