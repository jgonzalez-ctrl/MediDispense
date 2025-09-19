import { 
  users, 
  orders, 
  scanLogs,
  type User, 
  type InsertUser,
  type Order,
  type InsertOrder,
  type ScanLog,
  type InsertScanLog
} from "@shared/schema";
import { db } from "./db";
import { eq, like, and, desc, or } from "drizzle-orm";
import { snowflakeClient } from "./snowflake-client";

export interface IStorage {
  // User methods
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Order methods - Local + External hybrid
  getOrders(): Promise<Order[]>;
  getLocalOrders(): Promise<Order[]>;
  getExternalOrders(): Promise<Order[]>;
  getOrder(id: string): Promise<Order | undefined>;
  getOrdersByStatus(status: string): Promise<Order[]>;
  searchOrders(query: string): Promise<Order[]>;
  createOrder(order: InsertOrder): Promise<Order>;
  updateOrderStatus(id: string, status: string): Promise<Order | undefined>;
  
  // External sync methods
  syncExternalOrders(): Promise<{ newOrdersCreated: number; totalExternal: number }>;
  
  // Scan log methods
  createScanLog(scanLog: InsertScanLog): Promise<ScanLog>;
  getScanLogsByOrder(orderId: string): Promise<ScanLog[]>;
}

export class DatabaseStorage implements IStorage {
  private externalOrdersCache: Order[] = [];
  private lastSyncTime: number = 0;
  private cacheValidityMs: number = 10 * 60 * 1000; // 10 minutes
  // User methods
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(insertUser)
      .returning();
    return user;
  }

  // Order methods - Hybrid (Local + External)
  async getOrders(): Promise<Order[]> {
    // Get local orders from PostgreSQL
    const localOrders = await this.getLocalOrders();
    
    // Get cached external orders (non-blocking)
    const externalOrders = await this.getExternalOrders();
    
    // Combine and sort by order date
    const allOrders = [...localOrders, ...externalOrders];
    return allOrders.sort((a, b) => 
      new Date(b.orderDate).getTime() - new Date(a.orderDate).getTime()
    );
  }
  
  async getLocalOrders(): Promise<Order[]> {
    return await db.select().from(orders).orderBy(desc(orders.orderDate));
  }
  
  async getExternalOrders(): Promise<Order[]> {
    // Return cached external orders if cache is still valid
    const now = Date.now();
    const cacheAge = now - this.lastSyncTime;
    const cacheValid = this.externalOrdersCache.length > 0 && cacheAge < this.cacheValidityMs;
    
    console.log(`CACHE DEBUG: cache length=${this.externalOrdersCache.length}, cacheAge=${cacheAge}ms, valid=${cacheValid}`);
    
    if (cacheValid) {
      console.log(`CACHE HIT: Returning ${this.externalOrdersCache.length} cached external orders`);
      return this.externalOrdersCache;
    }
    
    // If cache expired but has data, return stale data (better UX)
    if (this.externalOrdersCache.length > 0) {
      console.log(`CACHE STALE: Returning ${this.externalOrdersCache.length} stale external orders (age: ${Math.round(cacheAge/1000/60)}min)`);
      return this.externalOrdersCache;
    }
    
    // If cache is empty, return empty array and let explicit sync populate it
    console.log('CACHE MISS: External orders cache is empty, returning empty array');
    return [];
  }

  async getOrder(id: string): Promise<Order | undefined> {
    // Check if it's an external order (starts with 'sf-')
    if (id.startsWith('sf-')) {
      // Use cached external orders
      return this.externalOrdersCache.find(order => order.id === id);
    }
    
    // Get local order
    const [order] = await db.select().from(orders).where(eq(orders.id, id));
    return order || undefined;
  }

  async getOrdersByStatus(status: string): Promise<Order[]> {
    // Get local orders by status
    const localOrders = await db.select().from(orders).where(eq(orders.status, status));
    
    // Get cached external orders by status
    const externalFiltered = this.externalOrdersCache.filter(order => order.status === status);
    
    // Combine and sort
    const allOrders = [...localOrders, ...externalFiltered];
    return allOrders.sort((a, b) => 
      new Date(b.orderDate).getTime() - new Date(a.orderDate).getTime()
    );
  }

  async searchOrders(query: string): Promise<Order[]> {
    const searchTerm = `%${query}%`;
    
    // Search local orders
    const localResults = await db.select().from(orders).where(
      or(
        like(orders.patientName, searchTerm),
        like(orders.ndc, searchTerm),
        like(orders.vaccineName, searchTerm),
        like(orders.patientId, searchTerm)
      )
    );
    
    // Search cached external orders
    const externalResults = this.externalOrdersCache.filter(order => 
      order.patientName?.toLowerCase().includes(query.toLowerCase()) ||
      order.ndc?.toLowerCase().includes(query.toLowerCase()) ||
      order.vaccineName?.toLowerCase().includes(query.toLowerCase()) ||
      order.patientId?.toLowerCase().includes(query.toLowerCase())
    );
    
    // Combine and sort
    const allResults = [...localResults, ...externalResults];
    return allResults.sort((a, b) => 
      new Date(b.orderDate).getTime() - new Date(a.orderDate).getTime()
    );
  }

  async createOrder(insertOrder: InsertOrder): Promise<Order> {
    const [order] = await db
      .insert(orders)
      .values(insertOrder)
      .returning();
    return order;
  }

  async updateOrderStatus(id: string, status: string): Promise<Order | undefined> {
    // Check if it's an external order (starts with 'sf-')
    if (id.startsWith('sf-')) {
      // For external orders, we can't update the source system
      // Return a virtual updated order for UI purposes
      const externalOrders = await this.getExternalOrders();
      const externalOrder = externalOrders.find(order => order.id === id);
      if (externalOrder) {
        return { ...externalOrder, status };
      }
      return undefined;
    }
    
    // Update local orders normally
    const [order] = await db
      .update(orders)
      .set({ status })
      .where(eq(orders.id, id))
      .returning();
    return order || undefined;
  }
  
  // External sync methods
  async syncExternalOrders(): Promise<{ newOrdersCreated: number; totalExternal: number }> {
    try {
      const externalData = await snowflakeClient.syncExternalOrders();
      const newOrders = [...externalData.pending, ...externalData.inProcess];
      
      // Update cache - always refresh completely
      const previousCount = this.externalOrdersCache.length;
      this.externalOrdersCache = newOrders;
      this.lastSyncTime = Date.now();
      
      const totalExternal = newOrders.length;
      // When forcing fresh sync, consider all orders as new to reflect complete refresh
      const newOrdersCreated = totalExternal;
      
      console.log(`Synced ${totalExternal} external orders from Snowflake (forced refresh)`);
      
      return {
        newOrdersCreated,
        totalExternal
      };
    } catch (error) {
      console.error('Error syncing external orders:', error);
      throw error;
    }
  }

  // Scan log methods
  async createScanLog(insertScanLog: InsertScanLog): Promise<ScanLog> {
    const [scanLog] = await db
      .insert(scanLogs)
      .values(insertScanLog)
      .returning();
    return scanLog;
  }

  async getScanLogsByOrder(orderId: string): Promise<ScanLog[]> {
    return await db.select().from(scanLogs).where(eq(scanLogs.orderId, orderId));
  }
}

export const storage = new DatabaseStorage();
