import { storage } from "./storage";

export class FrontDeskSyncService {
  private isRunning = false;
  private intervalId: NodeJS.Timeout | null = null;
  
  start(intervalMs: number = 10 * 60 * 1000) { // Every 10 minutes
    if (this.isRunning) {
      console.log("Front Desk sync service is already running");
      return;
    }
    
    console.log(`Starting Front Desk sync service (interval: ${intervalMs}ms - ${intervalMs / 1000 / 60} minutes)`);
    this.isRunning = true;
    
    // Run first sync immediately after a short delay
    setTimeout(() => {
      void this.processSync().catch(error => {
        console.error("[FRONT DESK SYNC] Unhandled error in initial sync:", error);
      });
    }, 3000); // Wait 3 seconds before first sync
    
    this.intervalId = setInterval(() => {
      void this.processSync().catch(error => {
        console.error("[FRONT DESK SYNC] Unhandled error in scheduled sync:", error);
      });
    }, intervalMs);
  }
  
  stop() {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
    this.isRunning = false;
    console.log("Front Desk sync service stopped");
  }
  
  async processSync() {
    console.log("[FRONT DESK SYNC] Starting automatic task sync from Snowflake...");
    
    try {
      const result = await storage.syncFrontDeskTasks();
      
      if (result.success) {
        console.log(`[FRONT DESK SYNC] Successfully synced ${result.upserted} tasks (${result.unchanged} unchanged)`);
      } else {
        console.error(`[FRONT DESK SYNC] Sync failed: ${result.error}`);
      }
    } catch (error) {
      console.error("[FRONT DESK SYNC] Error during sync:", error);
    }
  }
  
  // Method to manually trigger sync (for API endpoint)
  async manualSync() {
    return await this.processSync();
  }
}

export const frontDeskSyncService = new FrontDeskSyncService();
