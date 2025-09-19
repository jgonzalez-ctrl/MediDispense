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
import { eq, like, and, desc } from "drizzle-orm";

export interface IStorage {
  // User methods
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Order methods
  getOrders(): Promise<Order[]>;
  getOrder(id: string): Promise<Order | undefined>;
  getOrdersByStatus(status: string): Promise<Order[]>;
  searchOrders(query: string): Promise<Order[]>;
  createOrder(order: InsertOrder): Promise<Order>;
  updateOrderStatus(id: string, status: string): Promise<Order | undefined>;
  
  // Scan log methods
  createScanLog(scanLog: InsertScanLog): Promise<ScanLog>;
  getScanLogsByOrder(orderId: string): Promise<ScanLog[]>;
}

export class DatabaseStorage implements IStorage {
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

  // Order methods
  async getOrders(): Promise<Order[]> {
    return await db.select().from(orders).orderBy(desc(orders.orderDate));
  }

  async getOrder(id: string): Promise<Order | undefined> {
    const [order] = await db.select().from(orders).where(eq(orders.id, id));
    return order || undefined;
  }

  async getOrdersByStatus(status: string): Promise<Order[]> {
    return await db.select().from(orders).where(eq(orders.status, status));
  }

  async searchOrders(query: string): Promise<Order[]> {
    const searchTerm = `%${query}%`;
    return await db.select().from(orders).where(
      and(
        like(orders.patientName, searchTerm),
        like(orders.ndc, searchTerm),
        like(orders.vaccineName, searchTerm)
      )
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
    const [order] = await db
      .update(orders)
      .set({ status })
      .where(eq(orders.id, id))
      .returning();
    return order || undefined;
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
