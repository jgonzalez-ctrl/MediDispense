import { 
  users, 
  orders, 
  frontDeskTasks,
  scanLogs,
  auditLogs,
  medications,
  inventory,
  inventoryMovements,
  injectionSchedules,
  injectionNotifications,
  trainingModules,
  userTrainings,
  systemNotifications,
  snowflakePatients,
  careManagerActions,
  careManagerSyncState,
  cashPay,
  cashPayClaims,
  cashPayHistory,
  translations,
  modules,
  userModules,
  ENTRY_METHOD,
  INJECTION_STATUS,
  NOTIFICATION_TYPE,
  TRAINING_STATUS,
  SYSTEM_NOTIFICATION_TYPE,
  CM_ACTION_TYPE,
  BILLING_STATUS,
  type User, 
  type InsertUser,
  type Order,
  type InsertOrder,
  type FrontDeskTask,
  type InsertFrontDeskTask,
  type ScanLog,
  type InsertScanLog,
  type AuditLog,
  type InsertAuditLog,
  type Medication,
  type InsertMedication,
  type Inventory,
  type InsertInventory,
  type InventoryMovement,
  type InsertInventoryMovement,
  type ManualNdcEntry,
  type InjectionSchedule,
  type InsertInjectionSchedule,
  type InjectionNotification,
  type InsertInjectionNotification,
  type TrainingModule,
  type UserTraining,
  type SystemNotification,
  type InsertSystemNotification,
  type SnowflakePatient,
  type InsertSnowflakePatient,
  type CareManagerAction,
  type InsertCareManagerAction,
  type CareManagerSyncState,
  type InsertCareManagerSyncState,
  type CashPay,
  type InsertCashPay,
  type CashPayClaim,
  type InsertCashPayClaim,
  type CashPayHistory,
  type InsertCashPayHistory,
  type Module,
  type UserModule
} from "@shared/schema";
import { db } from "./db";
import { eq, like, ilike, and, desc, asc, or, sql, gte, lte, lt, count, sum, max, countDistinct, isNull, isNotNull, ne, inArray, not } from "drizzle-orm";
import bcrypt from "bcryptjs";
import { snowflakeClient } from "./snowflake-client";

export interface IStorage {
  // User methods
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getAllUsers(): Promise<User[]>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, updates: Partial<InsertUser>): Promise<User | undefined>;
  updateUserPassword(id: string, newPassword: string): Promise<User | undefined>;
  validateCredentials(username: string, password: string): Promise<User | null>;
  
  // Order methods - Local + External hybrid
  getOrders(): Promise<Order[]>;
  getOrdersForWeek(): Promise<Order[]>;
  getOrdersForNextWeek(): Promise<Order[]>;
  getOrdersForThisMonth(): Promise<Order[]>;
  getOrdersForNextMonth(): Promise<Order[]>;
  getLocalOrders(): Promise<Order[]>;
  getExternalOrders(): Promise<Order[]>;
  getOrder(id: string): Promise<Order | undefined>;
  getOrdersByStatus(status: string): Promise<Order[]>;
  searchOrders(query: string): Promise<Order[]>;
  createOrder(order: InsertOrder): Promise<Order>;
  updateOrderStatus(id: string, status: string, userId?: string): Promise<Order | undefined>;
  updateOrderAppointment(id: string, appointmentDate: string | null, userId?: string): Promise<Order | undefined>;
  updateOrderComments(id: string, comments: string, author: string, userId?: string): Promise<Order | undefined>;
  updateOrderInsurance(id: string, insurancePrimary: string | null, insuranceSecondary: string | null): Promise<Order | undefined>;
  updateOrderPatientPhoto(id: string, photoData: string): Promise<Order | undefined>;
  markIdCardIssued(id: string): Promise<Order | undefined>;
  updateOrder(id: string, updates: Partial<Order>, userId?: string): Promise<Order | undefined>;
  deleteOrder(id: string): Promise<boolean>;
  getOrderById(id: string): Promise<Order | undefined>;
  deleteScanLogsByOrderId(orderId: string): Promise<void>;
  deleteNotificationsByOrderId(orderId: string): Promise<void>;
  bulkUpdatePendingToInProcess(userId?: string): Promise<number>;
  getOrdersNeedingReschedule(): Promise<Order[]>;
  
  // External sync methods
  syncExternalOrders(): Promise<{ newOrdersCreated: number; totalExternal: number; medicationsCreated: number; inventoryItemsCreated: number }>;
  syncB20Diagnosis(): Promise<{ patientsMatched: number; ordersUpdated: number; patientsNotFound: number }>;
  
  // Scan log methods
  createScanLog(scanLog: InsertScanLog): Promise<ScanLog>;
  getScanLogsByOrder(orderId: string): Promise<ScanLog[]>;
  
  // Manual NDC entry method
  createManualNdcEntry(entry: ManualNdcEntry, userId?: string): Promise<{ 
    success: boolean; 
    scanLog?: ScanLog; 
    order?: Order; 
    error?: string; 
    stockVerified?: boolean; 
  }>;
  
  // Medication methods
  getMedications(): Promise<Medication[]>;
  getMedication(id: string): Promise<Medication | undefined>;
  getMedicationByNdc(ndc: string): Promise<Medication | undefined>;
  createMedication(medication: InsertMedication): Promise<Medication>;
  updateMedication(id: string, medication: Partial<InsertMedication>): Promise<Medication | undefined>;
  deleteMedication(id: string): Promise<{ success: boolean; message: string; deactivated?: boolean }>;
  
  // Inventory methods
  getInventory(): Promise<Inventory[]>;
  getInventoryByMedication(medicationId: string): Promise<Inventory[]>;
  getInventoryByLocation(location: string): Promise<Inventory[]>;
  createInventory(inventory: InsertInventory): Promise<Inventory>;
  updateInventoryStock(id: string, newStock: number, userId?: string, reason?: string): Promise<Inventory | undefined>;
  
  // Inventory movement methods
  getInventoryMovements(inventoryId?: string): Promise<InventoryMovement[]>;
  createInventoryMovement(movement: InsertInventoryMovement): Promise<InventoryMovement>;
  processInventoryMovement(
    inventoryId: string,
    quantity: number,
    movementType: string,
    userId?: string,
    reason?: string
  ): Promise<{ movement: InventoryMovement; inventory: Inventory }>;
  
  // Statistics methods
  getNdcStatistics(): Promise<{
    totalMedications: number;
    medicationsWithNdc: number;
    medicationsWithoutNdc: number;
    percentageAssigned: number;
  }>;
  
  // Refill methods
  refillInventory(inventoryId: string, quantity: number, userId?: string, reason?: string): Promise<{ movement: InventoryMovement; inventory: Inventory }>;
  
  // Dispensed medications tracking
  getDispensedMedicationsReport(startDate?: Date, endDate?: Date): Promise<Array<{
    medicationId: string;
    medicationName: string;
    ndc: string;
    totalDispensed: number;
    patientsServed: number;
    lastDispensed: Date;
    averagePerPatient: number;
  }>>;
  
  getPatientMedicationHistory(patientId: string): Promise<Array<{
    orderId: string;
    medicationName: string;
    ndc: string;
    quantity: number;
    dispensedDate: Date;
    location: string;
    lotNumber?: string;
  }>>;
  
  getDispensedMedicationsByDateRange(startDate: Date, endDate: Date): Promise<Array<{
    date: string;
    medicationName: string;
    patientsServed: number;
    totalUnitsDispensed: number;
    uniqueMedications: number;
  }>>;

  // Patient medication history validation
  getPatientMedicationHistoryFromSnowflake(patientId: string): Promise<Array<{
    patientId: string;
    createdBy: string;
    prescriber: string;
    medicationName: string;
    administeredExpirationDate: Date | null;
    createdDateTime: Date;
  }> | null>;
  
  // Audit log methods
  createAuditLog(auditLog: InsertAuditLog): Promise<AuditLog>;
  getAuditLogs(limit?: number, offset?: number): Promise<AuditLog[]>;
  getAuditLogsByUser(userId: string, limit?: number): Promise<AuditLog[]>;
  getAuditLogsByEntity(entityType: string, entityId: string): Promise<AuditLog[]>;
  
  // Admin cleanup methods
  cleanupDuplicateOrders(userId?: string): Promise<{
    duplicatesFound: number;
    duplicatesRemoved: number;
    ordersKept: number;
    details: Array<{
      patientId: string;
      vaccineName: string;
      orderDate: string;
      duplicateCount: number;
      removedIds: string[];
      keptId: string;
    }>;
  }>;
  
  cleanupOrdersWithoutNames(): Promise<{
    ordersRemoved: number;
    removedIds: string[];
    skippedExternalOrders: number;
  }>;
  
  // Injection schedule methods
  createInjectionSchedule(schedule: InsertInjectionSchedule): Promise<InjectionSchedule>;
  getInjectionSchedulesByOrder(orderId: string): Promise<InjectionSchedule[]>;
  getInjectionSchedulesByPatient(patientId: string): Promise<InjectionSchedule[]>;
  getUpcomingInjections(daysAhead?: number): Promise<InjectionSchedule[]>;
  updateInjectionScheduleStatus(id: string, status: string, administeredBy?: string): Promise<InjectionSchedule | undefined>;
  updateInjectionSchedule(id: string, updates: Partial<InsertInjectionSchedule>): Promise<InjectionSchedule | undefined>;
  checkInPatient(scheduleId: string): Promise<InjectionSchedule | undefined>;
  completeInjection(scheduleId: string, userId: string, notes?: string): Promise<InjectionSchedule | undefined>;
  getMissedInjections(): Promise<InjectionSchedule[]>;
  
  // Injection notification methods
  createInjectionNotification(notification: InsertInjectionNotification): Promise<InjectionNotification>;
  getNotificationsBySchedule(scheduleId: string): Promise<InjectionNotification[]>;
  getPendingNotifications(): Promise<InjectionNotification[]>;
  getNotificationsInDateRange(startDate: Date, endDate: Date): Promise<InjectionNotification[]>;
  markNotificationSent(id: string, errorMessage?: string): Promise<InjectionNotification | undefined>;
  
  // Training methods
  getUserPendingTraining(userId: string): Promise<any | undefined>;
  assignTrainingToUser(userId: string, role: string): Promise<void>;
  updateTrainingProgress(userId: string, moduleId: string, progress: number): Promise<void>;
  completeTraining(userId: string, moduleId: string): Promise<void>;
  
  // Care Manager - Snowflake Patient methods
  syncSnowflakePatients(): Promise<{ patientsUpdated: number; skippedCount: number; lastSyncStatus: string; lastSyncMessage: string }>;
  getSnowflakePatients(filter?: { blisscareOnly?: boolean; insurancePrimary?: string; diagnosisType?: string }): Promise<SnowflakePatient[]>;
  getSnowflakePatient(id: string): Promise<SnowflakePatient | null>;
  getSnowflakePatientsWithOrders(): Promise<Array<SnowflakePatient & { orders: Order[], lastAdministered?: string | null, lastActionDate?: string | null, lastActionBy?: string | null, lastActionType?: string | null, isUrgent?: boolean, lastChartalertNote?: string | null, lastChartalertCreatedDateTime?: Date | null }>>;
  
  // Care Manager Action methods
  createCareManagerAction(action: InsertCareManagerAction): Promise<CareManagerAction>;
  getCareManagerActions(patientId: string): Promise<CareManagerAction[]>;
  getAllCareManagerActions(): Promise<CareManagerAction[]>;
  
  // Care Manager Sync State methods
  getSyncState(): Promise<CareManagerSyncState | null>;
  updateSyncState(updates: InsertCareManagerSyncState): Promise<CareManagerSyncState>;
  
  // Cash Pay Billing methods
  syncBillingCashPayData(): Promise<{ recordsProcessed: number; newRecordsCreated: number; existingRecordsUpdated: number; recordsDeleted: number }>;
  getCashPayRecords(monthYear?: string): Promise<CashPay[]>;
  getCashPayRecord(id: string): Promise<CashPay | undefined>;
  getCashPayByPatient(patientId: string): Promise<CashPay[]>;
  createCashPayRecord(data: InsertCashPay): Promise<CashPay>;
  updateCashPayRecord(id: string, updates: Partial<InsertCashPay>, userId?: string): Promise<CashPay | undefined>;
  deleteCashPayRecord(id: string, userId?: string): Promise<{ success: boolean; deletedRecord?: CashPay }>;
  deleteRecordsWithoutInitialsByMonth(month: number, year: number, userId?: string): Promise<{ deletedCount: number; deletedRecords: Array<{ id: string; patientId: string; patientName: string | null; claimNumber: string | null }> }>;
  createCashPayHistoryEntry(history: InsertCashPayHistory): Promise<CashPayHistory>;
  getCashPayHistory(cashPayId: string): Promise<CashPayHistory[]>;
  updateMonthlyAllowances(monthYear: string): Promise<{ recordsUpdated: number }>;
  
  // Cash Pay Claims methods
  createCashPayClaim(claim: InsertCashPayClaim): Promise<CashPayClaim>;
  getCashPayClaimsByRecordId(recordId: string): Promise<CashPayClaim[]>;
  updateCashPayClaim(id: string, updates: Partial<InsertCashPayClaim>): Promise<CashPayClaim | undefined>;
  setSelectedClaim(recordId: string, claimId: string): Promise<void>;
  
  // AI Translation methods
  getTranslationsByLanguage(language: string): Promise<Array<{ id: string; key: string; value: string; language: string }>>;
  getAllTranslations(): Promise<Array<{ id: string; key: string; value: string; language: string }>>;
  updateTranslation(id: string, value: string): Promise<{ success: boolean; updated: boolean }>;
  
  // Front Desk Insurance Verification
  updateInsuranceVerification(orderId: string, verified: boolean, userId: string, taskData?: any): Promise<Order | undefined>;
  markTaskCompleted(orderId: string, userId: string, notes?: string, provider?: string, taskData?: any): Promise<Order | undefined>;
  getCompletedTasks(): Promise<Array<{
    id: string;
    patientId: string;
    firstName: string | null;
    lastName: string | null;
    appointmentDate: Date | null;
    provider: string | null;
    taskCompletedAt: Date | null;
    taskCompletedBy: string | null;
    taskCompletedByUser: string | null;
    taskCompletedNotes: string | null;
  }>>;
  
  // Front Desk Tasks - Local storage and sync
  syncFrontDeskTasks(): Promise<{ success: boolean; upserted: number; unchanged: number; error?: string }>;
  getFrontDeskTasks(): Promise<Array<FrontDeskTask & { completedByFullName?: string }>>;
  getFrontDeskTask(id: string): Promise<FrontDeskTask | undefined>;
  completeFrontDeskTask(id: string, userId: string, notes?: string): Promise<FrontDeskTask | undefined>;
  updateFrontDeskTaskInsuranceVerification(id: string, verified: boolean, userId: string): Promise<FrontDeskTask | undefined>;
  updateFrontDeskTaskPayment(id: string, updates: { copay?: number; deductible?: number; coinsurance?: number }): Promise<FrontDeskTask | undefined>;
  getCompletedFrontDeskTasks(): Promise<Array<FrontDeskTask & { completedByFullName: string }>>;
  
  // Module Management
  getAllModules(): Promise<Module[]>;
  getUserModules(userId: string): Promise<Module[]>;
  assignModulesToUser(userId: string, moduleIds: string[], assignedBy: string): Promise<void>;
  removeModuleFromUser(userId: string, moduleId: string): Promise<void>;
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
    // Hash password before storing
    const hashedPassword = await bcrypt.hash(insertUser.password, 10);
    const [user] = await db
      .insert(users)
      .values({
        ...insertUser,
        password: hashedPassword,
      })
      .returning();
    return user;
  }

  async validateCredentials(username: string, password: string): Promise<User | null> {
    const user = await this.getUserByUsername(username);
    if (!user || !user.isActive) {
      return null;
    }
    
    const isValid = await bcrypt.compare(password, user.password);
    if (!isValid) {
      return null;
    }
    
    return user;
  }

  async getAllUsers(): Promise<User[]> {
    return await db.select().from(users).orderBy(users.username);
  }

  async updateUser(id: string, updates: Partial<InsertUser>): Promise<User | undefined> {
    // Don't hash password here - use updateUserPassword for password changes
    const updateData = { ...updates };
    if (updateData.password) {
      delete updateData.password; // Remove password from general updates
    }
    
    const [user] = await db
      .update(users)
      .set(updateData)
      .where(eq(users.id, id))
      .returning();
    return user || undefined;
  }

  async updateUserPassword(id: string, newPassword: string): Promise<User | undefined> {
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    const [user] = await db
      .update(users)
      .set({ password: hashedPassword })
      .where(eq(users.id, id))
      .returning();
    return user || undefined;
  }

  // Order methods - Hybrid (Local + External)
  async getOrders(): Promise<Order[]> {
    // Get local orders from PostgreSQL
    const localOrders = await this.getLocalOrders();
    
    // Get cached external orders (non-blocking)
    const externalOrders = await this.getExternalOrders();
    
    // Create a Set of local order IDs for efficient lookup
    const localOrderIds = new Set(localOrders.map(order => order.id));
    
    // Filter out external orders that exist locally (avoid duplicates)
    const filteredExternalOrders = externalOrders.filter(order => !localOrderIds.has(order.id));
    
    // Combine and sort by order date (local orders take priority)
    const allOrders = [...localOrders, ...filteredExternalOrders];
    const sorted = allOrders.sort((a, b) => 
      new Date(b.orderDate).getTime() - new Date(a.orderDate).getTime()
    );
    
    // Enrich with Care Manager comments
    return await this.enrichOrdersWithCareManagerComments(sorted);
  }
  
  // Get orders for the current week (Monday to Sunday)
  async getOrdersForWeek(): Promise<Order[]> {
    // Calculate week boundaries (Monday to Sunday)
    const today = new Date();
    const dayOfWeek = today.getDay(); // 0 = Sunday, 1 = Monday, ...
    const daysToMonday = dayOfWeek === 0 ? 6 : dayOfWeek - 1; // Sunday = 6 days back to Monday
    
    const weekStart = new Date(today);
    weekStart.setDate(today.getDate() - daysToMonday);
    weekStart.setHours(0, 0, 0, 0);
    
    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekStart.getDate() + 7);
    weekEnd.setHours(0, 0, 0, 0);
    
    // Get all orders first
    const allOrders = await this.getOrders();
    
    // Filter orders with appointmentDate within this week
    // If no appointmentDate, use orderDate as fallback (for unscheduled orders)
    const weekOrders = allOrders.filter(order => {
      // Primary filter: appointmentDate within this week
      if (order.appointmentDate) {
        const apptDate = new Date(order.appointmentDate);
        apptDate.setHours(0, 0, 0, 0);
        return apptDate >= weekStart && apptDate < weekEnd;
      }
      // Fallback: orderDate within this week (for orders without appointment)
      if (order.orderDate) {
        const orderDateObj = new Date(order.orderDate);
        orderDateObj.setHours(0, 0, 0, 0);
        return orderDateObj >= weekStart && orderDateObj < weekEnd;
      }
      return false;
    });
    
    // Sort by appointment date ascending (today first, then future)
    // Orders with appointmentDate first, then by orderDate
    return weekOrders.sort((a, b) => {
      const dateA = a.appointmentDate 
        ? new Date(a.appointmentDate).getTime() 
        : (a.orderDate ? new Date(a.orderDate).getTime() : 0);
      const dateB = b.appointmentDate 
        ? new Date(b.appointmentDate).getTime() 
        : (b.orderDate ? new Date(b.orderDate).getTime() : 0);
      return dateA - dateB;
    });
  }
  
  // Get orders for next week
  async getOrdersForNextWeek(): Promise<Order[]> {
    const today = new Date();
    const dayOfWeek = today.getDay();
    const daysToMonday = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
    
    // Next week starts next Monday
    const nextWeekStart = new Date(today);
    nextWeekStart.setDate(today.getDate() - daysToMonday + 7);
    nextWeekStart.setHours(0, 0, 0, 0);
    
    const nextWeekEnd = new Date(nextWeekStart);
    nextWeekEnd.setDate(nextWeekStart.getDate() + 7);
    nextWeekEnd.setHours(0, 0, 0, 0);
    
    const allOrders = await this.getOrders();
    
    const nextWeekOrders = allOrders.filter(order => {
      if (order.appointmentDate) {
        const apptDate = new Date(order.appointmentDate);
        apptDate.setHours(0, 0, 0, 0);
        return apptDate >= nextWeekStart && apptDate < nextWeekEnd;
      }
      return false;
    });
    
    return nextWeekOrders.sort((a, b) => {
      const dateA = a.appointmentDate ? new Date(a.appointmentDate).getTime() : 0;
      const dateB = b.appointmentDate ? new Date(b.appointmentDate).getTime() : 0;
      return dateA - dateB;
    });
  }

  // Get orders for this month
  async getOrdersForThisMonth(): Promise<Order[]> {
    const today = new Date();
    const thisMonthStart = new Date(today.getFullYear(), today.getMonth(), 1);
    thisMonthStart.setHours(0, 0, 0, 0);
    
    const thisMonthEnd = new Date(today.getFullYear(), today.getMonth() + 1, 1);
    thisMonthEnd.setHours(0, 0, 0, 0);
    
    const allOrders = await this.getOrders();
    
    const thisMonthOrders = allOrders.filter(order => {
      if (order.appointmentDate) {
        const apptDate = new Date(order.appointmentDate);
        apptDate.setHours(0, 0, 0, 0);
        return apptDate >= thisMonthStart && apptDate < thisMonthEnd;
      }
      return false;
    });
    
    return thisMonthOrders.sort((a, b) => {
      const dateA = a.appointmentDate ? new Date(a.appointmentDate).getTime() : 0;
      const dateB = b.appointmentDate ? new Date(b.appointmentDate).getTime() : 0;
      return dateA - dateB;
    });
  }

  // Get orders for the next month
  async getOrdersForNextMonth(): Promise<Order[]> {
    // Calculate next month boundaries
    const today = new Date();
    const nextMonthStart = new Date(today.getFullYear(), today.getMonth() + 1, 1);
    nextMonthStart.setHours(0, 0, 0, 0);
    
    const nextMonthEnd = new Date(today.getFullYear(), today.getMonth() + 2, 1);
    nextMonthEnd.setHours(0, 0, 0, 0);
    
    // Get all orders first
    const allOrders = await this.getOrders();
    
    // Filter orders with appointmentDate within next month
    const nextMonthOrders = allOrders.filter(order => {
      if (order.appointmentDate) {
        const apptDate = new Date(order.appointmentDate);
        apptDate.setHours(0, 0, 0, 0);
        return apptDate >= nextMonthStart && apptDate < nextMonthEnd;
      }
      return false;
    });
    
    // Sort by appointment date ascending
    return nextMonthOrders.sort((a, b) => {
      const dateA = a.appointmentDate ? new Date(a.appointmentDate).getTime() : 0;
      const dateB = b.appointmentDate ? new Date(b.appointmentDate).getTime() : 0;
      return dateA - dateB;
    });
  }
  
  // Enrich orders with latest Care Manager comments
  private async enrichOrdersWithCareManagerComments(ordersToEnrich: Order[]): Promise<Order[]> {
    if (ordersToEnrich.length === 0) return ordersToEnrich;
    
    // Get unique patient IDs
    const patientIds = [...new Set(ordersToEnrich.map(o => o.patientId))];
    
    if (patientIds.length === 0) return ordersToEnrich;
    
    // Get latest Care Manager comment for each patient
    const latestCommentsSubquery = db
      .select({
        patientId: careManagerActions.patientId,
        comment: careManagerActions.comment,
        actionType: careManagerActions.actionType,
        createdAt: careManagerActions.createdAt,
        createdBy: careManagerActions.createdBy,
        rowNum: sql<number>`ROW_NUMBER() OVER (PARTITION BY ${careManagerActions.patientId} ORDER BY ${careManagerActions.createdAt} DESC)`.as('row_num')
      })
      .from(careManagerActions)
      .where(inArray(careManagerActions.patientId, patientIds))
      .as('latest_comments');
    
    const latestComments = await db
      .select({
        patientId: latestCommentsSubquery.patientId,
        comment: latestCommentsSubquery.comment,
        actionType: latestCommentsSubquery.actionType,
        createdAt: latestCommentsSubquery.createdAt,
        userName: users.username
      })
      .from(latestCommentsSubquery)
      .leftJoin(users, eq(latestCommentsSubquery.createdBy, users.id))
      .where(eq(latestCommentsSubquery.rowNum, 1));
    
    // Create a map of patient ID to latest comment
    const commentsMap = new Map(
      latestComments.map(c => [
        c.patientId,
        {
          comment: c.comment,
          actionType: c.actionType,
          createdAt: c.createdAt,
          userName: c.userName
        }
      ])
    );
    
    // Enrich orders with comments (add as metadata, not modifying the Order schema)
    return ordersToEnrich.map(order => {
      const careManagerComment = commentsMap.get(order.patientId);
      // Derive patientName from lastName + firstName
      const patientName = [order.lastName, order.firstName].filter(Boolean).join(', ') || null;
      // Mark as urgent if Care Manager scheduled an appointment
      const isUrgent = careManagerComment?.actionType === 'appointment_scheduled';
      
      return {
        ...order,
        patientName,
        refillsRemaining: order.refills, // Alias for frontend compatibility
        careManagerComment: careManagerComment?.comment || null,
        careManagerCommentType: careManagerComment?.actionType || null,
        careManagerCommentDate: careManagerComment?.createdAt ? careManagerComment.createdAt.toISOString() : null,
        careManagerCommentBy: careManagerComment?.userName || null,
        isUrgent
      };
    });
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
      // First check local database (priority for orders that have been processed locally)
      const [localOrder] = await db.select().from(orders).where(eq(orders.id, id));
      if (localOrder) {
        console.log("Found order in LOCAL database:", localOrder.id, "status:", localOrder.status);
        return localOrder;
      }
      
      // If not found locally, check cached external orders
      const externalOrder = this.externalOrdersCache.find(order => order.id === id);
      if (externalOrder) {
        console.log("Found order in EXTERNAL cache:", externalOrder.id, "status:", externalOrder.status);
      }
      return externalOrder;
    }
    
    // Get local order for non-external IDs
    const [order] = await db.select().from(orders).where(eq(orders.id, id));
    return order || undefined;
  }

  async getOrdersByStatus(status: string): Promise<Order[]> {
    // Get local orders by status
    const localOrders = await db.select().from(orders).where(eq(orders.status, status));
    
    // Get cached external orders by status
    const externalFiltered = this.externalOrdersCache.filter(order => order.status === status);
    
    // Create a Set of local order IDs for efficient lookup
    const localOrderIds = new Set(localOrders.map(order => order.id));
    
    // Filter out external orders that exist locally (avoid duplicates)
    const filteredExternalOrders = externalFiltered.filter(order => !localOrderIds.has(order.id));
    
    // Combine and sort (local orders take priority)
    const allOrders = [...localOrders, ...filteredExternalOrders];
    return allOrders.sort((a, b) => 
      new Date(b.orderDate).getTime() - new Date(a.orderDate).getTime()
    );
  }

  async getOrdersNeedingReschedule(): Promise<Order[]> {
    // Get orders that have:
    // 1. appointmentDate set (patient has a scheduled appointment)
    // 2. status is NOT 'dispensed' (they haven't been dispensed yet)
    // These are patients with appointments who still need to be dispensed
    
    // Statuses that mean the order is NOT yet dispensed
    const undispensedStatuses = ['pending', 'in_process', 'prepared', 'ready', 'needs_payment'];
    
    const localOrders = await db.select().from(orders).where(
      and(
        isNotNull(orders.appointmentDate),
        inArray(orders.status, undispensedStatuses) // Not yet dispensed
      )
    );
    
    // Filter cached external orders similarly
    const externalFiltered = this.externalOrdersCache.filter(order => {
      if (!order.appointmentDate) return false;
      return undispensedStatuses.includes(order.status);
    });
    
    // Create a Set of local order IDs for efficient lookup
    const localOrderIds = new Set(localOrders.map(order => order.id));
    
    // Filter out external orders that exist locally (avoid duplicates)
    const filteredExternalOrders = externalFiltered.filter(order => !localOrderIds.has(order.id));
    
    // Combine and sort by appointment date (earliest first)
    const allOrders = [...localOrders, ...filteredExternalOrders];
    return allOrders.sort((a, b) => {
      const dateA = a.appointmentDate ? new Date(a.appointmentDate).getTime() : 0;
      const dateB = b.appointmentDate ? new Date(b.appointmentDate).getTime() : 0;
      return dateA - dateB; // Earliest appointments first
    });
  }

  async searchOrders(query: string): Promise<Order[]> {
    const searchTerm = `%${query}%`;
    
    // Search local orders
    const localResults = await db.select().from(orders).where(
      or(
        like(orders.patientId, searchTerm),
        like(orders.ndc, searchTerm),
        like(orders.vaccineName, searchTerm)
      )
    );
    
    // Search cached external orders
    const externalResults = this.externalOrdersCache.filter(order => 
      order.patientId?.toLowerCase().includes(query.toLowerCase()) ||
      order.ndc?.toLowerCase().includes(query.toLowerCase()) ||
      order.vaccineName?.toLowerCase().includes(query.toLowerCase())
    );
    
    // Create a Set of local order IDs for efficient lookup
    const localOrderIds = new Set(localResults.map(order => order.id));
    
    // Filter out external orders that exist locally (avoid duplicates)
    const filteredExternalResults = externalResults.filter(order => !localOrderIds.has(order.id));
    
    // Combine and sort (local orders take priority)
    const allResults = [...localResults, ...filteredExternalResults];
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

  async updateOrderStatus(id: string, status: string, userId?: string): Promise<Order | undefined> {
    // First check if order exists in local database (regardless of ID format)
    const [localOrder] = await db.select().from(orders).where(eq(orders.id, id));
    
    if (localOrder) {
      const previousStatus = localOrder.status;
      
      // Update local order in database
      const updateData: any = { status };
      
      // If status is dispensed, set dispensedBy
      if (status === 'dispensed' && userId) {
        updateData.dispensedBy = userId;
        updateData.dispenseDate = new Date();
      }
      
      const [updatedOrder] = await db
        .update(orders)
        .set(updateData)
        .where(eq(orders.id, id))
        .returning();
      
      // Create notification for important status changes
      if (updatedOrder && previousStatus !== status) {
        const statusMessages: Record<string, string> = {
          'in_process': 'Order is now in process',
          'prepared': 'Order has been prepared',
          'dispensed': 'Order has been dispensed'
        };
        
        const message = statusMessages[status] || `Order status changed to ${status}`;
        
        await this.createSystemNotification({
          type: SYSTEM_NOTIFICATION_TYPE.STATUS_CHANGE,
          title: `Order Status Updated: ${localOrder.patientId}`,
          message: `${message} for patient ${localOrder.firstName} ${localOrder.lastName} (${localOrder.patientId})`,
          orderId: id,
          patientId: localOrder.patientId,
          createdBy: userId || null,
          isRead: false
        });
      }
      
      return updatedOrder || undefined;
    }
    
    // If not in local database and it's an external order (starts with 'sf-')
    if (id.startsWith('sf-')) {
      // For pure external orders, we can't update the source system
      // Return a virtual updated order for UI purposes
      const externalOrders = await this.getExternalOrders();
      const externalOrder = externalOrders.find(order => order.id === id);
      if (externalOrder) {
        return { ...externalOrder, status };
      }
    }
    
    return undefined;
  }

  async updateOrderAppointment(id: string, appointmentDate: string | null, userId?: string): Promise<Order | undefined> {
    const [localOrder] = await db.select().from(orders).where(eq(orders.id, id));
    
    if (localOrder) {
      const [updatedOrder] = await db
        .update(orders)
        .set({ 
          appointmentDate: appointmentDate ? new Date(appointmentDate) : null,
          appointmentAssignedBy: userId || localOrder.appointmentAssignedBy 
        })
        .where(eq(orders.id, id))
        .returning();
      return updatedOrder || undefined;
    }
    
    // If order doesn't exist locally but is an external order, create it first
    if (id.startsWith('sf-')) {
      const externalOrders = await this.getExternalOrders();
      const externalOrder = externalOrders.find(order => order.id === id);
      
      if (externalOrder) {
        // Insert the order into local database
        await db.insert(orders).values(externalOrder).onConflictDoNothing();
        
        // Now update with appointment date
        const [updatedOrder] = await db
          .update(orders)
          .set({ 
            appointmentDate: appointmentDate ? new Date(appointmentDate) : null,
            appointmentAssignedBy: userId 
          })
          .where(eq(orders.id, id))
          .returning();
        return updatedOrder || undefined;
      }
    }
    
    return undefined;
  }

  async updateOrderComments(id: string, comments: string, author: string, userId?: string): Promise<Order | undefined> {
    const [localOrder] = await db.select().from(orders).where(eq(orders.id, id));
    
    if (localOrder) {
      const [updatedOrder] = await db
        .update(orders)
        .set({ 
          comments, 
          commentAuthor: author,
          commentAuthorId: userId 
        })
        .where(eq(orders.id, id))
        .returning();
      return updatedOrder || undefined;
    }
    
    // If order doesn't exist locally but is an external order, create it first
    if (id.startsWith('sf-')) {
      const externalOrders = await this.getExternalOrders();
      const externalOrder = externalOrders.find(order => order.id === id);
      
      if (externalOrder) {
        // Insert the order into local database
        await db.insert(orders).values(externalOrder).onConflictDoNothing();
        
        // Now update with comments
        const [updatedOrder] = await db
          .update(orders)
          .set({ comments, commentAuthor: author })
          .where(eq(orders.id, id))
          .returning();
        return updatedOrder || undefined;
      }
    }
    
    return undefined;
  }

  async updateOrderInsurance(id: string, insurancePrimary: string | null, insuranceSecondary: string | null): Promise<Order | undefined> {
    const [localOrder] = await db.select().from(orders).where(eq(orders.id, id));
    
    if (localOrder) {
      const [updatedOrder] = await db
        .update(orders)
        .set({ insurancePrimary, insuranceSecondary })
        .where(eq(orders.id, id))
        .returning();
      return updatedOrder || undefined;
    }
    
    // If order doesn't exist locally but is an external order, create it first
    if (id.startsWith('sf-')) {
      const externalOrders = await this.getExternalOrders();
      const externalOrder = externalOrders.find(order => order.id === id);
      
      if (externalOrder) {
        // Insert the order into local database
        await db.insert(orders).values(externalOrder).onConflictDoNothing();
        
        // Now update with insurance
        const [updatedOrder] = await db
          .update(orders)
          .set({ insurancePrimary, insuranceSecondary })
          .where(eq(orders.id, id))
          .returning();
        return updatedOrder || undefined;
      }
    }
    
    return undefined;
  }

  async updateOrderPatientPhoto(id: string, photoData: string): Promise<Order | undefined> {
    const [localOrder] = await db.select().from(orders).where(eq(orders.id, id));
    
    if (localOrder) {
      const [updatedOrder] = await db
        .update(orders)
        .set({ patientPhoto: photoData })
        .where(eq(orders.id, id))
        .returning();
      return updatedOrder || undefined;
    }
    
    // If order doesn't exist locally but is an external order, create it first
    if (id.startsWith('sf-')) {
      const externalOrders = await this.getExternalOrders();
      const externalOrder = externalOrders.find(order => order.id === id);
      
      if (externalOrder) {
        // Insert the order into local database
        await db.insert(orders).values(externalOrder).onConflictDoNothing();
        
        // Now update with photo
        const [updatedOrder] = await db
          .update(orders)
          .set({ patientPhoto: photoData })
          .where(eq(orders.id, id))
          .returning();
        return updatedOrder || undefined;
      }
    }
    
    return undefined;
  }

  async markIdCardIssued(id: string): Promise<Order | undefined> {
    const [localOrder] = await db.select().from(orders).where(eq(orders.id, id));
    
    if (localOrder) {
      const [updatedOrder] = await db
        .update(orders)
        .set({ idCardIssuedDate: new Date() })
        .where(eq(orders.id, id))
        .returning();
      return updatedOrder || undefined;
    }
    
    // If order doesn't exist locally but is an external order, create it first
    if (id.startsWith('sf-')) {
      const externalOrders = await this.getExternalOrders();
      const externalOrder = externalOrders.find(order => order.id === id);
      
      if (externalOrder) {
        // Insert the order into local database
        await db.insert(orders).values(externalOrder).onConflictDoNothing();
        
        // Now mark ID card as issued
        const [updatedOrder] = await db
          .update(orders)
          .set({ idCardIssuedDate: new Date() })
          .where(eq(orders.id, id))
          .returning();
        return updatedOrder || undefined;
      }
    }
    
    return undefined;
  }

  // General update method for all order fields
  async updateOrder(id: string, updates: Partial<Order>, userId?: string): Promise<Order | undefined> {
    const [localOrder] = await db.select().from(orders).where(eq(orders.id, id));
    
    if (localOrder) {
      // Remove id from updates to prevent changing primary key
      const { id: _, ...safeUpdates } = updates;
      
      const [updatedOrder] = await db
        .update(orders)
        .set(safeUpdates)
        .where(eq(orders.id, id))
        .returning();
      
      // Log the update in audit trail
      if (userId) {
        await this.createAuditLog({
          action: 'ORDER_UPDATED',
          entityType: 'order',
          entityId: id,
          userId,
          changes: JSON.stringify({ fields: Object.keys(safeUpdates) }),
        });
      }
      
      return updatedOrder || undefined;
    }
    
    // If order doesn't exist locally but is an external order, create it first
    if (id.startsWith('sf-')) {
      const externalOrders = await this.getExternalOrders();
      const externalOrder = externalOrders.find(order => order.id === id);
      
      if (externalOrder) {
        // Insert the order into local database
        await db.insert(orders).values(externalOrder).onConflictDoNothing();
        
        // Remove id from updates to prevent changing primary key
        const { id: _, ...safeUpdates } = updates;
        
        // Now update with provided fields
        const [updatedOrder] = await db
          .update(orders)
          .set(safeUpdates)
          .where(eq(orders.id, id))
          .returning();
        return updatedOrder || undefined;
      }
    }
    
    return undefined;
  }

  async getOrderById(id: string): Promise<Order | undefined> {
    const [order] = await db.select().from(orders).where(eq(orders.id, id));
    return order || undefined;
  }

  async deleteOrder(id: string): Promise<boolean> {
    const result = await db.delete(orders).where(eq(orders.id, id));
    return result.rowCount !== null && result.rowCount > 0;
  }

  async deleteScanLogsByOrderId(orderId: string): Promise<void> {
    await db.delete(scanLogs).where(eq(scanLogs.orderId, orderId));
  }

  async deleteNotificationsByOrderId(orderId: string): Promise<void> {
    await db.delete(systemNotifications).where(eq(systemNotifications.orderId, orderId));
  }

  async bulkUpdatePendingToInProcess(userId?: string): Promise<number> {
    const result = await db
      .update(orders)
      .set({ status: 'in_process' })
      .where(eq(orders.status, 'pending'))
      .returning();
    
    // Create audit log
    if (result.length > 0 && userId) {
      await this.createAuditLog({
        action: 'bulk_update_pending_to_in_process',
        userId: userId,
        entityType: 'orders',
        changes: JSON.stringify({ ordersUpdated: result.length }),
        ipAddress: null,
      });
    }
    
    return result.length;
  }
  
  // Remove duplicate orders based on patientId + medication + order date
  private async removeDuplicateOrders(): Promise<number> {
    try {
      // Find all orders grouped by patient ID, medication name, AND ORDER DATE
      // IMPORTANT: Only consider duplicates when they are on the SAME DAY
      // This prevents removing legitimate multiple visits for the same medication
      const allOrders = await db.select().from(orders).orderBy(orders.orderDate);
      
      // Group orders by patientId + vaccineName + orderDate (date only, not time)
      const groupedOrders = new Map<string, Order[]>();
      
      for (const order of allOrders) {
        // Use order date (YYYY-MM-DD) as part of the key to distinguish different visits
        const orderDateStr = order.orderDate ? new Date(order.orderDate).toISOString().split('T')[0] : 'unknown';
        const key = `${order.patientId}-${order.vaccineName}-${orderDateStr}`;
        if (!groupedOrders.has(key)) {
          groupedOrders.set(key, []);
        }
        groupedOrders.get(key)!.push(order);
      }
      
      // Identify duplicates (same patient + medication + SAME DATE with multiple orders)
      let duplicatesRemoved = 0;
      
      for (const [key, orderGroup] of Array.from(groupedOrders.entries())) {
        if (orderGroup.length <= 1) continue; // No duplicates
        
        // Sort by NDC assignment and status (prioritize orders with work done)
        orderGroup.sort((a: Order, b: Order) => {
          // Prioritize orders with NDC assigned
          if (a.ndc && !b.ndc) return -1;
          if (!a.ndc && b.ndc) return 1;
          
          // Then by advanced status (keep dispensed/administered over pending)
          const advancedStatuses = ['dispensed', 'administered', 'completed'];
          const aIsAdvanced = advancedStatuses.includes(a.status || '');
          const bIsAdvanced = advancedStatuses.includes(b.status || '');
          if (aIsAdvanced && !bIsAdvanced) return -1;
          if (!aIsAdvanced && bIsAdvanced) return 1;
          
          // Then by order date (newer first)
          const dateA = a.orderDate ? new Date(a.orderDate).getTime() : 0;
          const dateB = b.orderDate ? new Date(b.orderDate).getTime() : 0;
          return dateB - dateA;
        });
        
        // Keep the first (best) order, delete the rest
        const toKeep = orderGroup[0];
        const toDelete = orderGroup.slice(1);
        
        for (const duplicate of toDelete) {
          // NEVER delete an order that has NDC assigned - even if it's a "duplicate"
          // This protects work already done by pharmacy staff
          if (duplicate.ndc && duplicate.ndc.trim() !== '') {
            console.log(`[DEDUP] Skipping duplicate ${duplicate.id} - has NDC assigned: ${duplicate.ndc}`);
            continue;
          }
          
          console.log(`[DEDUP] Removing duplicate order ${duplicate.id} (keeping ${toKeep.id}) for patient ${duplicate.patientId} - ${duplicate.vaccineName}`);
          await db.delete(orders).where(eq(orders.id, duplicate.id));
          duplicatesRemoved++;
        }
      }
      
      return duplicatesRemoved;
    } catch (error) {
      console.error('Error removing duplicate orders:', error);
      return 0;
    }
  }
  
  // External sync methods
  async syncExternalOrders(): Promise<{ newOrdersCreated: number; totalExternal: number; medicationsCreated: number; inventoryItemsCreated: number }> {
    try {
      const { snowflakeClient } = await import('./snowflake-client');
      const externalData = await snowflakeClient.syncExternalOrders();
      const allOrders = [...externalData.pending, ...externalData.inProcess];
      
      // VALIDATION: Filter out orders without patient names (both first and last name required)
      const validOrders = allOrders.filter(order => {
        const hasFirstName = order.firstName && order.firstName.trim() !== '';
        const hasLastName = order.lastName && order.lastName.trim() !== '';
        
        if (!hasFirstName || !hasLastName) {
          console.warn(`Rejecting order ${order.id} - missing patient name (firstName: ${order.firstName}, lastName: ${order.lastName})`);
          return false;
        }
        return true;
      });
      
      const rejectedCount = allOrders.length - validOrders.length;
      if (rejectedCount > 0) {
        console.log(`Rejected ${rejectedCount} orders without patient names`);
      }
      
      // Use UPSERT to insert or update orders - prevents duplicates and keeps data fresh
      // Automatically change pending orders to in_process
      const ordersToInsert = validOrders.map(order => ({
        ...order,
        status: order.status === 'pending' ? 'in_process' : order.status
      }));
      
      let actualNewOrders = 0;
      if (ordersToInsert.length > 0) {
        // Get existing order IDs before insert to count new ones
        const existingOrders = await db.select({ id: orders.id }).from(orders);
        const existingOrderIds = new Set(existingOrders.map(o => o.id));
        
        // Use onConflictDoUpdate to update existing orders with fresh Snowflake data
        // IMPORTANT: Preserve locally-managed fields (NDC, appointmentDate, advanced statuses)
        await db.insert(orders)
          .values(ordersToInsert)
          .onConflictDoUpdate({
            target: orders.id,
            set: {
              // Preserve advanced statuses (dispensed, administered, cancelled, completed)
              // If order has NDC assigned, it should be 'prepared' (Ready to Schedule)
              // Otherwise, pending orders become 'in_process'
              // NOTE: Use "orders"."ndc" to reference the existing row's NDC value
              status: sql`CASE 
                WHEN "orders"."status" IN ('dispensed', 'administered', 'cancelled', 'completed') THEN "orders"."status"
                WHEN "orders"."ndc" IS NOT NULL AND "orders"."ndc" != '' THEN 'prepared'
                WHEN EXCLUDED.status = 'pending' THEN 'in_process'
                ELSE EXCLUDED.status 
              END`,
              // Always update demographic data from Snowflake
              lastName: sql`EXCLUDED.last_name`,
              firstName: sql`EXCLUDED.first_name`,
              vaccineName: sql`EXCLUDED.vaccine_name`,
              // CRITICAL: ALWAYS preserve local NDC (Snowflake doesn't manage NDC)
              // Local value takes priority even if Snowflake someday sends NDC data
              ndc: sql`COALESCE(${orders.ndc}, EXCLUDED.ndc)`,
              quantity: sql`EXCLUDED.quantity`,
              refills: sql`EXCLUDED.refills`,
              prescriber: sql`EXCLUDED.prescriber`,
              // CRITICAL: Prefer locally-scheduled appointments over Snowflake data
              // Local appointments are scheduled within the app and should not be overwritten
              appointmentDate: sql`COALESCE(${orders.appointmentDate}, EXCLUDED.appointment_date)`,
              // Always update insurance and visit data from Snowflake
              insurancePrimary: sql`EXCLUDED.insurance_primary`,
              insuranceSecondary: sql`EXCLUDED.insurance_secondary`,
              lastVisitDate: sql`EXCLUDED.last_visit_date`,
              lastVisitBilledName: sql`EXCLUDED.last_visit_billed_name`,
              lastAppointmentId: sql`EXCLUDED.last_appointment_id`
            }
          });
        
        // Count only truly new orders
        actualNewOrders = ordersToInsert.filter(order => !existingOrderIds.has(order.id)).length;
        const pendingToInProcessCount = validOrders.filter(o => o.status === 'pending').length;
        console.log(`Inserted/Updated ${ordersToInsert.length} orders: ${actualNewOrders} new, ${ordersToInsert.length - actualNewOrders} updated${pendingToInProcessCount > 0 ? `, ${pendingToInProcessCount} auto-changed from pending to in_process` : ''}`);
      }
      
      // Detect and remove duplicates automatically
      // Duplicates are defined as: same patient ID + same medication name + created on same day
      const duplicatesRemoved = await this.removeDuplicateOrders();
      if (duplicatesRemoved > 0) {
        console.log(`Auto-removed ${duplicatesRemoved} duplicate orders`);
      }
      
      // Update cache - only with valid orders (with status changes applied)
      this.externalOrdersCache = ordersToInsert;
      this.lastSyncTime = Date.now();
      
      const totalExternal = validOrders.length;
      
      console.log(`Synced ${totalExternal} external orders from Snowflake (${actualNewOrders} new, ${totalExternal - actualNewOrders} existing, ${rejectedCount} rejected)`);
      
      // Create medications and inventory items from synced orders
      const { medicationsCreated, inventoryItemsCreated } = await this.createMedicationsFromExternalOrders(validOrders);
      
      return {
        newOrdersCreated: actualNewOrders,
        totalExternal,
        medicationsCreated,
        inventoryItemsCreated
      };
    } catch (error) {
      console.error('Error syncing external orders:', error);
      throw error;
    }
  }

  // Sync B20 diagnosis from Snowflake to local database
  async syncB20Diagnosis(): Promise<{ patientsMatched: number; ordersUpdated: number; patientsNotFound: number }> {
    try {
      console.log('Starting B20 diagnosis sync from Snowflake...');
      
      // Fetch patients with B20 diagnosis from Snowflake
      const { snowflakeClient } = await import('./snowflake-client');
      const b20Patients = await snowflakeClient.fetchPatientsWithB20Diagnosis();
      console.log(`Fetched ${b20Patients.length} patients with B20 diagnosis from Snowflake`);
      
      if (b20Patients.length === 0) {
        return { patientsMatched: 0, ordersUpdated: 0, patientsNotFound: 0 };
      }
      
      // Deduplicate patient IDs
      const uniquePatientIds = Array.from(new Set(b20Patients.map(p => p.patientId)));
      console.log(`Processing ${uniquePatientIds.length} unique patients`);
      
      // Use transaction for atomicity
      const result = await db.transaction(async (tx) => {
        let patientsMatched = 0;
        let patientsNotFound = 0;
        let totalOrdersUpdated = 0;
        
        // Process in chunks to avoid large IN clauses (chunk size: 100 patients)
        const chunkSize = 100;
        for (let i = 0; i < uniquePatientIds.length; i += chunkSize) {
          const chunk = uniquePatientIds.slice(i, i + chunkSize);
          
          // Find all orders for these patients that don't have diagnosisB20 set
          const ordersToUpdate = await tx
            .select({ id: orders.id, patientId: orders.patientId })
            .from(orders)
            .where(
              and(
                sql`${orders.patientId} IN (${sql.join(chunk.map(id => sql`${id}`), sql`, `)})`,
                or(
                  isNull(orders.diagnosisB20),
                  eq(orders.diagnosisB20, false)
                )
              )
            );
          
          if (ordersToUpdate.length === 0) {
            // No orders found for these patients
            patientsNotFound += chunk.length;
            continue;
          }
          
          // Update orders with B20 diagnosis
          const orderIds = ordersToUpdate.map(o => o.id);
          const updatedOrders = await tx
            .update(orders)
            .set({
              diagnosisB20: true,
              diagnosisB20UpdatedAt: new Date()
            })
            .where(sql`${orders.id} IN (${sql.join(orderIds.map(id => sql`${id}`), sql`, `)})`)
            .returning({ id: orders.id, patientId: orders.patientId });
          
          // Count unique patients matched in this chunk
          const uniquePatientsInChunk = new Set(updatedOrders.map(o => o.patientId));
          patientsMatched += uniquePatientsInChunk.size;
          totalOrdersUpdated += updatedOrders.length;
          
          // Patients in chunk but not found in orders
          const unmatchedInChunk = chunk.filter(pid => 
            !ordersToUpdate.some(o => o.patientId === pid)
          );
          patientsNotFound += unmatchedInChunk.length;
        }
        
        return { patientsMatched, ordersUpdated: totalOrdersUpdated, patientsNotFound };
      });
      
      console.log(`B20 diagnosis sync complete: ${result.patientsMatched} patients matched, ${result.ordersUpdated} orders updated, ${result.patientsNotFound} patients not found in local database`);
      
      return result;
    } catch (error) {
      console.error('Error syncing B20 diagnosis:', error);
      throw error;
    }
  }

  // Create medications and inventory from external orders
  private async createMedicationsFromExternalOrders(externalOrders: Order[]): Promise<{ medicationsCreated: number; inventoryItemsCreated: number }> {
    let medicationsCreated = 0;
    let inventoryItemsCreated = 0;
    
    // Map medication names to NDCs - consistent mapping to prevent duplicates
    const ndcMap: { [key: string]: string } = {
      'apretude': '49281-0401-88',
      'cabenuva': '49281-0402-88', 
      'yeztugo': '49281-0403-88',
      'sunlenca': '49281-0404-88'
    };
    
    // Extract unique medications from orders
    const uniqueMedications = new Map();
    
    for (const order of externalOrders) {
      const medicationKey = order.vaccineName?.toLowerCase();
      if (!medicationKey || uniqueMedications.has(medicationKey)) {
        continue;
      }
      
      // First check if medication already exists in database to use existing NDC
      const existingMeds = await db.select().from(medications).where(eq(medications.name, order.vaccineName));
      const existingMed = existingMeds[0];
      
      let mappedNdc: string = '00000-000-00'; // Default placeholder
      
      if (existingMed) {
        // Use existing NDC to prevent duplicates
        mappedNdc = existingMed.ndc;
      } else {
        // Check if this is a known medication
        let foundKnownMed = false;
        for (const [medName, ndc] of Object.entries(ndcMap)) {
          if (medicationKey.includes(medName)) {
            mappedNdc = ndc;
            foundKnownMed = true;
            break;
          }
        }
        
        // For unknown medications, use a consistent placeholder based on name hash
        if (!foundKnownMed) {
          // Create consistent NDC from medication name to prevent random NDCs on re-sync
          const nameHash = medicationKey.split('').reduce((acc, char) => {
            return ((acc << 5) - acc) + char.charCodeAt(0);
          }, 0);
          const hashStr = Math.abs(nameHash).toString().padStart(11, '0').substring(0, 11);
          mappedNdc = `99${hashStr.substring(0,3)}-${hashStr.substring(3,7)}-${hashStr.substring(7,9)}`;
        }
      }
      
      uniqueMedications.set(medicationKey, {
        name: order.vaccineName,
        genericName: order.vaccineName,
        ndc: mappedNdc,
        manufacturer: 'External Provider',
        unitSize: '1 vial',
        dosageForm: 'mL',
        strength: 'Standard',
        category: 'vaccine',
        minStockLevel: 5,
        maxStockLevel: 100,
        isActive: true
      });
    }
    
    // Create or update medications using UPSERT
    for (const medicationData of Array.from(uniqueMedications.values())) {
      try {
        // Check if medication exists before insert
        const existingMedications = await db.select().from(medications).where(eq(medications.name, medicationData.name));
        const existingMedication = existingMedications[0];
        
        if (!existingMedication) {
          // Create new medication
          await db.insert(medications)
            .values(medicationData)
            .onConflictDoUpdate({
              target: medications.name,
              set: {
                genericName: sql`EXCLUDED.generic_name`,
                manufacturer: sql`EXCLUDED.manufacturer`,
                isActive: sql`EXCLUDED.is_active`,
                updatedAt: new Date()
              }
            });
          medicationsCreated++;
          
          // Create initial inventory record
          const newMedications = await db.select().from(medications).where(eq(medications.name, medicationData.name));
          const newMedication = newMedications[0];
          if (newMedication) {
            try {
              // Check if inventory already exists for this medication
              const existingInventory = await db.select()
                .from(inventory)
                .where(eq(inventory.medicationId, newMedication.id));
              
              if (existingInventory.length === 0) {
                const inventoryData = {
                  medicationId: newMedication.id,
                  location: 'main',
                  currentStock: 0,
                  reservedStock: 0,
                  lotNumber: 'External-LOT',
                  expirationDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000)
                };
                
                await db.insert(inventory).values(inventoryData);
                inventoryItemsCreated++;
              }
            } catch (inventoryError) {
              console.warn(`Failed to create inventory for medication ${newMedication.name}:`, inventoryError);
            }
          }
        } else {
          console.log(`Medication ${medicationData.name} already exists, skipping creation`);
        }
      } catch (error) {
        console.error(`Error creating medication ${medicationData.name}:`, error);
      }
    }
    
    console.log(`Created ${medicationsCreated} new medications and ${inventoryItemsCreated} inventory items from external orders`);
    
    return { medicationsCreated, inventoryItemsCreated };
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

  async createManualNdcEntry(entry: ManualNdcEntry, userId?: string): Promise<{ 
    success: boolean; 
    scanLog?: ScanLog; 
    order?: Order; 
    error?: string; 
    stockVerified?: boolean; 
  }> {
    try {
      console.log("createManualNdcEntry called with:", JSON.stringify(entry, null, 2));
      
      // 1. Get the order - force check local database first for scan logs
      console.log("Checking order in LOCAL database:", entry.orderId);
      const [localOrder] = await db.select().from(orders).where(eq(orders.id, entry.orderId));
      
      let order = localOrder;
      if (!order) {
        // Order not in local database, check external cache
        console.log("Order not in local DB, checking external cache, cache size:", this.externalOrdersCache.length);
        const externalOrder = this.externalOrdersCache.find(o => o.id === entry.orderId);
        console.log("External order found:", externalOrder ? "yes" : "no");
        
        if (externalOrder) {
          // Create the order in local database
          console.log("Creating order in local database from external data:", entry.orderId);
          try {
            const insertData = {
              id: externalOrder.id,
              patientId: externalOrder.patientId || '',
              lastName: externalOrder.lastName || null,
              firstName: externalOrder.firstName || null,
              dob: externalOrder.dob || null,
              sex: externalOrder.sex || null,
              address: externalOrder.address || null,
              vaccineName: externalOrder.vaccineName || 'Unknown Medication',
              ndc: externalOrder.ndc || null,
              quantity: externalOrder.quantity || 1,
              refills: externalOrder.refills || 1,
              prescriber: externalOrder.prescriber || '',
              medCreatedBy: externalOrder.medCreatedBy || null,
              status: externalOrder.status || 'pending',
              insurancePrimary: externalOrder.insurancePrimary || null,
              insuranceSecondary: externalOrder.insuranceSecondary || null,
              lastVisitDate: externalOrder.lastVisitDate || null,
              lastVisitBilledName: externalOrder.lastVisitBilledName || null,
              lastAppointmentId: externalOrder.lastAppointmentId || null,
            };
            console.log("Creating order with data:", insertData);
            order = await this.createOrder(insertData);
            console.log("Successfully created order in local database");
          } catch (createError) {
            console.error("Failed to create order in local database:", createError);
            return { success: false, error: "Failed to create order in local database" };
          }
        } else {
          return { success: false, error: "Order not found in external data or local database" };
        }
      } else {
        console.log("Order found in local database");
      }

      // 2. Validate NDC format (already validated by Zod schema, but double check)
      const ndcRegex = /^\d{5}-\d{4}-\d{2}$/;
      console.log("NDC format validation:", { ndc: entry.ndc, matches: ndcRegex.test(entry.ndc) });
      if (!ndcRegex.test(entry.ndc)) {
        return { success: false, error: `Invalid NDC format. Received: ${entry.ndc}. Expected format: XXXXX-XXXX-XX` };
      }

      // 3. Check if medication exists for this NDC, create if not found
      let medication = await this.getMedicationByNdc(entry.ndc);
      let stockVerified = false;
      
      if (!medication) {
        console.log(`NDC ${entry.ndc} not found in medication database - creating automatically`);
        
        // Auto-create medication from order information
        const medicationName = order.vaccineName || `Medication NDC ${entry.ndc}`;
        const newMedicationData: InsertMedication = {
          name: medicationName,
          ndc: entry.ndc,
          category: 'vaccine',
          isActive: true
        };
        
        try {
          // Use transaction to ensure atomicity
          await db.transaction(async (tx) => {
            medication = await tx
              .insert(medications)
              .values(newMedicationData)
              .returning()
              .then(rows => rows[0]);
            
            console.log(`Auto-created medication: ${medication.name} with NDC ${medication.ndc}`);
            
            // Auto-create initial inventory with complete data
            const inventoryData: InsertInventory = {
              medicationId: medication.id,
              currentStock: 10,
              reservedStock: 0,
              location: 'main',
              lotNumber: 'AUTO-GENERATED',
              expirationDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000) // 1 year from now
            };
            
            await tx
              .insert(inventory)
              .values(inventoryData)
              .returning()
              .then(rows => {
                const inventoryRecord = rows[0];
                console.log(`Auto-created inventory for ${medication.name}: ${inventoryRecord.currentStock} units in ${inventoryRecord.location}`);
              });
          });
          
          stockVerified = true; // We just created stock
        } catch (createError) {
          console.error(`Failed to auto-create medication for NDC ${entry.ndc}:`, createError);
          return { 
            success: false, 
            error: `Failed to auto-create medication and inventory for NDC ${entry.ndc}: ${createError instanceof Error ? createError.message : 'Unknown error'}` 
          };
        }
      } else {
        // 4. Check stock availability (informational only)
        const inventoryItems = await this.getInventoryByMedication(medication.id);
        const totalStock = inventoryItems.reduce((sum, item) => sum + (item.currentStock || 0), 0);
        stockVerified = totalStock >= (order.quantity || 1);
        console.log(`Stock check for ${medication.name}: Available=${totalStock}, Required=${order.quantity || 1}, Verified=${stockVerified}`);
      }
      
      // Ensure medication exists before proceeding
      if (!medication) {
        return { success: false, error: "Medication could not be found or created" };
      }

      // 5. Check if NDC matches order's expected NDC (informational only)
      if (order.ndc && order.ndc !== entry.ndc) {
        console.log(`NDC mismatch detected: Expected=${order.ndc}, Entered=${entry.ndc} - proceeding with confirmation`);
      }

      // 6. Create scan log entry
      const scanLogData: InsertScanLog = {
        orderId: entry.orderId,
        scannedNdc: entry.ndc,
        isValid: true,
        pharmacistId: userId || null, // Track who performed the manual NDC entry
        entryMethod: ENTRY_METHOD.MANUAL,
        overrideReason: null // No justification required for medication arrival confirmation
      };

      console.log("Creating scan log with data:", scanLogData);
      const scanLog = await this.createScanLog(scanLogData);

      // 7. Update order NDC if not set or update assignment tracking
      let updatedOrder = order;
      if (!order.ndc) {
        console.log("Updating order NDC to:", entry.ndc);
        updatedOrder = await this.updateOrderNdc(order.id, entry.ndc, userId);
      } else if (userId && !order.ndcAssignedBy) {
        // If NDC exists but no assignedBy, update it
        console.log("Updating NDC assignment tracking for existing NDC");
        updatedOrder = await this.updateOrderNdc(order.id, entry.ndc, userId);
      }

      // 8. Update order status to prepared after confirming medication arrival
      if (order.status === 'pending' || order.status === 'in_process') {
        console.log("Updating order status to prepared after medication arrival confirmation");
        const statusUpdateResult = await this.updateOrderStatus(order.id, 'prepared');
        console.log("Status update result:", statusUpdateResult ? `Success: ${statusUpdateResult.status}` : "Failed: undefined returned");
        updatedOrder = statusUpdateResult || updatedOrder;
      }

      console.log("Manual NDC entry completed successfully");
      return { 
        success: true, 
        scanLog, 
        order: updatedOrder, 
        stockVerified: stockVerified
      };

    } catch (error) {
      console.error('Error creating manual NDC entry:', error);
      return { 
        success: false, 
        error: error instanceof Error ? error.message : 'Unknown error occurred' 
      };
    }
  }

  // Helper method to update order NDC
  private async updateOrderNdc(orderId: string, ndc: string, userId?: string): Promise<Order> {
    const [updatedOrder] = await db
      .update(orders)
      .set({ 
        ndc,
        ndcAssignedBy: userId 
      })
      .where(eq(orders.id, orderId))
      .returning();
    return updatedOrder;
  }
  
  // Medication methods
  async getMedications(): Promise<Medication[]> {
    return await db.select().from(medications).where(eq(medications.isActive, true)).orderBy(medications.name);
  }
  
  async getMedication(id: string): Promise<Medication | undefined> {
    const [medication] = await db.select().from(medications).where(eq(medications.id, id));
    return medication || undefined;
  }
  
  async getMedicationByNdc(ndc: string): Promise<Medication | undefined> {
    const [medication] = await db.select().from(medications).where(eq(medications.ndc, ndc));
    return medication || undefined;
  }
  
  async createMedication(insertMedication: InsertMedication): Promise<Medication> {
    const [medication] = await db
      .insert(medications)
      .values(insertMedication)
      .returning();
    return medication;
  }
  
  async updateMedication(id: string, updateData: Partial<InsertMedication>): Promise<Medication | undefined> {
    const [medication] = await db
      .update(medications)
      .set({ ...updateData, updatedAt: new Date() })
      .where(eq(medications.id, id))
      .returning();
    return medication || undefined;
  }
  
  async deleteMedication(id: string): Promise<{ success: boolean; message: string; deactivated?: boolean }> {
    // Get the medication first
    const medication = await this.getMedication(id);
    if (!medication) {
      return { success: false, message: "Medication not found" };
    }
    
    // Check if medication has associated inventory records
    const inventoryRecords = await db.select().from(inventory).where(eq(inventory.medicationId, id));
    
    // Check if medication has associated inventory movements
    const movementRecords = await db.select().from(inventoryMovements).where(eq(inventoryMovements.medicationId, id));
    
    // Check if there are orders with this medication name
    const ordersWithMedication = await db.select().from(orders).where(eq(orders.vaccineName, medication.name));
    
    // If there are any associations, deactivate instead of delete
    if (inventoryRecords.length > 0 || movementRecords.length > 0 || ordersWithMedication.length > 0) {
      await db
        .update(medications)
        .set({ isActive: false, updatedAt: new Date() })
        .where(eq(medications.id, id));
      
      return { 
        success: true, 
        message: "Medication deactivated due to existing associations (orders, inventory, or movements)",
        deactivated: true 
      };
    }
    
    // If no associations, delete physically
    await db.delete(medications).where(eq(medications.id, id));
    
    return { 
      success: true, 
      message: "Medication deleted successfully",
      deactivated: false 
    };
  }
  
  // Inventory methods
  async getInventory(): Promise<Inventory[]> {
    return await db.select().from(inventory).orderBy(inventory.location);
  }
  
  async getInventoryByMedication(medicationId: string): Promise<Inventory[]> {
    return await db.select().from(inventory).where(eq(inventory.medicationId, medicationId));
  }
  
  async getInventoryByLocation(location: string): Promise<Inventory[]> {
    return await db.select().from(inventory).where(eq(inventory.location, location));
  }
  
  async createInventory(insertInventory: InsertInventory): Promise<Inventory> {
    const [inventoryRecord] = await db
      .insert(inventory)
      .values(insertInventory)
      .returning();
    return inventoryRecord;
  }
  
  async updateInventoryStock(
    id: string, 
    newStock: number, 
    userId?: string, 
    reason?: string
  ): Promise<Inventory | undefined> {
    // Validate input
    if (newStock < 0) {
      throw new Error('Stock cannot be negative');
    }
    
    // Get current inventory record
    const [currentInventory] = await db.select().from(inventory).where(eq(inventory.id, id));
    if (!currentInventory) return undefined;
    
    const previousStock = currentInventory.currentStock || 0;
    const quantity = newStock - previousStock;
    
    // Use a transaction to ensure atomicity
    return await db.transaction(async (tx) => {
      // Update inventory stock
      const [updatedInventory] = await tx
        .update(inventory)
        .set({ 
          currentStock: newStock,
          lastUpdated: new Date()
        })
        .where(eq(inventory.id, id))
        .returning();
        
      // Create movement record if there's a change
      if (quantity !== 0) {
        await tx.insert(inventoryMovements).values({
          inventoryId: id,
          medicationId: currentInventory.medicationId,
          movementType: quantity > 0 ? 'receipt' : 'adjustment',
          quantity,
          previousStock,
          newStock,
          reason,
          performedBy: userId
        });
      }
      
      return updatedInventory || undefined;
    });
  }
  
  // Inventory movement methods
  async getInventoryMovements(inventoryId?: string): Promise<InventoryMovement[]> {
    if (inventoryId) {
      return await db.select().from(inventoryMovements)
        .where(eq(inventoryMovements.inventoryId, inventoryId))
        .orderBy(desc(inventoryMovements.timestamp));
    }
    return await db.select().from(inventoryMovements).orderBy(desc(inventoryMovements.timestamp));
  }
  
  async createInventoryMovement(insertMovement: InsertInventoryMovement): Promise<InventoryMovement> {
    // This method is for internal use - creates movement record without stock sync
    // For movements that should affect stock, use updateInventoryStock instead
    const [movement] = await db
      .insert(inventoryMovements)
      .values(insertMovement)
      .returning();
    return movement;
  }
  
  // New method for external movements that should update stock
  async processInventoryMovement(
    inventoryId: string,
    quantity: number,
    movementType: string,
    userId?: string,
    reason?: string
  ): Promise<{ movement: InventoryMovement; inventory: Inventory }> {
    // Get current inventory
    const [currentInventory] = await db.select().from(inventory).where(eq(inventory.id, inventoryId));
    if (!currentInventory) {
      throw new Error('Inventory record not found');
    }
    
    const previousStock = currentInventory.currentStock || 0;
    const newStock = previousStock + quantity;
    
    // Validate new stock level
    if (newStock < 0) {
      throw new Error(`Insufficient stock. Available: ${previousStock}, Requested: ${Math.abs(quantity)}`);
    }
    
    // Use transaction to update both stock and record movement
    return await db.transaction(async (tx) => {
      // Update inventory stock
      const [updatedInventory] = await tx
        .update(inventory)
        .set({ 
          currentStock: newStock,
          lastUpdated: new Date()
        })
        .where(eq(inventory.id, inventoryId))
        .returning();
        
      // Create movement record
      const [movement] = await tx.insert(inventoryMovements).values({
        inventoryId,
        medicationId: currentInventory.medicationId,
        movementType,
        quantity,
        previousStock,
        newStock,
        reason,
        performedBy: userId
      }).returning();
      
      return { movement, inventory: updatedInventory };
    });
  }
  
  // Notification methods
  async getLowStockNotifications(): Promise<{
    id: string;
    medicationName: string;
    location: string;
    currentStock: number;
    minStockLevel: number;
    severity: 'low' | 'critical';
  }[]> {
    const lowStockItems = await db
      .select({
        id: inventory.id,
        medicationName: medications.name,
        location: inventory.location,
        currentStock: inventory.currentStock,
        minStockLevel: medications.minStockLevel,
      })
      .from(inventory)
      .innerJoin(medications, eq(inventory.medicationId, medications.id))
      .where(
        sql`${inventory.currentStock} <= ${medications.minStockLevel}`
      );
      
    return lowStockItems.map(item => ({
      ...item,
      severity: (item.currentStock || 0) === 0 ? 'critical' : 'low' as 'low' | 'critical'
    }));
  }
  
  async getUnassignedMedicationNotifications(): Promise<{
    id: string;
    patientId: string;
    vaccineName: string;
    orderDate: Date;
    isExternal: boolean;
    daysSinceOrder: number;
  }[]> {
    const unassignedOrders = await db
      .select()
      .from(orders)
      .where(
        sql`${orders.ndc} IS NULL OR ${orders.ndc} = '' OR ${orders.ndc} = '00000-000-00'`
      );
      
    const currentDate = new Date();
    
    return unassignedOrders.map(order => {
      const daysSinceOrder = Math.floor(
        (currentDate.getTime() - new Date(order.orderDate).getTime()) / (1000 * 60 * 60 * 24)
      );
      
      return {
        id: order.id,
        patientId: order.patientId,
        vaccineName: order.vaccineName,
        orderDate: order.orderDate,
        isExternal: order.id.startsWith('sf-'),
        daysSinceOrder
      };
    });
  }
  
  async getNotificationSummary(): Promise<{
    unreadCount: number;
    criticalStockCount: number;
  }> {
    // Count only unread system notifications
    const unreadNotificationsResult = await db
      .select({ count: sql<number>`count(*)` })
      .from(systemNotifications)
      .where(eq(systemNotifications.isRead, false));
    
    const unreadCount = unreadNotificationsResult[0]?.count || 0;
    
    // Count critical stock items separately as they are truly urgent
    const lowStockItems = await this.getLowStockNotifications();
    const criticalStockCount = lowStockItems.filter(item => item.severity === 'critical').length;
    
    return {
      unreadCount,
      criticalStockCount
    };
  }

  // System Notification Methods
  async createSystemNotification(notification: InsertSystemNotification): Promise<SystemNotification> {
    const [newNotification] = await db
      .insert(systemNotifications)
      .values(notification)
      .returning();
    return newNotification;
  }

  async getSystemNotifications(userId?: string, unreadOnly: boolean = false): Promise<SystemNotification[]> {
    let query = db.select().from(systemNotifications);
    
    const conditions = [];
    
    // Filter by user ID or get global notifications
    if (userId) {
      conditions.push(
        or(
          eq(systemNotifications.userId, userId),
          sql`${systemNotifications.userId} IS NULL`
        )!
      );
    }
    
    if (unreadOnly) {
      conditions.push(eq(systemNotifications.isRead, false));
    }
    
    if (conditions.length > 0) {
      query = query.where(and(...conditions));
    }
    
    const notifications = await query.orderBy(desc(systemNotifications.createdAt)).limit(50);
    return notifications;
  }

  async markNotificationAsRead(notificationId: string): Promise<SystemNotification | undefined> {
    const [updated] = await db
      .update(systemNotifications)
      .set({ isRead: true })
      .where(eq(systemNotifications.id, notificationId))
      .returning();
    return updated || undefined;
  }

  async markAllNotificationsAsRead(userId?: string): Promise<number> {
    let query = db.update(systemNotifications).set({ isRead: true });
    
    if (userId) {
      query = query.where(
        or(
          eq(systemNotifications.userId, userId),
          sql`${systemNotifications.userId} IS NULL`
        )!
      );
    }
    
    const result = await query.returning();
    return result.length;
  }

  async deleteOldNotifications(daysOld: number = 30): Promise<number> {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - daysOld);
    
    const result = await db
      .delete(systemNotifications)
      .where(
        and(
          eq(systemNotifications.isRead, true),
          lt(systemNotifications.createdAt, cutoffDate)
        )
      )
      .returning();
    
    return result.length;
  }
  
  async getNdcStatistics(): Promise<{
    totalMedications: number;
    medicationsWithNdc: number;
    medicationsWithoutNdc: number;
    percentageAssigned: number;
  }> {
    // Count total medications
    const totalResult = await db
      .select({ count: sql<number>`count(*)` })
      .from(medications);
    const totalMedications = totalResult[0]?.count || 0;
    
    // Count medications with valid NDCs (not null, empty, or placeholder)
    const withNdcResult = await db
      .select({ count: sql<number>`count(*)` })
      .from(medications)
      .where(
        and(
          sql`${medications.ndc} IS NOT NULL`,
          sql`${medications.ndc} != ''`,
          sql`${medications.ndc} != '00000-000-00'`
        )
      );
    const medicationsWithNdc = withNdcResult[0]?.count || 0;
    
    const medicationsWithoutNdc = totalMedications - medicationsWithNdc;
    const percentageAssigned = totalMedications > 0 
      ? Math.round((medicationsWithNdc / totalMedications) * 100)
      : 0;
    
    return {
      totalMedications,
      medicationsWithNdc,
      medicationsWithoutNdc,
      percentageAssigned
    };
  }
  
  async refillInventory(
    inventoryId: string, 
    quantity: number, 
    userId?: string, 
    reason?: string
  ): Promise<{ movement: InventoryMovement; inventory: Inventory }> {
    if (quantity <= 0) {
      throw new Error('Refill quantity must be positive');
    }
    
    return await this.processInventoryMovement(
      inventoryId,
      quantity, // Positive quantity for stock increase
      'refill', // Movement type for refill
      userId,
      reason || `Refill: +${quantity} units added to inventory`
    );
  }
  
  async getDispensedMedicationsReport(startDate?: Date, endDate?: Date) {
    let whereCondition = eq(inventoryMovements.movementType, 'dispense');
    
    if (startDate && endDate) {
      whereCondition = and(
        eq(inventoryMovements.movementType, 'dispense'),
        gte(inventoryMovements.timestamp, startDate),
        lte(inventoryMovements.timestamp, endDate)
      );
    }

    return await db
      .select({
        medicationId: medications.id,
        medicationName: medications.name,
        ndc: medications.ndc,
        totalDispensed: sum(sql<number>`ABS(${inventoryMovements.quantity})`).as('totalDispensed'),
        patientsServed: countDistinct(orders.patientId).as('patientsServed'),
        lastDispensed: max(inventoryMovements.timestamp).as('lastDispensed'),
        averagePerPatient: sql<number>`ROUND(SUM(ABS(${inventoryMovements.quantity})) / COUNT(DISTINCT ${orders.patientId})::NUMERIC, 2)`.as('averagePerPatient'),
      })
      .from(inventoryMovements)
      .innerJoin(medications, eq(inventoryMovements.medicationId, medications.id))
      .innerJoin(orders, eq(inventoryMovements.orderId, orders.id))
      .where(whereCondition)
      .groupBy(medications.id, medications.name, medications.ndc)
      .orderBy(desc(sql`SUM(ABS(${inventoryMovements.quantity}))`));
  }

  async getPatientMedicationHistory(patientId: string) {
    return await db
      .select({
        orderId: orders.id,
        medicationName: medications.name,
        ndc: medications.ndc,
        quantity: sql<number>`ABS(${inventoryMovements.quantity})`.as('quantity'),
        dispensedDate: inventoryMovements.timestamp,
        location: inventory.location,
        lotNumber: inventory.lotNumber,
      })
      .from(inventoryMovements)
      .innerJoin(medications, eq(inventoryMovements.medicationId, medications.id))
      .innerJoin(orders, eq(inventoryMovements.orderId, orders.id))
      .innerJoin(inventory, eq(inventoryMovements.inventoryId, inventory.id))
      .where(
        and(
          eq(inventoryMovements.movementType, 'dispense'),
          eq(orders.patientId, patientId)
        )
      )
      .orderBy(desc(inventoryMovements.timestamp));
  }

  async getDispensedMedicationsByDateRange(startDate: Date, endDate: Date) {
    return await db
      .select({
        date: sql<string>`DATE(${inventoryMovements.timestamp})`.as('date'),
        patientsServed: countDistinct(orders.patientId).as('patientsServed'),
        totalUnitsDispensed: sum(sql<number>`ABS(${inventoryMovements.quantity})`).as('totalUnitsDispensed'),
        uniqueMedications: countDistinct(medications.id).as('uniqueMedications'),
      })
      .from(inventoryMovements)
      .innerJoin(medications, eq(inventoryMovements.medicationId, medications.id))
      .innerJoin(orders, eq(inventoryMovements.orderId, orders.id))
      .where(
        and(
          eq(inventoryMovements.movementType, 'dispense'),
          gte(inventoryMovements.timestamp, startDate),
          lte(inventoryMovements.timestamp, endDate)
        )
      )
      .groupBy(sql`DATE(${inventoryMovements.timestamp})`)
      .orderBy(sql`DATE(${inventoryMovements.timestamp})`);
  }

  // Patient medication history validation from Snowflake
  async getPatientMedicationHistoryFromSnowflake(patientId: string): Promise<Array<{
    patientId: string;
    createdBy: string;
    prescriber: string;
    medicationName: string;
    administeredExpirationDate: Date | null;
    createdDateTime: Date;
  }> | null> {
    try {
      console.log(`Checking Snowflake for medication history of patient: ${patientId}`);
      const { snowflakeClient } = await import('./snowflake-client');
      const snowflakeHistory = await snowflakeClient.getPatientMedicationHistory(patientId);
      
      if (!snowflakeHistory || snowflakeHistory.length === 0) {
        console.log(`No medication history found for patient ${patientId} in last 3 months`);
        return null;
      }

      // Data is already in the correct format from the Snowflake client
      const transformedHistory = snowflakeHistory;

      console.log(`Found ${transformedHistory.length} medication history records for patient ${patientId}`);
      return transformedHistory;
    } catch (error) {
      console.error(`Error fetching medication history for patient ${patientId}:`, error);
      return null;
    }
  }

  // Audit log methods
  async createAuditLog(insertAuditLog: InsertAuditLog): Promise<AuditLog> {
    const [auditLog] = await db
      .insert(auditLogs)
      .values(insertAuditLog)
      .returning();
    return auditLog;
  }

  async getAuditLogs(limit: number = 100, offset: number = 0): Promise<AuditLog[]> {
    const logs = await db
      .select()
      .from(auditLogs)
      .orderBy(desc(auditLogs.timestamp))
      .limit(limit)
      .offset(offset);
    return logs;
  }

  async getAuditLogsByUser(userId: string, limit: number = 100): Promise<AuditLog[]> {
    const logs = await db
      .select()
      .from(auditLogs)
      .where(eq(auditLogs.userId, userId))
      .orderBy(desc(auditLogs.timestamp))
      .limit(limit);
    return logs;
  }

  async getAuditLogsByEntity(entityType: string, entityId: string): Promise<AuditLog[]> {
    const logs = await db
      .select()
      .from(auditLogs)
      .where(
        and(
          eq(auditLogs.entityType, entityType),
          eq(auditLogs.entityId, entityId)
        )
      )
      .orderBy(desc(auditLogs.timestamp));
    return logs;
  }
  
  // Injection Schedule Methods
  async createInjectionSchedule(insertSchedule: InsertInjectionSchedule): Promise<InjectionSchedule> {
    const [schedule] = await db
      .insert(injectionSchedules)
      .values(insertSchedule)
      .returning();
    return schedule;
  }
  
  async getInjectionSchedulesByOrder(orderId: string): Promise<InjectionSchedule[]> {
    const schedules = await db
      .select()
      .from(injectionSchedules)
      .where(eq(injectionSchedules.orderId, orderId))
      .orderBy(injectionSchedules.injectionNumber);
    return schedules;
  }
  
  async getInjectionSchedulesByPatient(patientId: string): Promise<InjectionSchedule[]> {
    const schedules = await db
      .select()
      .from(injectionSchedules)
      .where(eq(injectionSchedules.patientId, patientId))
      .orderBy(desc(injectionSchedules.scheduledDate));
    return schedules;
  }
  
  async getUpcomingInjections(daysAhead: number = 30): Promise<InjectionSchedule[]> {
    const now = new Date();
    const futureDate = new Date();
    futureDate.setDate(futureDate.getDate() + daysAhead);
    
    const schedules = await db
      .select()
      .from(injectionSchedules)
      .where(
        and(
          eq(injectionSchedules.status, INJECTION_STATUS.SCHEDULED),
          gte(injectionSchedules.scheduledDate, now),
          lte(injectionSchedules.scheduledDate, futureDate)
        )
      )
      .orderBy(injectionSchedules.scheduledDate);
    return schedules;
  }
  
  async updateInjectionScheduleStatus(
    id: string, 
    status: string, 
    administeredBy?: string
  ): Promise<InjectionSchedule | undefined> {
    const updateData: any = { 
      status,
      updatedAt: new Date()
    };
    
    if (administeredBy) {
      updateData.administeredBy = administeredBy;
    }
    
    const [schedule] = await db
      .update(injectionSchedules)
      .set(updateData)
      .where(eq(injectionSchedules.id, id))
      .returning();
    return schedule || undefined;
  }
  
  async updateInjectionSchedule(
    id: string,
    updates: Partial<InsertInjectionSchedule>
  ): Promise<InjectionSchedule | undefined> {
    const updateData: any = {
      ...updates,
      updatedAt: new Date()
    };
    
    const [schedule] = await db
      .update(injectionSchedules)
      .set(updateData)
      .where(eq(injectionSchedules.id, id))
      .returning();
    return schedule || undefined;
  }
  
  async checkInPatient(scheduleId: string): Promise<InjectionSchedule | undefined> {
    const [schedule] = await db
      .update(injectionSchedules)
      .set({ 
        checkInTime: new Date(),
        updatedAt: new Date()
      })
      .where(eq(injectionSchedules.id, scheduleId))
      .returning();
    return schedule || undefined;
  }
  
  async completeInjection(
    scheduleId: string, 
    userId: string, 
    notes?: string
  ): Promise<InjectionSchedule | undefined> {
    const [schedule] = await db
      .update(injectionSchedules)
      .set({ 
        status: INJECTION_STATUS.COMPLETED,
        completedDate: new Date(),
        administeredBy: userId,
        notes: notes || undefined,
        updatedAt: new Date()
      })
      .where(eq(injectionSchedules.id, scheduleId))
      .returning();
    return schedule || undefined;
  }
  
  async getMissedInjections(): Promise<InjectionSchedule[]> {
    const now = new Date();
    
    const schedules = await db
      .select()
      .from(injectionSchedules)
      .where(
        and(
          eq(injectionSchedules.status, INJECTION_STATUS.SCHEDULED),
          lte(injectionSchedules.scheduledDate, now)
        )
      )
      .orderBy(injectionSchedules.scheduledDate);
    return schedules;
  }
  
  // Injection Notification Methods
  async createInjectionNotification(
    insertNotification: InsertInjectionNotification
  ): Promise<InjectionNotification> {
    const [notification] = await db
      .insert(injectionNotifications)
      .values(insertNotification)
      .returning();
    return notification;
  }
  
  async getNotificationsBySchedule(scheduleId: string): Promise<InjectionNotification[]> {
    const notifications = await db
      .select()
      .from(injectionNotifications)
      .where(eq(injectionNotifications.scheduleId, scheduleId))
      .orderBy(desc(injectionNotifications.createdAt));
    return notifications;
  }
  
  async getPendingNotifications(): Promise<InjectionNotification[]> {
    const notifications = await db
      .select()
      .from(injectionNotifications)
      .where(eq(injectionNotifications.status, 'pending'))
      .orderBy(injectionNotifications.createdAt);
    return notifications;
  }
  
  async getNotificationsInDateRange(startDate: Date, endDate: Date): Promise<InjectionNotification[]> {
    const notifications = await db
      .select()
      .from(injectionNotifications)
      .where(
        and(
          gte(sql`COALESCE(${injectionNotifications.sentAt}, ${injectionNotifications.createdAt})`, startDate),
          lt(sql`COALESCE(${injectionNotifications.sentAt}, ${injectionNotifications.createdAt})`, endDate)
        )
      )
      .orderBy(desc(sql`COALESCE(${injectionNotifications.sentAt}, ${injectionNotifications.createdAt})`));
    return notifications;
  }
  
  async markNotificationSent(
    id: string, 
    errorMessage?: string
  ): Promise<InjectionNotification | undefined> {
    const [notification] = await db
      .update(injectionNotifications)
      .set({ 
        status: errorMessage ? 'failed' : 'sent',
        sentAt: new Date(),
        errorMessage: errorMessage || undefined
      })
      .where(eq(injectionNotifications.id, id))
      .returning();
    return notification || undefined;
  }

  // Training methods
  async getUserPendingTraining(userId: string): Promise<any | undefined> {
    const now = new Date();
    const [training] = await db
      .select({
        training: userTrainings,
        module: trainingModules
      })
      .from(userTrainings)
      .innerJoin(trainingModules, eq(userTrainings.moduleId, trainingModules.id))
      .where(
        and(
          eq(userTrainings.userId, userId),
          or(
            eq(userTrainings.status, TRAINING_STATUS.NOT_STARTED),
            eq(userTrainings.status, TRAINING_STATUS.IN_PROGRESS),
            and(
              eq(userTrainings.status, TRAINING_STATUS.COMPLETED),
              lt(userTrainings.expiresAt, now) // Expired training
            )
          )
        )
      )
      .orderBy(userTrainings.assignedAt)
      .limit(1);
    
    return training ? { ...training.training, module: training.module } : undefined;
  }

  async assignTrainingToUser(userId: string, role: string): Promise<void> {
    // Get the active training module for this role
    const [module] = await db
      .select()
      .from(trainingModules)
      .where(
        and(
          eq(trainingModules.role, role as any),
          eq(trainingModules.isActive, true)
        )
      )
      .limit(1);
    
    if (!module) {
      console.log(`No training module found for role: ${role}`);
      return;
    }

    // Check if user already has this training assigned
    const [existing] = await db
      .select()
      .from(userTrainings)
      .where(
        and(
          eq(userTrainings.userId, userId),
          eq(userTrainings.moduleId, module.id)
        )
      )
      .limit(1);

    if (existing) {
      console.log(`Training already assigned to user: ${userId}`);
      return;
    }

    // Assign new training
    await db.insert(userTrainings).values({
      userId,
      moduleId: module.id,
      role: role as any,
      status: TRAINING_STATUS.NOT_STARTED,
      progress: 0,
    });
  }

  async updateTrainingProgress(userId: string, moduleId: string, progress: number): Promise<void> {
    const now = new Date();
    await db
      .update(userTrainings)
      .set({
        progress,
        status: progress > 0 ? TRAINING_STATUS.IN_PROGRESS : TRAINING_STATUS.NOT_STARTED,
        startedAt: sql`COALESCE(started_at, ${now})`, // Set started_at only if null
        lastActivityAt: now
      })
      .where(
        and(
          eq(userTrainings.userId, userId),
          eq(userTrainings.moduleId, moduleId)
        )
      );
  }

  async completeTraining(userId: string, moduleId: string): Promise<void> {
    const now = new Date();
    const expiresAt = new Date(now);
    expiresAt.setMonth(expiresAt.getMonth() + 6); // Expire in 6 months

    await db
      .update(userTrainings)
      .set({
        status: TRAINING_STATUS.COMPLETED,
        progress: 100,
        completedAt: now,
        expiresAt,
        lastActivityAt: now
      })
      .where(
        and(
          eq(userTrainings.userId, userId),
          eq(userTrainings.moduleId, moduleId)
        )
      );
  }

  // Admin cleanup method: Remove duplicate orders
  async cleanupDuplicateOrders(userId?: string): Promise<{
    duplicatesFound: number;
    duplicatesRemoved: number;
    ordersKept: number;
    details: Array<{
      patientId: string;
      vaccineName: string;
      orderDate: string;
      duplicateCount: number;
      removedIds: string[];
      keptId: string;
    }>;
  }> {
    // Step 1: Find all duplicate groups (same patient, medication, and date)
    const duplicateGroupsQuery = await db
      .select({
        patientId: orders.patientId,
        vaccineName: orders.vaccineName,
        orderDate: sql<string>`DATE(${orders.orderDate})`,
        count: count(),
      })
      .from(orders)
      .groupBy(orders.patientId, orders.vaccineName, sql`DATE(${orders.orderDate})`)
      .having(sql`COUNT(*) > 1`);

    if (duplicateGroupsQuery.length === 0) {
      return {
        duplicatesFound: 0,
        duplicatesRemoved: 0,
        ordersKept: 0,
        details: []
      };
    }

    const details: Array<{
      patientId: string;
      vaccineName: string;
      orderDate: string;
      duplicateCount: number;
      removedIds: string[];
      keptId: string;
    }> = [];

    let totalRemoved = 0;

    // Step 2: For each duplicate group, prioritize keeping order with NDC
    for (const group of duplicateGroupsQuery) {
      // Get all orders in this duplicate group
      const duplicateOrders = await db
        .select()
        .from(orders)
        .where(
          and(
            eq(orders.patientId, group.patientId),
            eq(orders.vaccineName, group.vaccineName),
            sql`DATE(${orders.orderDate}) = ${group.orderDate}`
          )
        );

      if (duplicateOrders.length <= 1) continue;

      // Sort in JavaScript: prioritize NDC first, then most recent date
      const sortedOrders = duplicateOrders.sort((a, b) => {
        const aHasNDC = a.ndc && a.ndc.trim() !== '';
        const bHasNDC = b.ndc && b.ndc.trim() !== '';
        
        // If one has NDC and the other doesn't, prefer the one with NDC
        if (aHasNDC && !bHasNDC) return -1;
        if (!aHasNDC && bHasNDC) return 1;
        
        // If both have NDC or both don't, prefer most recent orderDate
        return new Date(b.orderDate).getTime() - new Date(a.orderDate).getTime();
      });

      // Keep the first one (has NDC if any exist, otherwise most recent)
      const keptOrder = sortedOrders[0];
      
      // Delete all others except the kept one
      const ordersToDelete = sortedOrders.slice(1);
      const idsToDelete = ordersToDelete.map(o => o.id);

      // Delete duplicates (first delete related data, then the orders)
      for (const orderId of idsToDelete) {
        // Delete related scan logs first
        await db.delete(scanLogs).where(eq(scanLogs.orderId, orderId));
        // Delete related notifications
        await db.delete(systemNotifications).where(eq(systemNotifications.orderId, orderId));
        // Then delete the order
        await db.delete(orders).where(eq(orders.id, orderId));
        totalRemoved++;
      }

      details.push({
        patientId: group.patientId,
        vaccineName: group.vaccineName,
        orderDate: group.orderDate,
        duplicateCount: duplicateOrders.length,
        removedIds: idsToDelete,
        keptId: keptOrder.id
      });
    }

    // Create audit log
    if (totalRemoved > 0 && userId) {
      await this.createAuditLog({
        action: 'cleanup_duplicate_orders',
        userId: userId,
        entityType: 'orders',
        changes: JSON.stringify({ 
          duplicatesRemoved: totalRemoved,
          ordersKept: duplicateGroupsQuery.length,
          detailsCount: details.length
        }),
        ipAddress: null,
      });
    }

    return {
      duplicatesFound: duplicateGroupsQuery.reduce((sum, g) => sum + (Number(g.count) || 0), 0),
      duplicatesRemoved: totalRemoved,
      ordersKept: duplicateGroupsQuery.length,
      details
    };
  }

  // Admin cleanup method: Remove orders without patient names
  // IMPORTANT: This method EXCLUDES external orders (sf-*) to prevent data loss
  // External orders from Snowflake may temporarily lack patient names during sync
  async cleanupOrdersWithoutNames(): Promise<{
    ordersRemoved: number;
    removedIds: string[];
    skippedExternalOrders: number;
  }> {
    // Find all orders without patient names (both first and last name are null or empty)
    // EXCLUDE external orders (those starting with 'sf-') to prevent data loss
    const ordersWithoutNames = await db
      .select()
      .from(orders)
      .where(
        and(
          or(
            isNull(orders.lastName),
            eq(orders.lastName, '')
          ),
          or(
            isNull(orders.firstName),
            eq(orders.firstName, '')
          ),
          // CRITICAL: Exclude external orders (sf-*) - they sync names separately
          not(sql`${orders.id} LIKE 'sf-%'`)
        )
      );

    const removedIds: string[] = [];
    let skippedExternalOrders = 0;

    // Double-check and delete each order without patient name (first delete related data)
    for (const order of ordersWithoutNames) {
      // Extra safety check - skip any sf- orders that might have slipped through
      if (order.id.startsWith('sf-')) {
        skippedExternalOrders++;
        console.log(`[CLEANUP] Skipping external order: ${order.id}`);
        continue;
      }
      
      // Delete related scan logs first
      await db.delete(scanLogs).where(eq(scanLogs.orderId, order.id));
      // Delete related notifications
      await db.delete(systemNotifications).where(eq(systemNotifications.orderId, order.id));
      // Then delete the order
      await db.delete(orders).where(eq(orders.id, order.id));
      removedIds.push(order.id);
    }

    console.log(`[CLEANUP] Removed ${removedIds.length} orders without patient names, skipped ${skippedExternalOrders} external orders`);

    return {
      ordersRemoved: removedIds.length,
      removedIds,
      skippedExternalOrders
    };
  }

  // ===== CARE MANAGER METHODS =====

  // Sync patients from Snowflake with batch upsert
  async syncSnowflakePatients(): Promise<{ patientsUpdated: number; skippedCount: number; lastSyncStatus: string; lastSyncMessage: string }> {
    try {
      // Import snowflakeClient dynamically to avoid circular dependency
      const { snowflakeClient } = await import('./snowflake-client');
      
      // Fetch patients from Snowflake
      const { patients, skippedCount } = await snowflakeClient.fetchPatients();
      
      if (patients.length === 0) {
        return {
          patientsUpdated: 0,
          skippedCount,
          lastSyncStatus: 'success',
          lastSyncMessage: 'No patients to sync'
        };
      }

      const CHUNK_SIZE = 500;
      let totalAffected = 0;

      // Process in chunks to respect parameter limits
      for (let i = 0; i < patients.length; i += CHUNK_SIZE) {
        const chunk = patients.slice(i, i + CHUNK_SIZE);
        
        // Perform bulk insert with conflict resolution for entire chunk
        await db.transaction(async (tx) => {
          const result = await tx
            .insert(snowflakePatients)
            .values(chunk)
            .onConflictDoUpdate({
              target: snowflakePatients.id,
              set: {
                lastName: sql`excluded.lastname`,
                firstName: sql`excluded.firstname`,
                dob: sql`excluded.dob`,
                gender: sql`excluded.gender`,
                address: sql`excluded.address`,
                mobilePhone: sql`excluded.mobilephone`,
                email: sql`excluded.email`,
                diagnosisType: sql`excluded.diagnosis_type`,
                insurancePrimary: sql`excluded.insurance_primary`,
                insurancePrimaryIssuedate: sql`excluded.insurance_primary_issuedate`,
                insurancePrimaryExpirationdate: sql`excluded.insurance_primary_expirationdate`,
                insuranceSecondary: sql`excluded.insurance_secondary`,
                insuranceSecondaryIssuedate: sql`excluded.insurance_secondary_issuedate`,
                insuranceSecondaryExpirationdate: sql`excluded.insurance_secondary_expirationdate`,
                lastVisitDate: sql`excluded.last_visit_date`,
                lastVisitType: sql`excluded.last_visit_type`,
                lastVisitProvider: sql`excluded.last_visit_provider`,
                nextVisitDate: sql`excluded.next_visit_date`,
                nextVisitType: sql`excluded.next_visit_type`,
                nextVisitProvider: sql`excluded.next_visit_provider`,
                lastAdministered: sql`excluded.last_administered`,
                monthsBetweenVisits: sql`excluded.months_between_visits`,
                targetDateBetweenVisits: sql`excluded.target_date_between_visits`,
                lastMedName: sql`excluded.last_med_name`,
                lastMedPrescriber: sql`excluded.last_med_prescriber`,
                lastMedCreatedBy: sql`excluded.last_med_created_by`,
                lastMedAdministeredExpirationDate: sql`excluded.last_med_administered_expiration_date`,
                lastChartalertNote: sql`excluded.last_chartalert_note`,
                lastChartalertCreatedDateTime: sql`excluded.last_chartalert_created_datetime`,
                syncedAt: sql`CURRENT_TIMESTAMP`,
              },
            })
            .returning();
          
          totalAffected += result.length;
        });
      }

      console.log(`Synced ${totalAffected} patients from Snowflake (actual affected rows, ${skippedCount} skipped)`);
      
      return {
        patientsUpdated: totalAffected,
        skippedCount,
        lastSyncStatus: 'success',
        lastSyncMessage: `Successfully synced ${totalAffected} patients${skippedCount > 0 ? ` (${skippedCount} skipped due to missing data)` : ''}`
      };
    } catch (error: any) {
      console.error('Error syncing Snowflake patients:', error);
      return {
        patientsUpdated: 0,
        skippedCount: 0,
        lastSyncStatus: 'error',
        lastSyncMessage: `Sync failed: ${error.message || 'Unknown error'}`
      };
    }
  }

  // Get Snowflake patients with optional filtering
  async getSnowflakePatients(filter?: { 
    blisscareOnly?: boolean;
    insurancePrimary?: string;
    diagnosisType?: string;
  }): Promise<SnowflakePatient[]> {
    // Use raw SQL with correct column names (from schema)
    let query = 'SELECT * FROM snowflake_patients';
    const conditions: string[] = [];
    
    if (filter?.blisscareOnly) {
      conditions.push("LOWER(insurance_primary) = LOWER('BLISS CARES PROGRAM')");
      if (filter.diagnosisType) {
        conditions.push(`diagnosis_type = '${filter.diagnosisType}'`);
      }
    } else if (filter?.insurancePrimary) {
      conditions.push(`insurance_primary = '${filter.insurancePrimary}'`);
      if (filter.diagnosisType) {
        conditions.push(`diagnosis_type = '${filter.diagnosisType}'`);
      }
    } else if (filter?.diagnosisType) {
      conditions.push(`diagnosis_type = '${filter.diagnosisType}'`);
    }
    
    if (conditions.length > 0) {
      query += ' WHERE ' + conditions.join(' AND ');
    }
    
    query += ' ORDER BY lastname, firstname';
    
    const result = await db.execute(sql.raw(query));
    
    // Map DB columns (snake_case) to TypeScript properties (camelCase)
    return result.rows.map((row: any) => ({
      id: row.id,
      lastName: row.lastname,
      firstName: row.firstname,
      dob: row.dob,
      gender: row.gender,
      address: row.address,
      mobilePhone: row.mobilephone,
      email: row.email,
      diagnosisType: row.diagnosis_type,
      insurancePrimary: row.insurance_primary,
      insurancePrimaryIssuedate: row.insurance_primary_issuedate,
      insurancePrimaryExpirationdate: row.insurance_primary_expirationdate,
      insuranceSecondary: row.insurance_secondary,
      insuranceSecondaryIssuedate: row.insurance_secondary_issuedate,
      insuranceSecondaryExpirationdate: row.insurance_secondary_expirationdate,
      lastVisitDate: row.last_visit_date,
      lastVisitType: row.last_visit_type,
      lastVisitProvider: row.last_visit_provider,
      nextVisitDate: row.next_visit_date,
      nextVisitType: row.next_visit_type,
      nextVisitProvider: row.next_visit_provider,
      lastAdministered: row.last_administered,
      monthsBetweenVisits: row.months_between_visits,
      targetDateBetweenVisits: row.target_date_between_visits,
      lastMedName: row.last_med_name,
      lastMedPrescriber: row.last_med_prescriber,
      lastMedCreatedBy: row.last_med_created_by,
      lastMedAdministeredExpirationDate: row.last_med_administered_expiration_date,
      lastChartalertNote: row.last_chartalert_note,
      lastChartalertCreatedDateTime: row.last_chartalert_created_datetime,
      syncedAt: row.synced_at,
    }));
  }

  // Get single Snowflake patient by ID
  async getSnowflakePatient(id: string): Promise<SnowflakePatient | null> {
    const result = await db
      .select()
      .from(snowflakePatients)
      .where(eq(snowflakePatients.id, id))
      .limit(1);

    return result[0] || null;
  }

  // Get Snowflake patients with their orders (deduplicated, one patient per row)
  async getSnowflakePatientsWithOrders(): Promise<Array<SnowflakePatient & { orders: Order[], lastAdministered?: string | null, lastActionDate?: string | null, lastActionBy?: string | null, lastActionType?: string | null, isUrgent?: boolean, lastChartalertNote?: string | null, lastChartalertCreatedDateTime?: Date | null }>> {
    // INNER join to only get patients WITH orders (medications) that have NDC assigned
    // ONLY BLISSCARE PROGRAM patients (insurancePrimary = 'BLISS CARES PROGRAM')
    // ONLY orders with NDC assigned (ndc IS NOT NULL AND ndc != '')
    const results = await db
      .select({
        patient: snowflakePatients,
        order: orders
      })
      .from(snowflakePatients)
      .innerJoin(orders, eq(snowflakePatients.id, orders.patientId))
      .where(
        and(
          eq(snowflakePatients.insurancePrimary, 'BLISS CARES PROGRAM'),
          isNotNull(orders.ndc),
          ne(orders.ndc, '')
        )
      )
      .orderBy(snowflakePatients.lastName);

    // Group orders by patient (deduplicate patients, aggregate orders)
    // lastAdministered is now read directly from the local database (synced from Snowflake hourly)
    const patientMap = new Map<string, SnowflakePatient & { orders: Order[], lastAdministered?: string | null, lastActionDate?: string | null, lastActionBy?: string | null, lastActionType?: string | null, isUrgent?: boolean, lastChartalertNote?: string | null, lastChartalertCreatedDateTime?: Date | null }>();
    for (const row of results) {
      const patientId = row.patient.id;
      if (!patientMap.has(patientId)) {
        patientMap.set(patientId, {
          ...row.patient,
          orders: [],
          lastAdministered: row.patient.lastAdministered?.toISOString() || null,
          lastActionDate: null,
          lastActionBy: null,
          lastActionType: null,
          isUrgent: false
        });
      }
      // With INNER JOIN, row.order is always present
      patientMap.get(patientId)!.orders.push(row.order);
    }

    // Get last action for each patient with user info
    const patientIds = Array.from(patientMap.keys());
    if (patientIds.length > 0) {
      // Use a subquery with ROW_NUMBER to get only the latest action per patient (more efficient)
      const lastActionsSubquery = db
        .select({
          patientId: careManagerActions.patientId,
          actionType: careManagerActions.actionType,
          createdAt: careManagerActions.createdAt,
          createdBy: careManagerActions.createdBy,
          rowNum: sql<number>`ROW_NUMBER() OVER (PARTITION BY ${careManagerActions.patientId} ORDER BY ${careManagerActions.createdAt} DESC)`.as('row_num')
        })
        .from(careManagerActions)
        .where(inArray(careManagerActions.patientId, patientIds))
        .as('latest_actions');

      const lastActions = await db
        .select({
          patientId: lastActionsSubquery.patientId,
          actionType: lastActionsSubquery.actionType,
          createdAt: lastActionsSubquery.createdAt,
          userName: users.username
        })
        .from(lastActionsSubquery)
        .leftJoin(users, eq(lastActionsSubquery.createdBy, users.id))
        .where(eq(lastActionsSubquery.rowNum, 1));

      // Add action info to patients
      for (const action of lastActions) {
        const patient = patientMap.get(action.patientId);
        if (patient) {
          patient.lastActionDate = action.createdAt.toISOString();
          patient.lastActionBy = action.userName;
          patient.lastActionType = action.actionType;
          // Mark as urgent if last action is appointment_scheduled or follow_up_needed
          patient.isUrgent = action.actionType === 'appointment_scheduled' || action.actionType === 'follow_up_needed';
        }
      }
    }

    return Array.from(patientMap.values());
  }

  // Create a Care Manager action
  async createCareManagerAction(action: InsertCareManagerAction): Promise<CareManagerAction> {
    const result = await db
      .insert(careManagerActions)
      .values(action)
      .returning();

    return result[0];
  }

  // Get Care Manager actions for a patient
  async getCareManagerActions(patientId: string): Promise<CareManagerAction[]> {
    return await db
      .select()
      .from(careManagerActions)
      .where(eq(careManagerActions.patientId, patientId))
      .orderBy(desc(careManagerActions.createdAt));
  }

  // Get all Care Manager actions (all patients)
  async getAllCareManagerActions(): Promise<CareManagerAction[]> {
    return await db
      .select()
      .from(careManagerActions)
      .orderBy(desc(careManagerActions.createdAt));
  }

  // Get sync state (singleton)
  async getSyncState(): Promise<CareManagerSyncState | null> {
    const result = await db
      .select()
      .from(careManagerSyncState)
      .where(eq(careManagerSyncState.id, 'singleton'))
      .limit(1);

    return result[0] || null;
  }

  // Update sync state (upsert singleton with transaction for atomicity)
  async updateSyncState(state: InsertCareManagerSyncState): Promise<CareManagerSyncState> {
    return await db.transaction(async (tx) => {
      const result = await tx
        .insert(careManagerSyncState)
        .values({
          id: 'singleton',
          ...state,
        })
        .onConflictDoUpdate({
          target: careManagerSyncState.id,
          set: {
            lastSyncAt: state.lastSyncAt,
            lastSyncStatus: state.lastSyncStatus,
            lastSyncMessage: state.lastSyncMessage,
            patientsUpdated: state.patientsUpdated,
            updatedAt: sql`CURRENT_TIMESTAMP`,
          },
        })
        .returning();

      return result[0];
    });
  }

  // Cash Pay Billing methods
  async syncBillingCashPayData(): Promise<{ recordsProcessed: number; newRecordsCreated: number; existingRecordsUpdated: number; recordsDeleted: number; recordsSkipped: number; claimsWithoutTransaction: string[] }> {
    try {
      const billingData = await snowflakeClient.fetchBillingCashPayData();
      let newRecordsCreated = 0;
      let existingRecordsUpdated = 0;
      let recordsDeleted = 0;
      let recordsSkipped = 0;
      const claimsWithoutTransaction: string[] = [];

      // STEP 1: DELETE records without initials ONLY for September and October
      // These are records that haven't been worked on by staff
      // Only applies to months 09 (September) and 10 (October)
      const recordsToDelete = await db
        .select({ id: cashPay.id, patientId: cashPay.patientId, claimNumber: cashPay.claimNumber, appointmentDate: cashPay.appointmentDate })
        .from(cashPay)
        .where(
          and(
            or(
              isNull(cashPay.initials),
              eq(cashPay.initials, '')
            ),
            // Filter for September (09) or October (10) based on appointmentDate
            sql`(EXTRACT(MONTH FROM ${cashPay.appointmentDate}) = 9 OR EXTRACT(MONTH FROM ${cashPay.appointmentDate}) = 10)`
          )
        );
      
      if (recordsToDelete.length > 0) {
        const idsToDelete = recordsToDelete.map(r => r.id);
        console.log(`[SYNC] Deleting ${recordsToDelete.length} records without initials (September/October only):`, 
          recordsToDelete.slice(0, 5).map(r => `patient ${r.patientId}, claim ${r.claimNumber}`).join(', '));
        
        // Delete associated claims first (foreign key constraint)
        await db
          .delete(cashPayClaims)
          .where(sql`${cashPayClaims.cashPayId} IN (${sql.join(idsToDelete.map(id => sql`${id}`), sql`, `)})`);
        
        // Delete associated history entries
        await db
          .delete(cashPayHistory)
          .where(sql`${cashPayHistory.cashPayId} IN (${sql.join(idsToDelete.map(id => sql`${id}`), sql`, `)})`);
        
        // Now delete the parent records
        await db
          .delete(cashPay)
          .where(sql`${cashPay.id} IN (${sql.join(idsToDelete.map(id => sql`${id}`), sql`, `)})`);
        
        recordsDeleted = recordsToDelete.length;
        console.log(`[SYNC] Deleted ${recordsDeleted} records without initials for September/October (and their claims/history)`);
      }

      // STEP 2: Group records by (patientId + claimNumber) to handle claims
      // Include ALL claims, even those without TRANSACTION OUT
      const recordGroups = new Map<string, typeof billingData>();
      for (const record of billingData) {
        // Skip BLISS CARES PROGRAM insurance records (they have separate handling)
        if (record.insurance === 'BLISS CARES PROGRAM') {
          console.log(`[SYNC] Skipping BLISS CARES PROGRAM record: patient ${record.patientId}`);
          recordsSkipped++;
          continue;
        }

        // Must have a claim number
        if (!record.claimNumber || record.claimNumber.trim() === '') {
          console.log(`[SYNC] Skipping record without claim number: patient ${record.patientId}`);
          recordsSkipped++;
          continue;
        }

        // Check if claim has TRANSACTION OUT data
        const totalDebt = (parseFloat(record.copay?.toString() || '0') || 0) +
                         (parseFloat(record.deductible?.toString() || '0') || 0) +
                         (parseFloat(record.coinsurance?.toString() || '0') || 0);
        const hasAmount = Math.abs(parseFloat(record.amount?.toString() || '0') || 0) > 0;
        const hasTransactionOut = totalDebt > 0 || hasAmount;
        
        // Track claims without TRANSACTION OUT for notification
        if (!hasTransactionOut) {
          claimsWithoutTransaction.push(`Claim ${record.claimNumber} (Patient ${record.patientId})`);
          console.log(`[SYNC] Claim ${record.claimNumber} has no TRANSACTION OUT - will add with notification`);
        }

        // appointmentDate MUST be a normalized string (YYYY-MM-DDT12:00:00) from snowflakeClient
        if (typeof record.appointmentDate !== 'string') {
          console.error(`Invalid appointmentDate type for patient ${record.patientId}:`, typeof record.appointmentDate);
          throw new Error(`appointmentDate must be a string, got ${typeof record.appointmentDate}`);
        }
        
        // Group by patientId + claimNumber (more precise than date)
        const key = `${record.patientId}_${record.claimNumber}`;
        if (!recordGroups.has(key)) {
          recordGroups.set(key, []);
        }
        recordGroups.get(key)!.push(record);
      }

      // Process each group (one cash_pay record, multiple cash_pay_claims)
      for (const [key, claims] of recordGroups.entries()) {
        const firstClaim = claims[0];

        // Debug logging for specific patients
        if (firstClaim.patientId === '10288' || firstClaim.patientId === '3794' || firstClaim.patientId === '10524') {
          console.log(`[DEBUG SYNC] Patient ${firstClaim.patientId} sync data:`, JSON.stringify(claims, null, 2));
        }

        // appointmentDate MUST be a normalized string (YYYY-MM-DDT12:00:00) from snowflakeClient
        if (typeof firstClaim.appointmentDate !== 'string') {
          console.error(`Invalid appointmentDate type for patient ${firstClaim.patientId}:`, typeof firstClaim.appointmentDate);
          throw new Error(`appointmentDate must be a string, got ${typeof firstClaim.appointmentDate}`);
        }
        const claimDateOnly = firstClaim.appointmentDate.split('T')[0];

        // STEP 3: Check if record already exists by claimNumber
        let existing: typeof cashPay.$inferSelect[] = [];
        
        // Match by claimNumber + patientId (most precise match)
        existing = await db
          .select()
          .from(cashPay)
          .where(
            and(
              eq(cashPay.patientId, firstClaim.patientId),
              eq(cashPay.claimNumber, firstClaim.claimNumber)
            )
          )
          .limit(1);

        // Update existing records OR create new ones from Snowflake
        if (existing.length > 0) {
          const existingRecord = existing[0];
          const cashPayId = existingRecord.id;
          
          // Check if record has initials (protected)
          const isProtected = existingRecord.initials && existingRecord.initials.trim() !== '';
          
          if (isProtected) {
            console.log(`[SYNC] PROTECTED record for patient ${firstClaim.patientId}, claim ${existingRecord.claimNumber} - initials: ${existingRecord.initials} - will add claims but NOT update main record`);
          } else {
            console.log(`[SYNC] Updating record for patient ${firstClaim.patientId}, claim ${firstClaim.claimNumber} (no initials - allowed to update)`);
          }

          // Use transaction to ensure atomicity and prevent race conditions
          await db.transaction(async (tx) => {
            // Lock the parent record to prevent concurrent updates
            await tx
              .select()
              .from(cashPay)
              .where(eq(cashPay.id, cashPayId))
              .for('update');

            // Delete existing claims for this record (will be replaced with Snowflake data)
            await tx
              .delete(cashPayClaims)
              .where(eq(cashPayClaims.cashPayId, cashPayId));

            // Check if there are existing claims to preserve selection
            const existingClaimsCount = await tx
              .select({ count: count() })
              .from(cashPayClaims)
              .where(eq(cashPayClaims.cashPayId, cashPayId));
            
            const hadNoClaims = existingClaimsCount[0].count === 0;

            // Insert claims in their original order
            for (let i = 0; i < claims.length; i++) {
              const claim = claims[i];
              
              // Parse eobReceived date if present
              let eobReceivedDate: Date | null = null;
              if (claim.eobReceived) {
                try {
                  if (typeof claim.eobReceived === 'string') {
                    const datePart = claim.eobReceived.split('T')[0];
                    const [year, month, day] = datePart.split('-').map(Number);
                    eobReceivedDate = new Date(year, month - 1, day, 12, 0, 0);
                  } else {
                    eobReceivedDate = new Date(claim.eobReceived);
                  }
                } catch (error) {
                  console.error('Error parsing eobReceived date:', error, claim.eobReceived);
                }
              }
              
              await tx.insert(cashPayClaims).values({
                cashPayId,
                claimId: claim.claimNumber || `NO_CLAIM_${i}`, // Handle null claim numbers
                eobBalance: claim.amount?.toString(),
                copay: claim.copay?.toString(),
                deductible: claim.deductible?.toString(),
                coinsurance: claim.coinsurance?.toString(),
                paymentTotal: claim.paymentTotal?.toString(),
                paymentCount: claim.paymentCount,
                transactionType: claim.transactionType,
                transactionReason: claim.typeDuplicated,
                amountDuplicated: claim.amountDuplicated?.toString(),
                typeDuplicated: claim.typeDuplicated,
                eobReceivedDate: eobReceivedDate,
                isSelected: i === 0, // First claim is selected
              });
            }

            // Fetch the selected claim with deterministic ordering
            const [selectedClaim] = await tx
              .select()
              .from(cashPayClaims)
              .where(
                and(
                  eq(cashPayClaims.cashPayId, cashPayId),
                  eq(cashPayClaims.isSelected, true)
                )
              )
              .orderBy(cashPayClaims.createdAt) // Deterministic ordering
              .limit(1);

            if (!selectedClaim) {
              throw new Error(`No selected claim found for cashPayId ${cashPayId} after insertion`);
            }

            // PROTECTION: Only update main record if NOT protected (no initials)
            if (!isProtected) {
              // Update cash_pay record with data from the SELECTED claim
              await tx
                .update(cashPay)
                .set({
                  copay: selectedClaim.copay,
                  deductible: selectedClaim.deductible,
                  coinsurance: selectedClaim.coinsurance,
                  claimNumber: selectedClaim.claimId,
                  eobReceived: selectedClaim.eobReceivedDate,
                  amount: selectedClaim.eobBalance,
                  typeDuplicated: selectedClaim.typeDuplicated,
                  amountDuplicated: selectedClaim.amountDuplicated,
                  paymentTotal: selectedClaim.paymentTotal,
                  paymentCount: selectedClaim.paymentCount,
                  snowflakeSyncedAt: new Date(),
                  updatedAt: new Date(),
                })
                .where(eq(cashPay.id, cashPayId));
            } else {
              // Only update snowflakeSyncedAt for protected records
              await tx
                .update(cashPay)
                .set({
                  snowflakeSyncedAt: new Date(),
                })
                .where(eq(cashPay.id, cashPayId));
            }

            // Verify exactly one claim is selected
            const selectedCount = await tx
              .select({ count: count() })
              .from(cashPayClaims)
              .where(
                and(
                  eq(cashPayClaims.cashPayId, cashPayId),
                  eq(cashPayClaims.isSelected, true)
                )
              );

            if (selectedCount[0].count !== 1) {
              throw new Error(`Consistency violation: ${selectedCount[0].count} claims selected for cashPayId ${cashPayId}, expected exactly 1`);
            }
          });
          
          if (isProtected) {
            recordsSkipped++; // Count as skipped (main record not updated, only claims added)
          } else {
            existingRecordsUpdated++;
          }
        } else {
          // Create new cash_pay record from Snowflake data
          console.log(`[SYNC] Creating new record for patient ${firstClaim.patientId}, claim ${firstClaim.claimNumber}, date ${claimDateOnly}`);
          
          // Parse appointment date
          const datePart = firstClaim.appointmentDate.split('T')[0];
          const [year, month, day] = datePart.split('-').map(Number);
          const appointmentDateObj = new Date(year, month - 1, day, 12, 0, 0);
          
          // Extract month-year for grouping
          const monthYear = `${year}-${String(month).padStart(2, '0')}`;
          
          // Calculate balance from first claim
          const copay = parseFloat(firstClaim.copay || '0');
          const deductible = parseFloat(firstClaim.deductible || '0');
          const coinsurance = parseFloat(firstClaim.coinsurance || '0');
          const allowance = 150; // Default allowance
          const totalDebt = copay + deductible + coinsurance;
          const balance = Math.max(0, allowance - totalDebt);
          
          // Create the cash_pay record
          const [newRecord] = await db
            .insert(cashPay)
            .values({
              patientId: firstClaim.patientId,
              patientFirstName: firstClaim.patientFirstName || '',
              patientLastName: firstClaim.patientLastName || '',
              appointmentDate: appointmentDateObj,
              appointmentType: firstClaim.appointmentType || '',
              provider: firstClaim.provider || '',
              insurance: firstClaim.insurance || '',
              copay: firstClaim.copay || '0.00',
              deductible: firstClaim.deductible || '0.00',
              coinsurance: firstClaim.coinsurance || '0.00',
              allowance: '150.00',
              balance: balance.toFixed(2),
              claimNumber: firstClaim.claimNumber || '',
              amount: firstClaim.amount || '0.00',
              typeDuplicated: firstClaim.typeDuplicated || '',
              amountDuplicated: firstClaim.amountDuplicated || '0.00',
              paymentTotal: firstClaim.paymentTotal || '0.00',
              paymentCount: firstClaim.paymentCount || 0,
              monthYear,
              visitCount: 1,
              status: 'pending',
              snowflakeSyncedAt: new Date(),
            })
            .returning();
          
          // Insert all claims for this record
          for (let i = 0; i < claims.length; i++) {
            const claim = claims[i];
            
            let eobReceivedDate: Date | null = null;
            if (claim.eobReceived) {
              try {
                if (typeof claim.eobReceived === 'string') {
                  const eobDatePart = claim.eobReceived.split('T')[0];
                  const [eobYear, eobMonth, eobDay] = eobDatePart.split('-').map(Number);
                  eobReceivedDate = new Date(eobYear, eobMonth - 1, eobDay, 12, 0, 0);
                } else {
                  eobReceivedDate = new Date(claim.eobReceived);
                }
              } catch (error) {
                console.error('Error parsing eobReceived date:', error, claim.eobReceived);
              }
            }
            
            await db.insert(cashPayClaims).values({
              cashPayId: newRecord.id,
              claimId: claim.claimNumber || `NO_CLAIM_${i}`,
              eobBalance: claim.amount?.toString(),
              copay: claim.copay?.toString(),
              deductible: claim.deductible?.toString(),
              coinsurance: claim.coinsurance?.toString(),
              paymentTotal: claim.paymentTotal?.toString(),
              paymentCount: claim.paymentCount,
              transactionType: claim.transactionType,
              transactionReason: claim.typeDuplicated,
              amountDuplicated: claim.amountDuplicated?.toString(),
              typeDuplicated: claim.typeDuplicated,
              eobReceivedDate: eobReceivedDate,
              isSelected: i === 0, // First claim is selected
            });
          }
          
          newRecordsCreated++;
        }
      }

      // After syncing, recalculate monthly allowance cascade for all affected months
      console.log('[SYNC] Running monthly allowance cascade recalculation...');
      const cascadeResult = await this.recalculateMonthlyAllowanceCascade();
      console.log(`[SYNC] Allowance cascade updated ${cascadeResult.recordsUpdated} records`);

      // Log claims without TRANSACTION OUT
      if (claimsWithoutTransaction.length > 0) {
        console.log(`[SYNC] Claims without TRANSACTION OUT (${claimsWithoutTransaction.length}):`, claimsWithoutTransaction.slice(0, 10).join(', '));
      }

      return {
        recordsProcessed: billingData.length,
        newRecordsCreated,
        existingRecordsUpdated,
        recordsDeleted,
        recordsSkipped,
        claimsWithoutTransaction,
      };
    } catch (error) {
      console.error('Error syncing billing cash-pay data:', error);
      throw error;
    }
  }

  async getCashPayRecords(monthYear?: string): Promise<CashPay[]> {
    if (monthYear) {
      return await db
        .select()
        .from(cashPay)
        .where(eq(cashPay.monthYear, monthYear))
        .orderBy(asc(cashPay.appointmentDate));
    }
    return await db
      .select()
      .from(cashPay)
      .orderBy(asc(cashPay.appointmentDate));
  }

  async getCashPayRecord(id: string): Promise<CashPay | undefined> {
    const [record] = await db
      .select()
      .from(cashPay)
      .where(eq(cashPay.id, id))
      .limit(1);
    return record || undefined;
  }

  async deleteCashPayRecord(id: string, userId?: string): Promise<{ success: boolean; deletedRecord?: CashPay }> {
    // First get the record to return it
    const record = await this.getCashPayRecord(id);
    if (!record) {
      return { success: false };
    }

    // Delete associated claims first (foreign key constraint)
    await db
      .delete(cashPayClaims)
      .where(eq(cashPayClaims.cashPayId, id));

    // Delete associated history entries
    await db
      .delete(cashPayHistory)
      .where(eq(cashPayHistory.cashPayId, id));

    // Delete the main record
    await db
      .delete(cashPay)
      .where(eq(cashPay.id, id));

    console.log(`[DELETE] Cash pay record ${id} deleted by user ${userId || 'unknown'}`);
    
    return { success: true, deletedRecord: record };
  }

  // Delete all cash-pay records without initials for a specific month
  async deleteRecordsWithoutInitialsByMonth(month: number, year: number, userId?: string): Promise<{ deletedCount: number; deletedRecords: Array<{ id: string; patientId: string; patientName: string | null; claimNumber: string | null }> }> {
    try {
      // Validate month (1-12)
      if (month < 1 || month > 12) {
        throw new Error(`Invalid month: ${month}. Must be 1-12.`);
      }

      // Find all records without initials for the specified month
      const recordsToDelete = await db
        .select({ 
          id: cashPay.id, 
          patientId: cashPay.patientId, 
          patientFirstName: cashPay.patientFirstName,
          patientLastName: cashPay.patientLastName,
          claimNumber: cashPay.claimNumber,
          appointmentDate: cashPay.appointmentDate 
        })
        .from(cashPay)
        .where(
          and(
            or(
              isNull(cashPay.initials),
              eq(cashPay.initials, '')
            ),
            sql`EXTRACT(MONTH FROM ${cashPay.appointmentDate}) = ${month}`,
            sql`EXTRACT(YEAR FROM ${cashPay.appointmentDate}) = ${year}`
          )
        );

      if (recordsToDelete.length === 0) {
        console.log(`[DELETE BY MONTH] No records without initials found for ${month}/${year}`);
        return { deletedCount: 0, deletedRecords: [] };
      }

      const idsToDelete = recordsToDelete.map(r => r.id);
      console.log(`[DELETE BY MONTH] Deleting ${recordsToDelete.length} records without initials for ${month}/${year}:`, 
        recordsToDelete.slice(0, 5).map(r => `patient ${r.patientId}, claim ${r.claimNumber}`).join(', '));

      // Delete associated claims first (foreign key constraint)
      await db
        .delete(cashPayClaims)
        .where(sql`${cashPayClaims.cashPayId} IN (${sql.join(idsToDelete.map(id => sql`${id}`), sql`, `)})`);

      // Delete associated history entries
      await db
        .delete(cashPayHistory)
        .where(sql`${cashPayHistory.cashPayId} IN (${sql.join(idsToDelete.map(id => sql`${id}`), sql`, `)})`);

      // Now delete the parent records
      await db
        .delete(cashPay)
        .where(sql`${cashPay.id} IN (${sql.join(idsToDelete.map(id => sql`${id}`), sql`, `)})`);

      console.log(`[DELETE BY MONTH] Successfully deleted ${recordsToDelete.length} records for ${month}/${year} by user ${userId || 'unknown'}`);

      return { 
        deletedCount: recordsToDelete.length, 
        deletedRecords: recordsToDelete.map(r => ({
          id: r.id,
          patientId: r.patientId,
          patientName: [r.patientFirstName, r.patientLastName].filter(Boolean).join(' ') || null,
          claimNumber: r.claimNumber
        }))
      };
    } catch (error) {
      console.error(`[DELETE BY MONTH] Error deleting records for ${month}/${year}:`, error);
      throw error;
    }
  }

  // Manually assign a Snowflake claim to a cash-pay record
  async assignClaimToCashPay(
    recordId: string, 
    claimData: {
      claimId: string;
      claimServiceDate: string;
      copay: number | null;
      deductible: number | null;
      coinsurance: number | null;
      amount: number | null;
    }, 
    userId?: string
  ): Promise<CashPay> {
    try {
      // Get the existing record
      const existingRecord = await db
        .select()
        .from(cashPay)
        .where(eq(cashPay.id, recordId))
        .limit(1);

      if (existingRecord.length === 0) {
        throw new Error(`Cash-pay record ${recordId} not found`);
      }

      const record = existingRecord[0];
      const oldClaimNumber = record.claimNumber;

      // Calculate new totals
      const copay = claimData.copay?.toString() || null;
      const deductible = claimData.deductible?.toString() || null;
      const coinsurance = claimData.coinsurance?.toString() || null;
      const amount = claimData.amount?.toString() || null;

      // First, unselect any previously selected claims for this record
      await db
        .update(cashPayClaims)
        .set({ isSelected: false })
        .where(eq(cashPayClaims.cashPayId, recordId));

      // Check if this claim already exists for this record
      const existingClaim = await db
        .select()
        .from(cashPayClaims)
        .where(and(
          eq(cashPayClaims.cashPayId, recordId),
          eq(cashPayClaims.claimId, claimData.claimId)
        ))
        .limit(1);

      if (existingClaim.length > 0) {
        // Update existing claim entry and mark as selected
        await db
          .update(cashPayClaims)
          .set({
            eobBalance: amount,
            copay: copay,
            deductible: deductible,
            coinsurance: coinsurance,
            isSelected: true,
            updatedAt: new Date(),
          })
          .where(eq(cashPayClaims.id, existingClaim[0].id));
      } else {
        // Create new claim entry in cashPayClaims table
        await db.insert(cashPayClaims).values({
          cashPayId: recordId,
          claimId: claimData.claimId,
          eobBalance: amount,
          copay: copay,
          deductible: deductible,
          coinsurance: coinsurance,
          isSelected: true,
          createdAt: new Date(),
          updatedAt: new Date(),
        });
      }

      // Update the parent record with claim data
      const [updatedRecord] = await db
        .update(cashPay)
        .set({
          claimNumber: claimData.claimId,
          copay: copay,
          deductible: deductible,
          coinsurance: coinsurance,
          amount: amount,
          missingClaim: false,
          updatedAt: new Date(),
          processedBy: userId,
        })
        .where(eq(cashPay.id, recordId))
        .returning();

      // Add history entry
      await db.insert(cashPayHistory).values({
        cashPayId: recordId,
        action: 'claim_assigned',
        description: `Claim ${claimData.claimId} manually assigned (was: ${oldClaimNumber || 'none'})`,
        performedBy: userId || 'system',
        oldValue: oldClaimNumber || null,
        newValue: claimData.claimId,
      });

      console.log(`[ASSIGN CLAIM] Claim ${claimData.claimId} assigned to record ${recordId} by user ${userId || 'unknown'}`);

      return updatedRecord;
    } catch (error) {
      console.error(`[ASSIGN CLAIM] Error assigning claim to record ${recordId}:`, error);
      throw error;
    }
  }

  async getCashPayByPatient(patientId: string): Promise<CashPay[]> {
    return await db
      .select()
      .from(cashPay)
      .where(eq(cashPay.patientId, patientId))
      .orderBy(asc(cashPay.appointmentDate));
  }

  async createCashPayRecord(data: InsertCashPay): Promise<CashPay> {
    // Convert appointmentDate string to Date object for Drizzle timestamp column
    // IMPORTANT: Parse as local date to avoid timezone offset issues
    let appointmentDateObj: Date;
    if (typeof data.appointmentDate === 'string') {
      // Extract date part (handles "YYYY-MM-DD", "YYYY-MM-DDTHH:mm:ss", or "YYYY-MM-DD HH:mm:ss")
      const datePart = data.appointmentDate.split('T')[0].split(' ')[0];
      const [year, month, day] = datePart.split('-').map(Number);
      // Create local date at noon to avoid timezone issues
      appointmentDateObj = new Date(year, month - 1, day, 12, 0, 0);
    } else {
      appointmentDateObj = data.appointmentDate as Date;
    }

    // Ensure required fields have values
    // Calculate default balance: MAX(0, Allowance - Received)
    // Represents credit remaining from allowance (never negative)
    const copay = parseFloat(data.copay || '0');
    const deductible = parseFloat(data.deductible || '0');
    const coinsurance = parseFloat(data.coinsurance || '0');
    const allowance = parseFloat(data.allowance || '150');
    const totalDebt = copay + deductible + coinsurance;
    const calculatedBalance = Math.max(0, allowance - totalDebt);
    
    const recordData = {
      ...data,
      appointmentDate: appointmentDateObj,
      // Required fields with defaults if not provided
      allowance: data.allowance ?? '150.00',
      balance: data.balance ?? calculatedBalance.toFixed(2),
      visitCount: data.visitCount ?? 1,
      status: data.status ?? 'pending',
      // Boolean flags default to false
      needsRefund: data.needsRefund ?? false,
      needsCollection: data.needsCollection ?? false,
      missingClaim: data.missingClaim ?? true, // true since manually entered payments don't have claims initially
    };

    const [record] = await db
      .insert(cashPay)
      .values(recordData)
      .returning();
    return record;
  }

  async updateCashPayRecord(id: string, updates: Partial<InsertCashPay>, userId?: string): Promise<CashPay | undefined> {
    // Clean up empty strings to null for numeric fields
    const cleanedUpdates = {
      ...updates,
      copay: updates.copay === '' ? null : updates.copay,
      deductible: updates.deductible === '' ? null : updates.deductible,
      coinsurance: updates.coinsurance === '' ? null : updates.coinsurance,
      allowance: updates.allowance === '' ? null : updates.allowance,
      balance: updates.balance === '' ? null : updates.balance,
      amount: updates.amount === '' ? null : updates.amount,
      amountDuplicated: updates.amountDuplicated === '' ? null : updates.amountDuplicated,
    };

    const [record] = await db
      .update(cashPay)
      .set({
        ...cleanedUpdates,
        updatedAt: new Date(),
        processedBy: userId,
      })
      .where(eq(cashPay.id, id))
      .returning();
    
    return record || undefined;
  }

  async createCashPayHistoryEntry(history: InsertCashPayHistory): Promise<CashPayHistory> {
    const [entry] = await db
      .insert(cashPayHistory)
      .values(history)
      .returning();
    return entry;
  }

  async getCashPayHistory(cashPayId: string): Promise<CashPayHistory[]> {
    return await db
      .select()
      .from(cashPayHistory)
      .where(eq(cashPayHistory.cashPayId, cashPayId))
      .orderBy(desc(cashPayHistory.createdAt));
  }

  async recalculateMonthlyAllowanceCascade(monthYear?: string): Promise<{ recordsUpdated: number }> {
    // Use transaction for data consistency
    return await db.transaction(async (tx) => {
      // Get all records, optionally filtered by month
      const allRecords = monthYear 
        ? await tx.select().from(cashPay).where(eq(cashPay.monthYear, monthYear)).orderBy(asc(cashPay.appointmentDate))
        : await tx.select().from(cashPay).orderBy(asc(cashPay.appointmentDate));
      
      if (allRecords.length === 0) {
        return { recordsUpdated: 0 };
      }

      // Group records by patient_id + month_year
      const patientMonthGroups = new Map<string, typeof allRecords>();
      for (const record of allRecords) {
        const key = `${record.patientId}_${record.monthYear}`;
        if (!patientMonthGroups.has(key)) {
          patientMonthGroups.set(key, []);
        }
        patientMonthGroups.get(key)!.push(record);
      }

      let recordsUpdated = 0;
      const BASE_ALLOWANCE = 150;

      // Process each patient-month group
      for (const [key, records] of patientMonthGroups.entries()) {
        // Sort by appointment date (earliest first)
        records.sort((a, b) => {
          const dateA = a.appointmentDate ? new Date(a.appointmentDate).getTime() : 0;
          const dateB = b.appointmentDate ? new Date(b.appointmentDate).getTime() : 0;
          return dateA - dateB;
        });

        let runningAllowance = BASE_ALLOWANCE; // Start with $150 for first visit

        for (let i = 0; i < records.length; i++) {
          const record = records[i];
          const visitNumber = i + 1;

          // Calculate total debt for this visit
          const copay = parseFloat(record.copay || '0');
          const deductible = parseFloat(record.deductible || '0');
          const coinsurance = parseFloat(record.coinsurance || '0');
          const totalDebt = copay + deductible + coinsurance;

          // For first visit: use $150
          // For subsequent visits: use the balance from previous visit (if positive), else 0
          const effectiveAllowance = i === 0 ? BASE_ALLOWANCE : runningAllowance;

          // Calculate balance: MAX(0, Allowance - Total Debt)
          // This is the remaining allowance credit (always >= 0)
          const newBalance = Math.max(0, effectiveAllowance - totalDebt);

          // Update the running allowance for the next visit
          // Next visit gets whatever balance is left (if positive)
          runningAllowance = newBalance > 0 ? newBalance : 0;

          // Update record only if values changed (delta update)
          const currentAllowance = parseFloat(record.allowance || '0');
          const currentBalance = parseFloat(record.balance || '0');
          const currentVisitCount = record.visitCount ?? 1;
          
          // Debug logging for visit count comparison
          const allowanceDiff = Math.abs(currentAllowance - effectiveAllowance) > 0.001;
          const balanceDiff = Math.abs(currentBalance - newBalance) > 0.001;
          const visitCountDiff = currentVisitCount !== visitNumber;
          
          if (allowanceDiff || balanceDiff || visitCountDiff) {
            console.log(`[ALLOWANCE CASCADE DEBUG] Patient ${record.patientId} Visit ${visitNumber}: currentVisitCount=${currentVisitCount}, visitNumber=${visitNumber}, diff=${visitCountDiff}`);
            
            await tx
              .update(cashPay)
              .set({
                allowance: effectiveAllowance.toFixed(2),
                balance: newBalance.toFixed(2),
                visitCount: visitNumber,
                updatedAt: new Date(),
              })
              .where(eq(cashPay.id, record.id));
            
            recordsUpdated++;
            console.log(`[ALLOWANCE CASCADE] Patient ${record.patientId}, Visit ${visitNumber}: Allowance=$${effectiveAllowance.toFixed(2)}, Debt=$${totalDebt.toFixed(2)}, Balance=$${newBalance.toFixed(2)}, VisitCount=${visitNumber}`);
          }
        }
      }

      console.log(`[ALLOWANCE CASCADE] Recalculated ${recordsUpdated} records`);
      return { recordsUpdated };
    });
  }

  // Cash Pay Claims methods
  async createCashPayClaim(claim: InsertCashPayClaim): Promise<CashPayClaim> {
    const [created] = await db
      .insert(cashPayClaims)
      .values(claim)
      .returning();
    return created;
  }

  async getCashPayClaimsByRecordId(recordId: string): Promise<CashPayClaim[]> {
    return await db
      .select()
      .from(cashPayClaims)
      .where(eq(cashPayClaims.cashPayId, recordId))
      .orderBy(cashPayClaims.claimId);
  }

  async updateCashPayClaim(id: string, updates: Partial<InsertCashPayClaim>): Promise<CashPayClaim | undefined> {
    const [updated] = await db
      .update(cashPayClaims)
      .set({
        ...updates,
        updatedAt: new Date(),
      })
      .where(eq(cashPayClaims.id, id))
      .returning();
    return updated || undefined;
  }

  async setSelectedClaim(recordId: string, claimId: string): Promise<void> {
    // Use transaction to ensure exactly one claim is selected and prevent race conditions
    await db.transaction(async (tx) => {
      // Lock the parent record to prevent concurrent updates
      await tx
        .select()
        .from(cashPay)
        .where(eq(cashPay.id, recordId))
        .for('update');

      // Verify the claim exists and belongs to this record
      const [targetClaim] = await tx
        .select()
        .from(cashPayClaims)
        .where(
          and(
            eq(cashPayClaims.id, claimId),
            eq(cashPayClaims.cashPayId, recordId)
          )
        )
        .limit(1);

      if (!targetClaim) {
        throw new Error(`Invalid claim ID: ${claimId} for record ${recordId}`);
      }

      // Deselect all claims for this record
      await tx
        .update(cashPayClaims)
        .set({ isSelected: false })
        .where(eq(cashPayClaims.cashPayId, recordId));

      // Select the specified claim
      const selectedRows = await tx
        .update(cashPayClaims)
        .set({ isSelected: true })
        .where(
          and(
            eq(cashPayClaims.cashPayId, recordId),
            eq(cashPayClaims.id, claimId)
          )
        )
        .returning();

      if (selectedRows.length !== 1) {
        throw new Error(`Failed to select claim ${claimId} - affected ${selectedRows.length} rows`);
      }

      // Update the parent cash_pay record with the selected claim's data
      await tx
        .update(cashPay)
        .set({
          copay: targetClaim.copay,
          deductible: targetClaim.deductible,
          coinsurance: targetClaim.coinsurance,
          claimNumber: targetClaim.claimId,
          amount: targetClaim.eobBalance,
          paymentTotal: targetClaim.paymentTotal,
          paymentCount: targetClaim.paymentCount,
          typeDuplicated: targetClaim.typeDuplicated,
          amountDuplicated: targetClaim.amountDuplicated,
          updatedAt: new Date(),
        })
        .where(eq(cashPay.id, recordId));

      // Verify exactly one claim is selected after transaction
      const selectedCount = await tx
        .select({ count: count() })
        .from(cashPayClaims)
        .where(
          and(
            eq(cashPayClaims.cashPayId, recordId),
            eq(cashPayClaims.isSelected, true)
          )
        );

      if (selectedCount[0].count !== 1) {
        throw new Error(`Consistency violation: ${selectedCount[0].count} claims selected for record ${recordId}, expected exactly 1`);
      }
    });
  }
  
  // AI Translation methods implementation
  async getTranslationsByLanguage(language: string): Promise<Array<{ id: string; key: string; value: string; language: string }>> {
    const langTranslations = await db
      .select({
        id: translations.id,
        key: translations.key,
        value: translations.value,
        language: translations.language,
      })
      .from(translations)
      .where(eq(translations.language, language as any))
      .orderBy(asc(translations.key));
    
    return langTranslations;
  }
  
  async getAllTranslations(): Promise<Array<{ id: string; key: string; value: string; language: string }>> {
    const allTranslations = await db
      .select({
        id: translations.id,
        key: translations.key,
        value: translations.value,
        language: translations.language,
      })
      .from(translations)
      .orderBy(asc(translations.language), asc(translations.key));
    
    return allTranslations;
  }
  
  async updateTranslation(id: string, value: string): Promise<{ success: boolean; updated: boolean }> {
    const result = await db
      .update(translations)
      .set({ value, updatedAt: new Date() })
      .where(eq(translations.id, id))
      .returning();
    
    return {
      success: true,
      updated: result.length > 0,
    };
  }
  
  // Front Desk Insurance Verification
  async updateInsuranceVerification(orderId: string, verified: boolean, userId: string, taskData?: any): Promise<Order | undefined> {
    // Check if this is a temporary ID (format: temp-patientId-date)
    if (orderId.startsWith('temp-')) {
      // This is a temporary ID, meaning no order exists yet
      // Create a minimal order record to persist the verification status
      if (!taskData) {
        console.error('[Insurance Verification] No task data provided for temporary order ID');
        return undefined;
      }

      // Validate required fields
      if (!taskData.patientId || !taskData.firstName || !taskData.lastName || !taskData.appointmentDate) {
        console.error('[Insurance Verification] Missing required fields in task data:', taskData);
        return undefined;
      }

      // Parse appointmentDate to ensure it's in the correct format
      let appointmentDate: Date;
      try {
        if (typeof taskData.appointmentDate === 'string') {
          const datePart = taskData.appointmentDate.split('T')[0];
          const [year, month, day] = datePart.split('-').map(Number);
          
          // Validate date components
          if (!year || !month || !day || month < 1 || month > 12 || day < 1 || day > 31) {
            throw new Error(`Invalid date components: ${year}-${month}-${day}`);
          }
          
          appointmentDate = new Date(year, month - 1, day, 12, 0, 0);
        } else {
          appointmentDate = new Date(taskData.appointmentDate);
        }
        
        // Validate resulting date
        if (isNaN(appointmentDate.getTime())) {
          throw new Error('Invalid date object created');
        }
      } catch (error) {
        console.error('[Insurance Verification] Error parsing appointment date:', error, taskData.appointmentDate);
        return undefined;
      }

      console.log(`[Insurance Verification] Creating new order for front desk appointment: ${taskData.patientId}`);

      const [newOrder] = await db
        .insert(orders)
        .values({
          patientId: taskData.patientId,
          firstName: taskData.firstName,
          lastName: taskData.lastName,
          vaccineName: 'FRONT_DESK_APPOINTMENT', // Placeholder for front desk appointments
          insurancePrimary: taskData.insurance,
          appointmentDate: appointmentDate,
          status: 'in_process',
          quantity: 1, // Default quantity
          refills: 0, // No refills for appointments
        })
        .returning();

      console.log(`[Insurance Verification] Created order ${newOrder.id} for patient ${taskData.patientId}`);
      return newOrder;
    }

    // Update existing order
    // Note: Insurance verification feature was removed - this endpoint now does nothing
    // but is kept for backwards compatibility
    const rows = await db
      .select()
      .from(orders)
      .where(eq(orders.id, orderId));
    const updatedOrder = rows[0];
    
    if (updatedOrder) {
      console.log(`[Insurance Verification] Updated order ${updatedOrder.id}, verified: ${verified}`);
    } else {
      console.warn(`[Insurance Verification] No order found with ID: ${orderId}`);
    }
    
    return updatedOrder;
  }

  // Front Desk: Mark task as completed
  async markTaskCompleted(orderId: string, userId: string, notes?: string, provider?: string, taskData?: any): Promise<Order | undefined> {
    // Check if this is a temporary ID (format: temp-patientId-date)
    if (orderId.startsWith('temp-')) {
      // This is a temporary ID, meaning no order exists yet
      // Create a minimal order record to persist the completion status
      if (!taskData) {
        console.error('[Task Completion] No task data provided for temporary order ID');
        return undefined;
      }

      // Validate required fields
      if (!taskData.patientId || !taskData.firstName || !taskData.lastName || !taskData.appointmentDate) {
        console.error('[Task Completion] Missing required fields in task data:', taskData);
        return undefined;
      }

      // Parse appointmentDate to ensure it's in the correct format
      let appointmentDate: Date;
      try {
        if (typeof taskData.appointmentDate === 'string') {
          const datePart = taskData.appointmentDate.split('T')[0];
          const [year, month, day] = datePart.split('-').map(Number);
          
          // Validate date components
          if (!year || !month || !day || month < 1 || month > 12 || day < 1 || day > 31) {
            throw new Error(`Invalid date components: ${year}-${month}-${day}`);
          }
          
          appointmentDate = new Date(year, month - 1, day, 12, 0, 0);
        } else {
          appointmentDate = new Date(taskData.appointmentDate);
        }
        
        // Validate resulting date
        if (isNaN(appointmentDate.getTime())) {
          throw new Error('Invalid date object created');
        }
      } catch (error) {
        console.error('[Task Completion] Error parsing appointment date:', error, taskData.appointmentDate);
        return undefined;
      }

      console.log(`[Task Completion] Creating new order for completed front desk appointment: ${taskData.patientId}`);

      const [newOrder] = await db
        .insert(orders)
        .values({
          patientId: taskData.patientId,
          firstName: taskData.firstName,
          lastName: taskData.lastName,
          vaccineName: 'FRONT_DESK_APPOINTMENT', // Placeholder for front desk appointments
          insurancePrimary: taskData.insurance,
          appointmentDate: appointmentDate,
          status: 'in_process',
          quantity: 1, // Default quantity
          refills: 0, // No refills for appointments
          taskCompleted: true,
          taskCompletedBy: userId,
          taskCompletedAt: new Date(),
          taskCompletedNotes: notes || null,
          taskProvider: provider || taskData.provider || null,
        })
        .returning();

      console.log(`[Task Completion] Created completed order ${newOrder.id} for patient ${taskData.patientId}`);
      return newOrder;
    }

    // Update existing order
    const [updatedOrder] = await db
      .update(orders)
      .set({ 
        taskCompleted: true,
        taskCompletedBy: userId,
        taskCompletedAt: new Date(),
        taskCompletedNotes: notes || null,
        taskProvider: provider || null,
      })
      .where(eq(orders.id, orderId))
      .returning();
    
    if (updatedOrder) {
      console.log(`[Task Completion] Marked task ${updatedOrder.id} as completed by user ${userId}`);
    } else {
      console.warn(`[Task Completion] No order found with ID: ${orderId}`);
    }
    
    return updatedOrder;
  }

  // Front Desk: Get completed tasks grouped by provider
  async getCompletedTasks(): Promise<Array<{
    id: string;
    patientId: string;
    firstName: string | null;
    lastName: string | null;
    appointmentDate: Date | null;
    provider: string | null;
    taskCompletedAt: Date | null;
    taskCompletedBy: string | null;
    taskCompletedByUser: string | null;
    taskCompletedNotes: string | null;
  }>> {
    const completedTasks = await db
      .select({
        id: orders.id,
        patientId: orders.patientId,
        firstName: orders.firstName,
        lastName: orders.lastName,
        appointmentDate: orders.appointmentDate,
        provider: orders.taskProvider,
        taskCompletedAt: orders.taskCompletedAt,
        taskCompletedBy: orders.taskCompletedBy,
        taskCompletedByUser: users.username,
        taskCompletedNotes: orders.taskCompletedNotes,
      })
      .from(orders)
      .leftJoin(users, eq(orders.taskCompletedBy, users.id))
      .where(eq(orders.taskCompleted, true))
      .orderBy(desc(orders.taskCompletedAt));
    
    return completedTasks;
  }

  // ===== Front Desk Tasks - Local storage and sync =====
  
  async syncFrontDeskTasks(): Promise<{ success: boolean; upserted: number; unchanged: number; error?: string }> {
    try {
      console.log('[FRONT DESK SYNC] Fetching tasks from Snowflake...');
      const snowflakeTasks = await snowflakeClient.getFrontDeskTasks();
      
      if (!snowflakeTasks || snowflakeTasks.length === 0) {
        console.log('[FRONT DESK SYNC] No tasks retrieved from Snowflake');
        return { success: true, upserted: 0, unchanged: 0 };
      }
      
      let upserted = 0;
      let unchanged = 0;
      
      for (const task of snowflakeTasks) {
        // Check if task already exists based on unique combination
        const existing = await db
          .select()
          .from(frontDeskTasks)
          .where(
            and(
              eq(frontDeskTasks.patientId, task.patientId),
              sql`DATE(${frontDeskTasks.appointmentDate}) = ${task.appointmentDate.split('T')[0]}::date`
            )
          )
          .limit(1);
        
        if (existing.length > 0) {
          // Update existing task (preserve completion status)
          const existingTask = existing[0];
          
          // Only update if not completed
          if (!existingTask.taskCompleted) {
            await db
              .update(frontDeskTasks)
              .set({
                appointmentCheckInDateTime: task.appointmentCheckInDateTime ? new Date(task.appointmentCheckInDateTime) : null,
                firstName: task.firstName,
                lastName: task.lastName,
                appointmentType: task.appointmentType,
                provider: task.provider,
                insurance: task.insurance,
                sigEffectiveDate: task.sigEffectiveDate ? new Date(task.sigEffectiveDate) : null,
                sigExpirationDate: task.sigExpirationDate ? new Date(task.sigExpirationDate) : null,
                copay: task.copay ? String(task.copay) : null,
                deductible: task.deductible ? String(task.deductible) : null,
                coinsurance: task.coinsurance ? String(task.coinsurance) : null,
                allowance: task.allowance ? String(task.allowance) : null,
                balance: task.balance ? String(task.balance) : null,
                initials: task.initials,
                notes: task.notes,
                status: task.status,
                claimNumber: task.claimNumber,
                statusClaim: task.statusClaim,
                amount: task.amount ? String(task.amount) : null,
                transactionType: task.transactionType,
                typeDuplicated: task.typeDuplicated,
                amountDuplicated: task.amountDuplicated ? String(task.amountDuplicated) : null,
                snowflakeSyncedAt: new Date(),
                updatedAt: new Date(),
              })
              .where(eq(frontDeskTasks.id, existingTask.id));
            upserted++;
          } else {
            unchanged++;
          }
        } else {
          // Insert new task
          await db.insert(frontDeskTasks).values({
            appointmentDate: new Date(task.appointmentDate),
            appointmentCheckInDateTime: task.appointmentCheckInDateTime ? new Date(task.appointmentCheckInDateTime) : null,
            patientId: task.patientId,
            firstName: task.firstName,
            lastName: task.lastName,
            appointmentType: task.appointmentType,
            provider: task.provider,
            insurance: task.insurance,
            sigEffectiveDate: task.sigEffectiveDate ? new Date(task.sigEffectiveDate) : null,
            sigExpirationDate: task.sigExpirationDate ? new Date(task.sigExpirationDate) : null,
            copay: task.copay ? String(task.copay) : null,
            deductible: task.deductible ? String(task.deductible) : null,
            coinsurance: task.coinsurance ? String(task.coinsurance) : null,
            allowance: task.allowance ? String(task.allowance) : null,
            balance: task.balance ? String(task.balance) : null,
            initials: task.initials,
            notes: task.notes,
            status: task.status,
            claimNumber: task.claimNumber,
            statusClaim: task.statusClaim,
            amount: task.amount ? String(task.amount) : null,
            transactionType: task.transactionType,
            typeDuplicated: task.typeDuplicated,
            amountDuplicated: task.amountDuplicated ? String(task.amountDuplicated) : null,
            taskCompleted: false,
          });
          upserted++;
        }
      }
      
      console.log(`[FRONT DESK SYNC] Sync complete: ${upserted} upserted, ${unchanged} unchanged`);
      return { success: true, upserted, unchanged };
    } catch (error) {
      console.error('[FRONT DESK SYNC] Error syncing tasks:', error);
      return { 
        success: false, 
        upserted: 0, 
        unchanged: 0, 
        error: error instanceof Error ? error.message : 'Unknown error' 
      };
    }
  }
  
  async getFrontDeskTasks(): Promise<Array<FrontDeskTask & { completedByFullName?: string }>> {
    const tasks = await db
      .select({
        id: frontDeskTasks.id,
        appointmentDate: frontDeskTasks.appointmentDate,
        appointmentCheckInDateTime: frontDeskTasks.appointmentCheckInDateTime,
        patientId: frontDeskTasks.patientId,
        firstName: frontDeskTasks.firstName,
        lastName: frontDeskTasks.lastName,
        appointmentType: frontDeskTasks.appointmentType,
        provider: frontDeskTasks.provider,
        insurance: frontDeskTasks.insurance,
        sigEffectiveDate: frontDeskTasks.sigEffectiveDate,
        sigExpirationDate: frontDeskTasks.sigExpirationDate,
        copay: frontDeskTasks.copay,
        deductible: frontDeskTasks.deductible,
        coinsurance: frontDeskTasks.coinsurance,
        allowance: frontDeskTasks.allowance,
        balance: frontDeskTasks.balance,
        initials: frontDeskTasks.initials,
        notes: frontDeskTasks.notes,
        status: frontDeskTasks.status,
        claimNumber: frontDeskTasks.claimNumber,
        statusClaim: frontDeskTasks.statusClaim,
        amount: frontDeskTasks.amount,
        transactionType: frontDeskTasks.transactionType,
        typeDuplicated: frontDeskTasks.typeDuplicated,
        amountDuplicated: frontDeskTasks.amountDuplicated,
        taskCompleted: frontDeskTasks.taskCompleted,
        taskCompletedBy: frontDeskTasks.taskCompletedBy,
        taskCompletedAt: frontDeskTasks.taskCompletedAt,
        taskCompletedNotes: frontDeskTasks.taskCompletedNotes,
        insuranceVerified: frontDeskTasks.insuranceVerified,
        insuranceVerifiedBy: frontDeskTasks.insuranceVerifiedBy,
        insuranceVerifiedAt: frontDeskTasks.insuranceVerifiedAt,
        snowflakeSyncedAt: frontDeskTasks.snowflakeSyncedAt,
        createdAt: frontDeskTasks.createdAt,
        updatedAt: frontDeskTasks.updatedAt,
      })
      .from(frontDeskTasks)
      .where(eq(frontDeskTasks.taskCompleted, false))
      .orderBy(asc(frontDeskTasks.appointmentDate));
    
    return tasks;
  }
  
  async getFrontDeskTask(id: string): Promise<FrontDeskTask | undefined> {
    const [task] = await db
      .select()
      .from(frontDeskTasks)
      .where(eq(frontDeskTasks.id, id))
      .limit(1);
    
    return task || undefined;
  }
  
  async completeFrontDeskTask(id: string, userId: string, notes?: string): Promise<FrontDeskTask | undefined> {
    const [updatedTask] = await db
      .update(frontDeskTasks)
      .set({
        taskCompleted: true,
        taskCompletedBy: userId,
        taskCompletedAt: new Date(),
        taskCompletedNotes: notes || null,
        updatedAt: new Date(),
      })
      .where(eq(frontDeskTasks.id, id))
      .returning();
    
    if (updatedTask) {
      console.log(`[Task Completion] Marked Front Desk task ${id} as completed by user ${userId}`);
    }
    
    return updatedTask;
  }
  
  async updateFrontDeskTaskInsuranceVerification(id: string, verified: boolean, userId: string): Promise<FrontDeskTask | undefined> {
    const [updatedTask] = await db
      .update(frontDeskTasks)
      .set({
        insuranceVerified: verified,
        insuranceVerifiedBy: userId,
        insuranceVerifiedAt: new Date(),
        updatedAt: new Date(),
      })
      .where(eq(frontDeskTasks.id, id))
      .returning();
    
    return updatedTask;
  }
  
  async updateFrontDeskTaskPayment(id: string, updates: { copay?: number; deductible?: number; coinsurance?: number }): Promise<FrontDeskTask | undefined> {
    const setValues: any = { updatedAt: new Date() };
    
    if (updates.copay !== undefined) setValues.copay = String(updates.copay);
    if (updates.deductible !== undefined) setValues.deductible = String(updates.deductible);
    if (updates.coinsurance !== undefined) setValues.coinsurance = String(updates.coinsurance);
    
    const [updatedTask] = await db
      .update(frontDeskTasks)
      .set(setValues)
      .where(eq(frontDeskTasks.id, id))
      .returning();
    
    return updatedTask;
  }
  
  async getCompletedFrontDeskTasks(): Promise<Array<FrontDeskTask & { completedByFullName: string }>> {
    const completed = await db
      .select({
        id: frontDeskTasks.id,
        appointmentDate: frontDeskTasks.appointmentDate,
        appointmentCheckInDateTime: frontDeskTasks.appointmentCheckInDateTime,
        patientId: frontDeskTasks.patientId,
        firstName: frontDeskTasks.firstName,
        lastName: frontDeskTasks.lastName,
        appointmentType: frontDeskTasks.appointmentType,
        provider: frontDeskTasks.provider,
        insurance: frontDeskTasks.insurance,
        sigEffectiveDate: frontDeskTasks.sigEffectiveDate,
        sigExpirationDate: frontDeskTasks.sigExpirationDate,
        copay: frontDeskTasks.copay,
        deductible: frontDeskTasks.deductible,
        coinsurance: frontDeskTasks.coinsurance,
        allowance: frontDeskTasks.allowance,
        balance: frontDeskTasks.balance,
        initials: frontDeskTasks.initials,
        notes: frontDeskTasks.notes,
        status: frontDeskTasks.status,
        claimNumber: frontDeskTasks.claimNumber,
        statusClaim: frontDeskTasks.statusClaim,
        amount: frontDeskTasks.amount,
        transactionType: frontDeskTasks.transactionType,
        typeDuplicated: frontDeskTasks.typeDuplicated,
        amountDuplicated: frontDeskTasks.amountDuplicated,
        taskCompleted: frontDeskTasks.taskCompleted,
        taskCompletedBy: frontDeskTasks.taskCompletedBy,
        taskCompletedAt: frontDeskTasks.taskCompletedAt,
        taskCompletedNotes: frontDeskTasks.taskCompletedNotes,
        insuranceVerified: frontDeskTasks.insuranceVerified,
        insuranceVerifiedBy: frontDeskTasks.insuranceVerifiedBy,
        insuranceVerifiedAt: frontDeskTasks.insuranceVerifiedAt,
        snowflakeSyncedAt: frontDeskTasks.snowflakeSyncedAt,
        createdAt: frontDeskTasks.createdAt,
        updatedAt: frontDeskTasks.updatedAt,
        completedByFullName: users.fullName,
      })
      .from(frontDeskTasks)
      .leftJoin(users, eq(frontDeskTasks.taskCompletedBy, users.id))
      .where(eq(frontDeskTasks.taskCompleted, true))
      .orderBy(desc(frontDeskTasks.taskCompletedAt));
    
    return completed as Array<FrontDeskTask & { completedByFullName: string }>;
  }
  
  // ===== Module Management =====
  
  async getAllModules(): Promise<Module[]> {
    const allModules = await db
      .select()
      .from(modules)
      .where(eq(modules.isActive, true))
      .orderBy(asc(modules.displayName));
    
    return allModules;
  }
  
  async getUserModules(userId: string): Promise<Module[]> {
    const userMods = await db
      .select({
        id: modules.id,
        name: modules.name,
        displayName: modules.displayName,
        description: modules.description,
        isActive: modules.isActive,
        createdAt: modules.createdAt,
      })
      .from(userModules)
      .innerJoin(modules, eq(userModules.moduleId, modules.id))
      .where(
        and(
          eq(userModules.userId, userId),
          eq(modules.isActive, true)
        )
      )
      .orderBy(asc(modules.displayName));
    
    return userMods;
  }
  
  async assignModulesToUser(userId: string, moduleIds: string[], assignedBy: string): Promise<void> {
    // First, remove all existing module assignments for this user
    await db
      .delete(userModules)
      .where(eq(userModules.userId, userId));
    
    // Then insert the new assignments
    if (moduleIds.length > 0) {
      const assignments = moduleIds.map(moduleId => ({
        userId,
        moduleId,
        assignedBy,
      }));
      
      await db.insert(userModules).values(assignments);
      console.log(`[Module Assignment] Assigned ${moduleIds.length} modules to user ${userId}`);
    }
  }
  
  async removeModuleFromUser(userId: string, moduleId: string): Promise<void> {
    await db
      .delete(userModules)
      .where(
        and(
          eq(userModules.userId, userId),
          eq(userModules.moduleId, moduleId)
        )
      );
    
    console.log(`[Module Management] Removed module ${moduleId} from user ${userId}`);
  }
}

export const storage = new DatabaseStorage();
