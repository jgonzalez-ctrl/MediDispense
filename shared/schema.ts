import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, timestamp, boolean, decimal, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Shared status enum for consistency across frontend/backend
export const ORDER_STATUS = {
  PENDING: 'pending',
  IN_PROCESS: 'in_process',
  PREPARED: 'prepared',
  DISPENSED: 'dispensed'
} as const;

export type OrderStatus = typeof ORDER_STATUS[keyof typeof ORDER_STATUS];

// User roles enum - database-enforced
export const USER_ROLE = {
  FRONT_DESK: 'front_desk',
  NURSE: 'nurse',
  CARE_MANAGER: 'care_manager',
  PHARMACY: 'pharmacy',
  MANAGER: 'manager',
  ADMIN: 'admin'
} as const;

export type UserRole = typeof USER_ROLE[keyof typeof USER_ROLE];

// PostgreSQL enum for user roles (database-enforced)
export const userRoleEnum = pgEnum('user_role', [
  'front_desk',
  'nurse', 
  'care_manager',
  'pharmacy',
  'manager',
  'admin'
]);

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  role: userRoleEnum("role").notNull().default('front_desk'),
  fullName: text("full_name"),
  email: text("email"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// Modules table - defines available system modules
export const modules = pgTable("modules", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull().unique(), // e.g., "dashboard", "front_desk", "dispensing"
  displayName: text("display_name").notNull(), // e.g., "Dashboard", "Front Desk"
  description: text("description"),
  isActive: boolean("is_active").default(true).notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// User modules table - tracks which modules are assigned to each user
export const userModules = pgTable("user_modules", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: 'cascade' }),
  moduleId: varchar("module_id").notNull().references(() => modules.id, { onDelete: 'cascade' }),
  assignedAt: timestamp("assigned_at").notNull().defaultNow(),
  assignedBy: varchar("assigned_by").references(() => users.id),
});

// Session table managed by express-session
export const sessions = pgTable("session", {
  sid: varchar("sid").primaryKey(),
  sess: text("sess").notNull(),
  expire: timestamp("expire").notNull(),
});

export const orders = pgTable("orders", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  patientId: text("patient_id").notNull(),
  lastName: text("last_name"),
  firstName: text("first_name"),
  dob: timestamp("dob"),
  sex: text("sex"),
  address: text("address"),
  vaccineName: text("vaccine_name").notNull(),
  ndc: text("ndc"),
  quantity: integer("quantity").notNull().default(1),
  refills: integer("refills").notNull().default(1),
  status: text("status").notNull().default(ORDER_STATUS.IN_PROCESS),
  prescriber: text("prescriber"),
  medCreatedBy: text("med_created_by"),
  orderDate: timestamp("order_date").notNull().defaultNow(),
  dueDate: timestamp("due_date"),
  dispenseDate: timestamp("dispense_date"),
  notes: text("notes"),
  appointmentDate: timestamp("appointment_date"),
  appointmentAssignedBy: varchar("appointment_assigned_by").references(() => users.id),
  appointmentConfirmedBy: varchar("appointment_confirmed_by").references(() => users.id),
  comments: text("comments"),
  commentAuthor: text("comment_author"),
  commentAuthorId: varchar("comment_author_id").references(() => users.id),
  insurancePrimary: text("insurance_primary"),
  insuranceSecondary: text("insurance_secondary"),
  lastVisitDate: timestamp("last_visit_date"),
  lastVisitBilledName: text("last_visit_billed_name"),
  lastAppointmentId: text("last_appointment_id"),
  preparedBy: varchar("prepared_by").references(() => users.id),
  dispensedBy: varchar("dispensed_by").references(() => users.id),
  ndcAssignedBy: varchar("ndc_assigned_by").references(() => users.id),
  patientPhoto: text("patient_photo"),
  idCardIssuedDate: timestamp("id_card_issued_date"),
  diagnosisB20: boolean("diagnosis_b20").default(false), // HIV with symptomatic disease (ICD-10: B20)
  diagnosisB20UpdatedAt: timestamp("diagnosis_b20_updated_at"),
  snowflakePatientId: text("snowflake_patient_id"), // Nullable link to snowflake_patients for enriched patient data
  insuranceVerified: boolean("insurance_verified").default(false), // For BLISS CARES PROGRAM insurance verification
  insuranceVerifiedBy: varchar("insurance_verified_by").references(() => users.id),
  insuranceVerifiedAt: timestamp("insurance_verified_at"),
  taskCompleted: boolean("task_completed").default(false), // Front Desk task completion flag
  taskCompletedBy: varchar("task_completed_by").references(() => users.id),
  taskCompletedAt: timestamp("task_completed_at"),
  taskCompletedNotes: text("task_completed_notes"), // Optional notes when completing task
  taskProvider: text("task_provider"), // Provider for the completed task (from Snowflake)
});

// Front Desk Tasks - Stored locally from Snowflake sync
export const frontDeskTasks = pgTable("front_desk_tasks", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  
  // Snowflake data
  appointmentDate: timestamp("appointment_date").notNull(),
  appointmentCheckInDateTime: timestamp("appointment_check_in_datetime"),
  patientId: text("patient_id").notNull(),
  firstName: text("first_name"),
  lastName: text("last_name"),
  appointmentType: text("appointment_type"),
  provider: text("provider"),
  insurance: text("insurance"),
  
  // Signature dates
  sigEffectiveDate: timestamp("sig_effective_date"),
  sigExpirationDate: timestamp("sig_expiration_date"),
  
  // Financial data
  copay: decimal("copay", { precision: 10, scale: 2 }),
  deductible: decimal("deductible", { precision: 10, scale: 2 }),
  coinsurance: decimal("coinsurance", { precision: 10, scale: 2 }),
  allowance: decimal("allowance", { precision: 10, scale: 2 }),
  balance: decimal("balance", { precision: 10, scale: 2 }),
  
  // Additional info
  initials: text("initials"),
  notes: text("notes"),
  status: text("status"),
  
  // Claim information
  claimNumber: text("claim_number"),
  statusClaim: text("status_claim"),
  amount: decimal("amount", { precision: 10, scale: 2 }),
  transactionType: text("transaction_type"),
  typeDuplicated: text("type_duplicated"),
  amountDuplicated: decimal("amount_duplicated", { precision: 10, scale: 2 }),
  
  // Task completion
  taskCompleted: boolean("task_completed").default(false).notNull(),
  taskCompletedBy: varchar("task_completed_by").references(() => users.id),
  taskCompletedAt: timestamp("task_completed_at"),
  taskCompletedNotes: text("task_completed_notes"),
  
  // Insurance verification (for BLISS CARES)
  insuranceVerified: boolean("insurance_verified").default(false),
  insuranceVerifiedBy: varchar("insurance_verified_by").references(() => users.id),
  insuranceVerifiedAt: timestamp("insurance_verified_at"),
  
  // Sync tracking
  snowflakeSyncedAt: timestamp("snowflake_synced_at").notNull().defaultNow(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// Entry method enum for scan logs
export const ENTRY_METHOD = {
  SCAN: 'scan',
  MANUAL: 'manual'
} as const;

export type EntryMethod = typeof ENTRY_METHOD[keyof typeof ENTRY_METHOD];

export const scanLogs = pgTable("scan_logs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  orderId: varchar("order_id").references(() => orders.id),
  scannedNdc: text("scanned_ndc").notNull(),
  scanTimestamp: timestamp("scan_timestamp").notNull().defaultNow(),
  isValid: boolean("is_valid").notNull(),
  pharmacistId: varchar("pharmacist_id").references(() => users.id),
  entryMethod: text("entry_method").notNull().default(ENTRY_METHOD.SCAN),
  overrideReason: text("override_reason"), // Optional reason when NDC doesn't match but pharmacist proceeds
});

// Audit trail for tracking all user actions
export const auditLogs = pgTable("audit_logs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  userName: text("user_name"), // Denormalized for easier reporting
  userRole: userRoleEnum("user_role"), // Denormalized for easier reporting - database-enforced
  action: text("action").notNull(), // 'create', 'update', 'delete', 'dispense', 'set_appointment', etc
  entityType: text("entity_type").notNull(), // 'order', 'user', 'medication', etc
  entityId: text("entity_id"), // ID of the affected entity
  changes: text("changes"), // JSON string with before/after values
  ipAddress: text("ip_address"),
  timestamp: timestamp("timestamp").notNull().defaultNow(),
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

export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
});

export const insertOrderSchema = createInsertSchema(orders).omit({
  id: true,
  orderDate: true,
});

export const insertFrontDeskTaskSchema = createInsertSchema(frontDeskTasks).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  snowflakeSyncedAt: true,
});

export const insertScanLogSchema = createInsertSchema(scanLogs).omit({
  id: true,
  scanTimestamp: true,
});

export const insertAuditLogSchema = createInsertSchema(auditLogs).omit({
  id: true,
  timestamp: true,
});

// Manual NDC entry schema with validation
export const manualNdcEntrySchema = z.object({
  orderId: z.string().min(1, "Order ID is required"),
  ndc: z.string()
    .min(1, "NDC is required")
    .refine((val) => {
      // Remove hyphens and validate format
      const cleaned = val.replace(/-/g, '');
      return /^\d{10,11}$/.test(cleaned);
    }, "NDC must be 10 or 11 digits (hyphens optional)")
    .transform((val) => {
      // Normalize NDC to 11 digits with hyphens (5-4-2 format)
      const cleaned = val.replace(/-/g, '');
      if (cleaned.length === 10) {
        // Convert 10-digit to 11-digit by padding first segment
        return `0${cleaned.slice(0, 4)}-${cleaned.slice(4, 8)}-${cleaned.slice(8)}`;
      } else if (cleaned.length === 11) {
        // Format 11-digit with hyphens
        return `${cleaned.slice(0, 5)}-${cleaned.slice(5, 9)}-${cleaned.slice(9)}`;
      }
      return val; // Should not reach here due to refine validation
    }),
  overrideReason: z.string().optional(),
  pharmacistId: z.string().min(1, "Pharmacist ID is required"),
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

// Injection Schedule Status Enum
export const INJECTION_STATUS = {
  SCHEDULED: 'scheduled',
  COMPLETED: 'completed',
  MISSED: 'missed',
  RESCHEDULED: 'rescheduled',
  CANCELLED: 'cancelled'
} as const;

export type InjectionStatus = typeof INJECTION_STATUS[keyof typeof INJECTION_STATUS];

// Notification Type Enum
export const NOTIFICATION_TYPE = {
  SEVEN_DAYS_BEFORE: '7_days_before',
  SAME_DAY: 'same_day',
  NO_SHOW: 'no_show'
} as const;

export type NotificationType = typeof NOTIFICATION_TYPE[keyof typeof NOTIFICATION_TYPE];

// Notification Method Enum
export const NOTIFICATION_METHOD = {
  SMS: 'sms',
  EMAIL: 'email',
  BOTH: 'both'
} as const;

export type NotificationMethod = typeof NOTIFICATION_METHOD[keyof typeof NOTIFICATION_METHOD];

// Injection Schedules - Tracks Apretude/Cabenuva injection schedules
export const injectionSchedules = pgTable("injection_schedules", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  orderId: varchar("order_id").references(() => orders.id).notNull(),
  patientId: text("patient_id").notNull(),
  patientName: text("patient_name"), // Denormalized for easier display
  medicationName: text("medication_name").notNull(), // Apretude or Cabenuva
  injectionNumber: integer("injection_number").notNull(), // 1, 2, 3, 4...
  scheduledDate: timestamp("scheduled_date").notNull(),
  completedDate: timestamp("completed_date"), // Null until administered
  checkInTime: timestamp("check_in_time"), // When patient checks in
  status: text("status").notNull().default(INJECTION_STATUS.SCHEDULED),
  administeredBy: varchar("administered_by").references(() => users.id),
  notes: text("notes"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// Injection Notifications - Tracks all notifications sent for injections
export const injectionNotifications = pgTable("injection_notifications", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  scheduleId: varchar("schedule_id").references(() => injectionSchedules.id).notNull(),
  notificationType: text("notification_type").notNull(), // 7_days_before, same_day, no_show
  recipientType: text("recipient_type").notNull(), // 'patient', 'clinical_team'
  recipientContact: text("recipient_contact"), // Phone or email
  method: text("method").notNull().default(NOTIFICATION_METHOD.SMS), // sms, email, both
  status: text("status").notNull().default('pending'), // pending, sent, failed
  sentAt: timestamp("sent_at"),
  errorMessage: text("error_message"), // If failed
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// Schemas for injection schedules
export const insertInjectionScheduleSchema = createInsertSchema(injectionSchedules).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertInjectionNotificationSchema = createInsertSchema(injectionNotifications).omit({
  id: true,
  createdAt: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type Order = typeof orders.$inferSelect;
export type InsertOrder = z.infer<typeof insertOrderSchema>;
export type FrontDeskTask = typeof frontDeskTasks.$inferSelect;
export type InsertFrontDeskTask = z.infer<typeof insertFrontDeskTaskSchema>;
export type ScanLog = typeof scanLogs.$inferSelect;
export type InsertScanLog = z.infer<typeof insertScanLogSchema>;
export type ManualNdcEntry = z.infer<typeof manualNdcEntrySchema>;
export type AuditLog = typeof auditLogs.$inferSelect;
export type InsertAuditLog = z.infer<typeof insertAuditLogSchema>;

// Inventory types
export type Medication = typeof medications.$inferSelect;
export type InsertMedication = z.infer<typeof insertMedicationSchema>;
export type Inventory = typeof inventory.$inferSelect;
export type InsertInventory = z.infer<typeof insertInventorySchema>;
export type InventoryMovement = typeof inventoryMovements.$inferSelect;
export type InsertInventoryMovement = z.infer<typeof insertInventoryMovementSchema>;

// Injection schedule types
export type InjectionSchedule = typeof injectionSchedules.$inferSelect;
export type InsertInjectionSchedule = z.infer<typeof insertInjectionScheduleSchema>;
export type InjectionNotification = typeof injectionNotifications.$inferSelect;
export type InsertInjectionNotification = z.infer<typeof insertInjectionNotificationSchema>;

// Training System - Interactive mandatory training for users
export const TRAINING_STATUS = {
  NOT_STARTED: 'not_started',
  IN_PROGRESS: 'in_progress',
  COMPLETED: 'completed',
  EXPIRED: 'expired'
} as const;

export type TrainingStatus = typeof TRAINING_STATUS[keyof typeof TRAINING_STATUS];

// Training Modules - Define the training content for each role
export const trainingModules = pgTable("training_modules", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  role: userRoleEnum("role").notNull(), // Which role this training is for
  title: text("title").notNull(),
  description: text("description"),
  content: text("content").notNull(), // JSON string with training slides/steps
  estimatedMinutes: integer("estimated_minutes").default(15),
  isActive: boolean("is_active").default(true),
  version: integer("version").default(1), // Track version for updates
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// User Training Progress - Track each user's training completion
export const userTrainings = pgTable("user_trainings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  moduleId: varchar("module_id").references(() => trainingModules.id).notNull(),
  role: userRoleEnum("role").notNull(), // Store role at assignment time
  status: text("status").notNull().default(TRAINING_STATUS.NOT_STARTED),
  progress: integer("progress").default(0), // Percentage 0-100
  startedAt: timestamp("started_at"),
  completedAt: timestamp("completed_at"),
  expiresAt: timestamp("expires_at"), // 6 months after completion
  assignedAt: timestamp("assigned_at").notNull().defaultNow(),
  lastActivityAt: timestamp("last_activity_at"),
});

// Training schemas
export const insertTrainingModuleSchema = createInsertSchema(trainingModules).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertUserTrainingSchema = createInsertSchema(userTrainings).omit({
  id: true,
  assignedAt: true,
});

export type TrainingModule = typeof trainingModules.$inferSelect;
export type InsertTrainingModule = z.infer<typeof insertTrainingModuleSchema>;
export type UserTraining = typeof userTrainings.$inferSelect;
export type InsertUserTraining = z.infer<typeof insertUserTrainingSchema>;

// System Notifications - Real notifications for important events
export const SYSTEM_NOTIFICATION_TYPE = {
  STATUS_CHANGE: 'status_change',
  NDC_ASSIGNED: 'ndc_assigned',
  APPOINTMENT_SET: 'appointment_set',
  ORDER_DISPENSED: 'order_dispensed',
  LOW_STOCK_CRITICAL: 'low_stock_critical'
} as const;

export type SystemNotificationType = typeof SYSTEM_NOTIFICATION_TYPE[keyof typeof SYSTEM_NOTIFICATION_TYPE];

export const systemNotifications = pgTable("system_notifications", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id), // Null means all users with access
  type: text("type").notNull(), // status_change, ndc_assigned, etc
  title: text("title").notNull(),
  message: text("message").notNull(),
  orderId: varchar("order_id").references(() => orders.id), // Related order if applicable
  patientId: text("patient_id"), // For filtering
  actionUrl: text("action_url"), // Optional URL to navigate to
  isRead: boolean("is_read").default(false),
  createdBy: varchar("created_by").references(() => users.id), // Who triggered this notification
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertSystemNotificationSchema = createInsertSchema(systemNotifications).omit({
  id: true,
  createdAt: true,
});

export type SystemNotification = typeof systemNotifications.$inferSelect;
export type InsertSystemNotification = z.infer<typeof insertSystemNotificationSchema>;

// Care Manager - Patient Data from Snowflake
export const snowflakePatients = pgTable("snowflake_patients", {
  id: text("id").primaryKey(), // Reuse Snowflake patient ID for idempotency
  lastName: text("lastname"),
  firstName: text("firstname"),
  dob: timestamp("dob"),
  gender: text("gender"),
  address: text("address"),
  mobilePhone: text("mobilephone"),
  email: text("email"),
  diagnosisType: text("diagnosis_type"), // B20 / PrEP / OTHER
  insurancePrimary: text("insurance_primary"),
  insurancePrimaryIssuedate: timestamp("insurance_primary_issuedate"),
  insurancePrimaryExpirationdate: timestamp("insurance_primary_expirationdate"),
  insuranceSecondary: text("insurance_secondary"),
  insuranceSecondaryIssuedate: timestamp("insurance_secondary_issuedate"),
  insuranceSecondaryExpirationdate: timestamp("insurance_secondary_expirationdate"),
  lastVisitDate: timestamp("last_visit_date"),
  lastVisitType: text("last_visit_type"),
  lastVisitProvider: text("last_visit_provider"),
  nextVisitDate: timestamp("next_visit_date"),
  nextVisitType: text("next_visit_type"),
  nextVisitProvider: text("next_visit_provider"),
  lastAdministered: timestamp("last_administered"),
  monthsBetweenVisits: decimal("months_between_visits", { precision: 10, scale: 2 }),
  targetDateBetweenVisits: timestamp("target_date_between_visits"),
  lastMedName: text("last_med_name"),
  lastMedPrescriber: text("last_med_prescriber"),
  lastMedCreatedBy: text("last_med_created_by"),
  lastMedAdministeredExpirationDate: timestamp("last_med_administered_expiration_date"),
  lastChartalertNote: text("last_chartalert_note"),
  lastChartalertCreatedDateTime: timestamp("last_chartalert_created_datetime"),
  syncedAt: timestamp("synced_at").notNull().defaultNow(),
});

// Care Manager Action Types
export const CM_ACTION_TYPE = {
  CALL_MADE: 'call_made',
  EMAIL_SENT: 'email_sent',
  MESSAGE_LEFT: 'message_left',
  APPOINTMENT_SCHEDULED: 'appointment_scheduled',
  FOLLOW_UP_NEEDED: 'follow_up_needed',
  OTHER: 'other'
} as const;

export type CmActionType = typeof CM_ACTION_TYPE[keyof typeof CM_ACTION_TYPE];

// Care Manager Actions - Tracking Care Manager interactions with patients
export const careManagerActions = pgTable("care_manager_actions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  patientId: text("patient_id").references(() => snowflakePatients.id).notNull(),
  actionType: text("action_type").notNull(), // call_made, email_sent, etc.
  comment: text("comment").notNull(),
  createdBy: varchar("created_by").references(() => users.id).notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// Care Manager Sync State - Track last sync timestamp
export const careManagerSyncState = pgTable("care_manager_sync_state", {
  id: varchar("id").primaryKey().default('singleton'), // Single row table
  lastSyncAt: timestamp("last_sync_at"),
  lastSyncStatus: text("last_sync_status"), // success, error
  lastSyncMessage: text("last_sync_message"),
  patientsUpdated: integer("patients_updated").default(0),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const insertSnowflakePatientSchema = createInsertSchema(snowflakePatients).omit({
  syncedAt: true,
});

export const insertCareManagerActionSchema = createInsertSchema(careManagerActions).omit({
  id: true,
  createdAt: true,
  createdBy: true,
});

export const insertCareManagerSyncStateSchema = createInsertSchema(careManagerSyncState).omit({
  updatedAt: true,
});

export type SnowflakePatient = typeof snowflakePatients.$inferSelect;
export type InsertSnowflakePatient = z.infer<typeof insertSnowflakePatientSchema>;
export type CareManagerAction = typeof careManagerActions.$inferSelect;
export type InsertCareManagerAction = z.infer<typeof insertCareManagerActionSchema>;
export type CareManagerSyncState = typeof careManagerSyncState.$inferSelect;
export type InsertCareManagerSyncState = z.infer<typeof insertCareManagerSyncStateSchema>;

// Billing Module - Cash Pay Management
export const BILLING_STATUS = {
  PENDING: 'pending',
  COLLECTED: 'collected',
  PENDING_TO_BILLING_PROCESS: 'pending_to_billing_process',
} as const;

export type BillingStatus = typeof BILLING_STATUS[keyof typeof BILLING_STATUS];

export const billingStatusEnum = pgEnum('billing_status', [
  'pending',
  'collected',
  'pending_to_billing_process'
]);

// Cash Pay table - stores billing information for cash-pay patients
export const cashPay = pgTable("cash_pay", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  appointmentDate: timestamp("appointment_date").notNull(),
  patientId: text("patient_id").notNull(),
  patientFirstName: text("patient_first_name"),
  patientLastName: text("patient_last_name"),
  appointmentType: text("appointment_type"),
  provider: text("provider"),
  insurance: text("insurance"),
  
  // Payment amounts - only one should be filled
  copay: decimal("copay", { precision: 10, scale: 2 }),
  deductible: decimal("deductible", { precision: 10, scale: 2 }),
  coinsurance: decimal("coinsurance", { precision: 10, scale: 2 }),
  
  // Allowance and balance (allowance defaults to $150 monthly)
  allowance: decimal("allowance", { precision: 10, scale: 2 }).notNull().default('150.00'),
  balance: decimal("balance", { precision: 10, scale: 2 }).notNull().default('-150.00'),
  
  // Visit tracking for allowance calculation
  visitCount: integer("visit_count").notNull().default(1),
  monthYear: text("month_year").notNull(), // Format: "YYYY-MM" for grouping
  
  // Processing info
  initials: text("initials"), // Initials of who's working on it
  notes: text("notes"), // Chart alert notes from Snowflake
  status: billingStatusEnum("status").notNull().default('pending'),
  
  // Claim information
  claimNumber: text("claim_number"), // Fee Schedule Claim #
  claimStatus: text("claim_status"),
  eobReceived: timestamp("eob_received"), // EOB received date from Snowflake (claimpostdate)
  
  // Transaction details from Snowflake (TRANSFEROUT)
  amount: decimal("amount", { precision: 10, scale: 2 }),
  transactionType: text("transaction_type"), // Type
  typeDuplicated: text("type_duplicated"), // Type duplicated (reason)
  amountDuplicated: decimal("amount_duplicated", { precision: 10, scale: 2 }),
  
  // Payment details from Snowflake (PAYMENT transactions)
  paymentTotal: decimal("payment_total", { precision: 10, scale: 2 }), // Sum of all PAYMENT amounts
  paymentCount: integer("payment_count"), // Number of PAYMENT transactions
  
  // Clover payment transaction details
  cloverChargeId: text("clover_charge_id"),
  cloverPaymentStatus: text("clover_payment_status"), // 'pending', 'succeeded', 'failed'
  cloverRefundId: text("clover_refund_id"),
  cloverRefundAmount: decimal("clover_refund_amount", { precision: 10, scale: 2 }),
  cloverRefundedAt: timestamp("clover_refunded_at"),
  
  // Reconciliation flags - comparing collected amounts vs claim amount
  needsRefund: boolean("needs_refund").notNull().default(false), // Collected > claim amount (refund patient)
  needsCollection: boolean("needs_collection").notNull().default(false), // Collected < claim amount (collect from patient)
  missingClaim: boolean("missing_claim").notNull().default(false), // No claim number available
  amountDifference: decimal("amount_difference", { precision: 10, scale: 2 }), // Difference between collected and claim amount
  
  // Audit fields
  processedBy: varchar("processed_by").references(() => users.id),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
  
  // Snowflake sync tracking
  snowflakeSyncedAt: timestamp("snowflake_synced_at"),
});

// Cash Pay Claims - stores multiple claim options for each cash-pay record
export const cashPayClaims = pgTable("cash_pay_claims", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  cashPayId: varchar("cash_pay_id").references(() => cashPay.id, { onDelete: 'cascade' }).notNull(),
  claimId: text("claim_id").notNull(), // Claim number from Snowflake
  
  // EOB Balance (from TRANSFEROUT)
  eobBalance: decimal("eob_balance", { precision: 10, scale: 2 }),
  eobReceivedDate: timestamp("eob_received_date"), // EOB received date from Snowflake
  
  // Payment type amounts extracted from TRANSFEROUT transactions
  copay: decimal("copay", { precision: 10, scale: 2 }),
  deductible: decimal("deductible", { precision: 10, scale: 2 }),
  coinsurance: decimal("coinsurance", { precision: 10, scale: 2 }),
  
  // Payment details (from PAYMENT transactions)
  paymentTotal: decimal("payment_total", { precision: 10, scale: 2 }),
  paymentCount: integer("payment_count"),
  
  // Transaction details
  transactionType: text("transaction_type"),
  transactionReason: text("transaction_reason"),
  amountDuplicated: decimal("amount_duplicated", { precision: 10, scale: 2 }),
  typeDuplicated: text("type_duplicated"),
  
  // Selection tracking
  isSelected: boolean("is_selected").notNull().default(false),
  
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// Cash Pay History - audit trail for all actions
export const cashPayHistory = pgTable("cash_pay_history", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  cashPayId: varchar("cash_pay_id").references(() => cashPay.id).notNull(),
  action: text("action").notNull(), // 'created', 'payment_added', 'allowance_updated', 'status_changed', 'note_added'
  
  // Snapshot of changed fields
  fieldName: text("field_name"), // Which field was changed
  oldValue: text("old_value"),
  newValue: text("new_value"),
  
  // Who made the change
  initials: text("initials"),
  processedBy: varchar("processed_by").references(() => users.id),
  userName: text("user_name"),
  
  // Note if any
  note: text("note"),
  
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertCashPaySchema = createInsertSchema(cashPay).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  snowflakeSyncedAt: true,
});

export const insertCashPayHistorySchema = createInsertSchema(cashPayHistory).omit({
  id: true,
  createdAt: true,
});

export const insertCashPayClaimSchema = createInsertSchema(cashPayClaims).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type CashPay = typeof cashPay.$inferSelect;
export type InsertCashPay = z.infer<typeof insertCashPaySchema>;
export type CashPayHistory = typeof cashPayHistory.$inferSelect;
export type InsertCashPayHistory = z.infer<typeof insertCashPayHistorySchema>;
export type CashPayClaim = typeof cashPayClaims.$inferSelect;
export type InsertCashPayClaim = z.infer<typeof insertCashPayClaimSchema>;

// AI Monitoring and Translation Management

// AI Error Monitoring - Tracks errors detected by AI analysis
export const aiErrorLogs = pgTable("ai_error_logs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  errorType: text("error_type").notNull(), // 'runtime', 'lsp', 'database', 'api', etc.
  severity: text("severity").notNull(), // 'low', 'medium', 'high', 'critical'
  message: text("message").notNull(),
  stackTrace: text("stack_trace"),
  context: text("context"), // JSON string with additional context
  aiAnalysis: text("ai_analysis"), // OpenAI's analysis of the error
  aiSuggestion: text("ai_suggestion"), // OpenAI's suggestion for fixing
  isResolved: boolean("is_resolved").default(false),
  resolvedBy: varchar("resolved_by").references(() => users.id),
  resolvedAt: timestamp("resolved_at"),
  occurrenceCount: integer("occurrence_count").default(1),
  firstOccurrence: timestamp("first_occurrence").notNull().defaultNow(),
  lastOccurrence: timestamp("last_occurrence").notNull().defaultNow(),
});

// AI Translation Management - Stores translations for multiple languages
export const SUPPORTED_LANGUAGES = {
  EN: 'en',
  ES: 'es',
  FR: 'fr',
  PT: 'pt',
  ZH: 'zh',
  AR: 'ar',
} as const;

export type SupportedLanguage = typeof SUPPORTED_LANGUAGES[keyof typeof SUPPORTED_LANGUAGES];

export const languageEnum = pgEnum('language', ['en', 'es', 'fr', 'pt', 'zh', 'ar']);

export const translations = pgTable("translations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  key: text("key").notNull(), // Translation key (e.g., 'dashboard.title')
  language: languageEnum("language").notNull(),
  value: text("value").notNull(),
  category: text("category"), // 'ui', 'billing', 'medical', 'notifications', etc.
  context: text("context"), // Additional context for translators
  aiReviewed: boolean("ai_reviewed").default(false),
  aiSuggestion: text("ai_suggestion"), // AI's suggested improvement
  aiQualityScore: decimal("ai_quality_score", { precision: 3, scale: 2 }), // 0.00 to 10.00
  reviewedBy: varchar("reviewed_by").references(() => users.id),
  reviewedAt: timestamp("reviewed_at"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// AI Translation Suggestions - Stores AI-generated translation improvements
export const translationSuggestions = pgTable("translation_suggestions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  translationId: varchar("translation_id").references(() => translations.id, { onDelete: 'cascade' }).notNull(),
  suggestedValue: text("suggested_value").notNull(),
  reason: text("reason"), // Why AI suggests this change
  confidence: decimal("confidence", { precision: 3, scale: 2 }), // 0.00 to 1.00
  status: text("status").notNull().default('pending'), // 'pending', 'accepted', 'rejected'
  reviewedBy: varchar("reviewed_by").references(() => users.id),
  reviewedAt: timestamp("reviewed_at"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// AI Monitoring State - Tracks last AI monitoring run
export const aiMonitoringState = pgTable("ai_monitoring_state", {
  id: varchar("id").primaryKey().default('singleton'), // Single row table
  lastErrorCheckAt: timestamp("last_error_check_at"),
  lastTranslationCheckAt: timestamp("last_translation_check_at"),
  errorCheckStatus: text("error_check_status"), // 'success', 'error'
  translationCheckStatus: text("translation_check_status"),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const insertAiErrorLogSchema = createInsertSchema(aiErrorLogs).omit({
  id: true,
  firstOccurrence: true,
  lastOccurrence: true,
});

export const insertTranslationSchema = createInsertSchema(translations).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertTranslationSuggestionSchema = createInsertSchema(translationSuggestions).omit({
  id: true,
  createdAt: true,
});

export const insertAiMonitoringStateSchema = createInsertSchema(aiMonitoringState).omit({
  updatedAt: true,
});

export type AiErrorLog = typeof aiErrorLogs.$inferSelect;
export type InsertAiErrorLog = z.infer<typeof insertAiErrorLogSchema>;
export type Translation = typeof translations.$inferSelect;
export type InsertTranslation = z.infer<typeof insertTranslationSchema>;
export type TranslationSuggestion = typeof translationSuggestions.$inferSelect;
export type InsertTranslationSuggestion = z.infer<typeof insertTranslationSuggestionSchema>;
export type AiMonitoringState = typeof aiMonitoringState.$inferSelect;
export type InsertAiMonitoringState = z.infer<typeof insertAiMonitoringStateSchema>;

// Module and user module schemas
export const insertModuleSchema = createInsertSchema(modules).omit({
  id: true,
  createdAt: true,
});

export const insertUserModuleSchema = createInsertSchema(userModules).omit({
  id: true,
  assignedAt: true,
});

export type Module = typeof modules.$inferSelect;
export type InsertModule = z.infer<typeof insertModuleSchema>;
export type UserModule = typeof userModules.$inferSelect;
export type InsertUserModule = z.infer<typeof insertUserModuleSchema>;

// Medication Administration History (from Snowflake) - for dispense warnings
export const medicationAdministrationSchema = z.object({
  patientId: z.string(),
  createdBy: z.string().nullable(),
  prescriber: z.string().nullable(),
  medicationName: z.string(),
  administeredExpirationDate: z.string().nullable(),
  createdDatetime: z.string(),
});

export type MedicationAdministration = z.infer<typeof medicationAdministrationSchema>;
