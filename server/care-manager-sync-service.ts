import { storage } from "./storage";

export class CareManagerSyncService {
  private isRunning = false;
  private intervalId: NodeJS.Timeout | null = null;
  
  start(intervalMs: number = 60 * 60 * 1000) {
    if (this.isRunning) {
      console.log("Care Manager sync service is already running");
      return;
    }
    
    console.log(`Starting Care Manager sync service (interval: ${intervalMs}ms - ${intervalMs / 1000 / 60} minutes)`);
    this.isRunning = true;
    
    // Delay first sync to allow server initialization to complete
    setTimeout(() => {
      void this.processSync().catch(error => {
        console.error("[CARE MANAGER SYNC] Unhandled error in initial sync:", error);
      });
    }, 5000); // Wait 5 seconds before first sync
    
    this.intervalId = setInterval(() => {
      void this.processSync().catch(error => {
        console.error("[CARE MANAGER SYNC] Unhandled error in scheduled sync:", error);
      });
    }, intervalMs);
  }
  
  stop() {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
    this.isRunning = false;
    console.log("Care Manager sync service stopped");
  }
  
  async processSync() {
    console.log("[CARE MANAGER SYNC] Starting automatic patient sync from Snowflake...");
    
    try {
      const result = await storage.syncSnowflakePatients();
      
      await storage.updateSyncState({
        lastSyncAt: new Date(),
        lastSyncStatus: result.lastSyncStatus,
        lastSyncMessage: result.lastSyncMessage,
        patientsUpdated: result.patientsUpdated
      });
      
      if (result.lastSyncStatus === 'success') {
        console.log(`[CARE MANAGER SYNC] Successfully synced ${result.patientsUpdated} patients (${result.skippedCount} skipped)`);
      } else {
        console.error(`[CARE MANAGER SYNC] Sync failed: ${result.lastSyncMessage}`);
      }
    } catch (error) {
      console.error("[CARE MANAGER SYNC] Error during sync:", error);
      
      try {
        await storage.updateSyncState({
          lastSyncAt: new Date(),
          lastSyncStatus: 'error',
          lastSyncMessage: error instanceof Error ? error.message : 'Unknown error',
          patientsUpdated: 0
        });
      } catch (updateError) {
        console.error("[CARE MANAGER SYNC] Failed to update sync state:", updateError);
      }
    }
  }
}

export const careManagerSyncService = new CareManagerSyncService();
