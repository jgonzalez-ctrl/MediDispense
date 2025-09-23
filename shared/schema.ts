import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, timestamp, boolean, decimal } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Shared status enum for consistency across frontend/backend
export const ORDER_STATUS = {
  PENDING: 'pending',
  IN_PROCESS: 'in_process', 
  DISPENSED: 'dispensed'
} as const;

export type OrderStatus = typeof ORDER_STATUS[keyof typeof ORDER_STATUS];

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const orders = pgTable("orders", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  patientId: text("patient_id").notNull(),
  vaccineName: text("vaccine_name").notNull(),
  ndc: text("ndc"),
  quantity: integer("quantity").notNull(),
  refills: integer("refills").notNull().default(1),
  status: text("status").notNull().default(ORDER_STATUS.PENDING),
  prescriber: text("prescriber"),
  orderDate: timestamp("order_date").notNull().defaultNow(),
  dueDate: timestamp("due_date"),
  notes: text("notes"),
});

export const scanLogs = pgTable("scan_logs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  orderId: varchar("order_id").references(() => orders.id),
  scannedNdc: text("scanned_ndc").notNull(),
  scanTimestamp: timestamp("scan_timestamp").notNull().defaultNow(),
  isValid: boolean("is_valid").notNull(),
  pharmacistId: varchar("pharmacist_id").references(() => users.id),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export const insertOrderSchema = createInsertSchema(orders).omit({
  id: true,
  orderDate: true,
});

export const insertScanLogSchema = createInsertSchema(scanLogs).omit({
  id: true,
  scanTimestamp: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type Order = typeof orders.$inferSelect;
export type InsertOrder = z.infer<typeof insertOrderSchema>;
export type ScanLog = typeof scanLogs.$inferSelect;
export type InsertScanLog = z.infer<typeof insertScanLogSchema>;
