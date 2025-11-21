import { storage } from './storage';

export class ExternalOrdersSyncService {
  private isRunning = false;
  private intervalId: NodeJS.Timeout | null = null;
  
  start(intervalMs: number = 60 * 60 * 1000) {
    if (this.isRunning) {
      console.log("External Orders sync service is already running");
      return;
    }
    
    console.log(`Starting External Orders sync service (interval: ${intervalMs}ms - ${intervalMs / 1000 / 60} minutes)`);
    this.isRunning = true;
    
    // Delay first sync to allow server initialization to complete
    setTimeout(() => {
      void this.processSync().catch(error => {
        console.error("[EXTERNAL ORDERS SYNC] Unhandled error in initial sync:", error);
      });
    }, 10000); // Wait 10 seconds before first sync (after Care Manager)
    
    this.intervalId = setInterval(() => {
      void this.processSync().catch(error => {
        console.error("[EXTERNAL ORDERS SYNC] Unhandled error in scheduled sync:", error);
      });
    }, intervalMs);
  }
  
  stop() {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
    this.isRunning = false;
    console.log("External Orders sync service stopped");
  }
  
  async processSync() {
    console.log("[EXTERNAL ORDERS SYNC] Starting automatic orders sync from Snowflake...");
    
    try {
      const result = await storage.syncExternalOrders();
      
      console.log(`[EXTERNAL ORDERS SYNC] Successfully synced ${result.totalExternal} orders (${result.newOrdersCreated} new, ${result.medicationsCreated} medications, ${result.inventoryItemsCreated} inventory items)`);
    } catch (error) {
      console.error("[EXTERNAL ORDERS SYNC] Error during sync:", error);
    }
  }
}

export const externalOrdersSyncService = new ExternalOrdersSyncService();
