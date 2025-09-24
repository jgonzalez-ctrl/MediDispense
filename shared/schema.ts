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

// Inventory Management Tables
export const medications = pgTable("medications", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  genericName: text("generic_name"),
  ndc: text("ndc").notNull().unique(),
  manufacturer: text("manufacturer"),
  unitSize: text("unit_size"), // e.g., "0.5ml", "1 vial"
  dosageForm: text("dosage_form"), // e.g., "injection", "tablet"
  strength: text("strength"), // e.g., "600mg/3ml"
  category: text("category").default('vaccine'), // vaccine, medication, etc
  minStockLevel: integer("min_stock_level").default(5),
  maxStockLevel: integer("max_stock_level").default(100),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const inventory = pgTable("inventory", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  medicationId: varchar("medication_id").references(() => medications.id).notNull(),
  location: text("location").default('main'), // e.g., 'main', 'refrigerator', 'freezer'
  currentStock: integer("current_stock").default(0),
  reservedStock: integer("reserved_stock").default(0), // Stock reserved for pending orders
  lotNumber: text("lot_number"),
  expirationDate: timestamp("expiration_date"),
  lastUpdated: timestamp("last_updated").notNull().defaultNow(),
});

export const inventoryMovements = pgTable("inventory_movements", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  inventoryId: varchar("inventory_id").references(() => inventory.id).notNull(),
  medicationId: varchar("medication_id").references(() => medications.id).notNull(),
  orderId: varchar("order_id").references(() => orders.id), // Null for non-order movements
  movementType: text("movement_type").notNull(), // 'receipt', 'dispensing', 'adjustment', 'waste', 'transfer'
  quantity: integer("quantity").notNull(), // Positive for in, negative for out
  previousStock: integer("previous_stock").notNull(),
  newStock: integer("new_stock").notNull(),
  reason: text("reason"), // Optional reason for movement
  performedBy: varchar("performed_by").references(() => users.id),
  timestamp: timestamp("timestamp").notNull().defaultNow(),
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

// Inventory schemas
export const insertMedicationSchema = createInsertSchema(medications).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertInventorySchema = createInsertSchema(inventory).omit({
  id: true,
  lastUpdated: true,
});

export const insertInventoryMovementSchema = createInsertSchema(inventoryMovements).omit({
  id: true,
  timestamp: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type Order = typeof orders.$inferSelect;
export type InsertOrder = z.infer<typeof insertOrderSchema>;
export type ScanLog = typeof scanLogs.$inferSelect;
export type InsertScanLog = z.infer<typeof insertScanLogSchema>;

// Inventory types
export type Medication = typeof medications.$inferSelect;
export type InsertMedication = z.infer<typeof insertMedicationSchema>;
export type Inventory = typeof inventory.$inferSelect;
export type InsertInventory = z.infer<typeof insertInventorySchema>;
export type InventoryMovement = typeof inventoryMovements.$inferSelect;
export type InsertInventoryMovement = z.infer<typeof insertInventoryMovementSchema>;
