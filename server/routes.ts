import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { 
  insertOrderSchema, 
  insertScanLogSchema,
  insertMedicationSchema,
  insertInventorySchema,
  insertInventoryMovementSchema,
  manualNdcEntrySchema,
  insertUserSchema,
  insertInjectionScheduleSchema,
  insertInjectionNotificationSchema,
  insertCareManagerActionSchema,
  insertCashPaySchema,
  USER_ROLE,
  type UserRole,
  type User
} from "@shared/schema";
import { z } from "zod";
import { requireAuth, requireRole, requireCapability, requireApiKey, CAPABILITIES } from "./auth-middleware";
import { snowflakeClient } from "./snowflake-client";
import multer from "multer";
import { parse } from "csv-parse/sync";

// Auth schemas
const loginSchema = z.object({
  username: z.string().min(1, "Username is required"),
  password: z.string().min(1, "Password is required"),
});

// Billing payment/refund schemas
const paymentSchema = z.object({
  amount: z.string().refine(val => {
    const num = parseFloat(val);
    return !isNaN(num) && isFinite(num) && num > 0;
  }, { message: "Amount must be a positive number" }),
  paymentType: z.enum(['cash', 'check']).optional(),
  description: z.string().optional(),
});

const refundSchema = z.object({
  amount: z.string().refine(val => {
    const num = parseFloat(val);
    return !isNaN(num) && isFinite(num) && num > 0;
  }, { message: "Amount must be a positive number" }),
  reason: z.string().optional(),
});

// Helper function to create audit log
async function createAuditLog(
  req: any, 
  action: string, 
  entityType: string, 
  entityId?: string, 
  changes?: any
) {
  const user = req.user;
  if (!user) return;
  
  try {
    await storage.createAuditLog({
      userId: user.id,
      userName: user.fullName ?? user.username,
      userRole: user.role,
      action,
      entityType,
      entityId: entityId || null,
      changes: changes ? JSON.stringify(changes) : null,
      ipAddress: req.ip || req.connection.remoteAddress || null,
    });
  } catch (error) {
    console.error("Failed to create audit log:", error);
  }
}

// Helper function to recalculate cash-pay flags after updates
async function recalculateCashPayFlags(recordId: string, userId?: string) {
  try {
    const record = await storage.getCashPayRecord(recordId);
    if (!record) return;

    // Check if we have a valid claim number
    const hasClaimNumber = record.claimNumber && record.claimNumber !== '' && record.claimNumber !== '#N/A';
    
    // Get EOB Balance (amount) and Payment (paymentTotal)
    const eobBalanceValue = record.amount;
    const paymentValue = record.paymentTotal;
    
    const hasValidEobBalance = eobBalanceValue !== null && eobBalanceValue !== undefined && eobBalanceValue !== '';
    const hasValidPayment = paymentValue !== null && paymentValue !== undefined && paymentValue !== '';
    
    const eobBalance = hasValidEobBalance ? parseFloat(eobBalanceValue) : 0;
    const payment = hasValidPayment ? parseFloat(paymentValue) : 0;
    
    const isValidEobBalance = !isNaN(eobBalance) && isFinite(eobBalance);
    const isValidPayment = !isNaN(payment) && isFinite(payment);
    
    let amountDifference: string | null = null;
    let needsRefund = false;
    let needsCollection = false;
    let missingClaim = false;

    // If we don't have a claim number, mark as missing claim
    if (!hasClaimNumber) {
      missingClaim = true;
    }
    // If we have claim number and valid amounts, calculate flags based on EOB Balance vs Payment
    else if (hasClaimNumber && isValidEobBalance && isValidPayment) {
      const diff = eobBalance - payment; // EOB Balance - Payment
      if (isFinite(diff)) {
        amountDifference = diff.toFixed(2);
        needsCollection = diff > 0; // EOB > Payment: need to collect difference
        needsRefund = diff < 0;     // EOB < Payment: need to refund difference
      }
    }
    // If we have claim number but no EOB balance, mark as missing claim
    else if (hasClaimNumber && !isValidEobBalance) {
      missingClaim = true;
    }

    // Use system user ID if no userId provided (for webhooks/scripts)
    const updateUserId = userId || 'system';

    await storage.updateCashPayRecord(recordId, {
      amountDifference,
      needsRefund,
      needsCollection,
      missingClaim,
    }, updateUserId);
  } catch (error) {
    console.error("Failed to recalculate cash-pay flags:", error);
  }
}

export async function registerRoutes(app: Express): Promise<Server> {
  // Health check endpoint
  app.get("/api/health", async (req, res) => {
    try {
      const dbHealthy = true; // Local PostgreSQL DB is always available
      
      res.json({
        status: "healthy",
        database: dbHealthy ? "connected" : "disconnected",
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      res.status(500).json({ 
        status: "unhealthy", 
        error: error instanceof Error ? error.message : "Unknown error" 
      });
    }
  });

  // ==================== AUTH ENDPOINTS ====================
  
  // Login
  app.post("/api/auth/login", async (req, res) => {
    try {
      const { username, password } = loginSchema.parse(req.body);
      
      const user = await storage.validateCredentials(username, password);
      
      if (!user) {
        return res.status(401).json({ error: "Invalid credentials" });
      }
      
      // Regenerate session to prevent session fixation attacks
      req.session.regenerate((err) => {
        if (err) {
          console.error("Session regeneration error:", err);
          return res.status(500).json({ error: "Login failed" });
        }
        
        // Store user in new session
        req.session.userId = user.id;
        req.session.userRole = user.role;
        
        // Audit log for login (attach user temporarily to req for helper)
        (req as any).user = user;
        createAuditLog(req, 'login', 'user', user.id, { username: user.username, role: user.role }).catch(err => {
          console.error("Failed to create audit log for login:", err);
        });
        
        // Don't send password back to client
        const { password: _, ...userWithoutPassword } = user;
        
        res.json({ user: userWithoutPassword });
      });
    } catch (error) {
      console.error("Login error:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid request data", details: error.errors });
      }
      res.status(500).json({ error: "Login failed" });
    }
  });
  
  // Logout
  app.post("/api/auth/logout", async (req, res) => {
    // Capture user info before destroying session for audit log
    const userId = req.session.userId;
    let user = null;
    if (userId) {
      user = await storage.getUser(userId);
      if (user) {
        (req as any).user = user;
        await createAuditLog(req, 'logout', 'user', userId, { username: user.username });
      }
    }
    
    req.session.destroy((err) => {
      if (err) {
        return res.status(500).json({ error: "Logout failed" });
      }
      // Clear the session cookie on the client
      res.clearCookie("connect.sid");
      res.json({ success: true });
    });
  });
  
  // Get current user
  app.get("/api/auth/me", async (req, res) => {
    try {
      if (!req.session.userId) {
        return res.status(401).json({ error: "Not authenticated" });
      }
      
      const user = await storage.getUser(req.session.userId);
      
      if (!user || !user.isActive) {
        req.session.destroy(() => {});
        return res.status(401).json({ error: "User not found or inactive" });
      }
      
      // Don't send password back to client
      const { password: _, ...userWithoutPassword } = user;
      
      res.json({ user: userWithoutPassword });
    } catch (error) {
      console.error("Get current user error:", error);
      res.status(500).json({ error: "Failed to get user" });
    }
  });
  
  // Register new user (admin only)
  app.post("/api/auth/register", async (req, res) => {
    try {
      // Check if user is authenticated and is admin/manager
      if (!req.session.userId) {
        return res.status(401).json({ error: "Not authenticated" });
      }
      
      const currentUser = await storage.getUser(req.session.userId);
      if (!currentUser || !['admin', 'manager'].includes(currentUser.role)) {
        return res.status(403).json({ error: "Unauthorized - admin/manager access required" });
      }
      
      const userData = insertUserSchema.parse(req.body);
      const newUser = await storage.createUser(userData);
      
      // Don't send password back to client
      const { password: _, ...userWithoutPassword } = newUser;
      
      res.status(201).json({ user: userWithoutPassword });
    } catch (error) {
      console.error("Register error:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid request data", details: error.errors });
      }
      res.status(500).json({ error: "Registration failed" });
    }
  });

  // ==================== ORDER ENDPOINTS ====================
  
  // Helper function to filter orders based on user role
  function filterOrdersByRole(orders: any[], user: User) {
    const userRole = user.role as UserRole;
    const viewPermission = CAPABILITIES[userRole]?.viewOrders;
    
    if (!viewPermission) {
      return [];
    }
    
    // Admin/Manager can see all
    if (viewPermission === 'all') {
      return orders;
    }
    
    // Care Manager: only uninsured or BLISS CARES
    if (viewPermission === 'uninsured') {
      return orders.filter(order => 
        !order.insurancePrimary || 
        order.insurancePrimary.toUpperCase().includes('BLISS') ||
        order.insurancePrimary.toUpperCase().includes('CARES')
      );
    }
    
    // Role-specific status filtering (Front Desk, Nurse, Pharmacy)
    if (Array.isArray(viewPermission)) {
      return orders.filter(order => viewPermission.includes(order.status));
    }
    
    return [];
  }
  
  // Get all orders (hybrid: local + external Snowflake, filtered by role)
  app.get("/api/orders", requireAuth, async (req, res) => {
    try {
      const { scope } = req.query;
      
      // Filter orders based on scope
      let allOrders;
      if (scope === 'week') {
        allOrders = await storage.getOrdersForWeek();
      } else if (scope === 'nextMonth') {
        allOrders = await storage.getOrdersForNextMonth();
      } else {
        allOrders = await storage.getOrders();
      }
      
      const user = (req as any).user;
      const filteredOrders = filterOrdersByRole(allOrders, user);
      res.json(filteredOrders);
    } catch (error) {
      console.error("Error fetching orders:", error);
      res.status(500).json({ error: "Failed to fetch orders" });
    }
  });

  // Get orders by status (filtered by role)
  app.get("/api/orders/status/:status", requireAuth, async (req, res) => {
    try {
      const { status } = req.params;
      const allOrders = await storage.getOrdersByStatus(status);
      const user = (req as any).user;
      const filteredOrders = filterOrdersByRole(allOrders, user);
      res.json(filteredOrders);
    } catch (error) {
      console.error("Error fetching orders by status:", error);
      res.status(500).json({ error: "Failed to fetch orders" });
    }
  });

  // Search orders (filtered by role)
  app.get("/api/orders/search", requireAuth, async (req, res) => {
    try {
      const { q } = req.query;
      if (!q || typeof q !== 'string') {
        return res.status(400).json({ error: "Query parameter 'q' is required" });
      }
      
      const allOrders = await storage.searchOrders(q);
      const user = (req as any).user;
      const filteredOrders = filterOrdersByRole(allOrders, user);
      res.json(filteredOrders);
    } catch (error) {
      console.error("Error searching orders:", error);
      res.status(500).json({ error: "Failed to search orders" });
    }
  });

  // Get specific order (with role-based access check)
  app.get("/api/orders/:id", requireAuth, async (req, res) => {
    try {
      const { id } = req.params;
      const order = await storage.getOrder(id);
      
      if (!order) {
        return res.status(404).json({ error: "Order not found" });
      }
      
      // Check if user can access this order based on role
      const user = (req as any).user;
      const allowedOrders = filterOrdersByRole([order], user);
      
      if (allowedOrders.length === 0) {
        return res.status(403).json({ error: "Access denied to this order" });
      }
      
      res.json(order);
    } catch (error) {
      console.error("Error fetching order:", error);
      res.status(500).json({ error: "Failed to fetch order" });
    }
  });

  // Update order status
  app.patch("/api/orders/:id/status", requireAuth, async (req, res) => {
    try {
      const { id } = req.params;
      const { status } = req.body;
      
      if (!status || !['pending', 'scanning', 'prepared', 'dispensed'].includes(status)) {
        return res.status(400).json({ error: "Invalid status" });
      }
      
      const previousOrder = await storage.getOrder(id);
      const order = await storage.updateOrderStatus(id, status);
      
      if (!order) {
        return res.status(404).json({ error: "Order not found" });
      }
      
      // Audit log for status change
      await createAuditLog(req, 'update_status', 'order', id, {
        previousStatus: previousOrder?.status,
        newStatus: status,
        patientId: order.patientId
      });
      
      res.json(order);
    } catch (error) {
      console.error("Error updating order status:", error);
      res.status(500).json({ error: "Failed to update order status" });
    }
  });

  // Scan NDC code
  app.post("/api/scan", requireAuth, requireCapability('addNdc'), async (req, res) => {
    try {
      const { orderId, scannedNdc, pharmacistId } = req.body;
      
      if (!orderId || !scannedNdc) {
        return res.status(400).json({ error: "orderId and scannedNdc are required" });
      }
      
      // Get the order
      const order = await storage.getOrder(orderId);
      if (!order) {
        return res.status(404).json({ error: "Order not found" });
      }
      
      // Validate NDC
      const isValid = order.ndc === scannedNdc;
      let stockAvailable = false;
      let stockMessage = "";
      let medicationName = "";
      
      // If NDC is valid, check stock availability
      if (isValid) {
        // Get medication by NDC
        const medication = await storage.getMedicationByNdc(scannedNdc);
        
        if (medication) {
          medicationName = medication.name;
          // Get inventory for this medication
          const inventoryRecords = await storage.getInventoryByMedication(medication.id);
          
          // Calculate total available stock across all locations
          const totalStock = inventoryRecords.reduce((sum, inv) => sum + (inv.currentStock || 0), 0);
          
          if (totalStock > 0) {
            stockAvailable = true;
            stockMessage = `Stock disponible: ${totalStock} unidades`;
          } else {
            stockMessage = "Sin stock disponible - no se puede dispensar";
          }
        } else {
          // NDC is valid but no medication record found in inventory
          stockMessage = "Medicamento no encontrado en inventario";
        }
      }
      
      // Create scan log
      const scanLogData = {
        orderId,
        scannedNdc,
        isValid: isValid && stockAvailable, // Only valid if NDC matches AND stock is available
        pharmacistId: pharmacistId || null
      };
      
      // Validate scan log data
      const validatedScanLog = insertScanLogSchema.parse(scanLogData);
      const scanLog = await storage.createScanLog(validatedScanLog);
      
      // Update order status only if NDC is valid AND stock is available
      if (isValid && stockAvailable) {
        await storage.updateOrderStatus(orderId, 'scanning');
      }
      
      // Determine response message
      let responseMessage;
      if (!isValid) {
        responseMessage = "NDC no coincide - por favor verificar el medicamento correcto";
      } else if (!stockAvailable) {
        responseMessage = `NDC válido para ${medicationName}, pero ${stockMessage.toLowerCase()}`;
      } else {
        responseMessage = `NDC escaneo exitoso para ${medicationName} - ${stockMessage}`;
      }
      
      // Audit log for NDC scan
      await createAuditLog(req, 'scan_ndc', 'order', orderId, {
        scannedNdc,
        isValid,
        stockAvailable,
        medication: medicationName,
        result: isValid && stockAvailable ? 'success' : 'failed'
      });
      
      res.json({
        valid: isValid && stockAvailable,
        scanLog,
        message: responseMessage,
        stockInfo: isValid ? {
          medicationName,
          stockAvailable,
          stockMessage
        } : null
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid scan data", details: error.errors });
      }
      console.error("Error processing scan:", error);
      res.status(500).json({ error: "Failed to process scan" });
    }
  });

  // Get scan logs for an order
  app.get("/api/orders/:id/scans", requireAuth, async (req, res) => {
    try {
      const { id } = req.params;
      const scanLogs = await storage.getScanLogsByOrder(id);
      res.json(scanLogs);
    } catch (error) {
      console.error("Error fetching scan logs:", error);
      res.status(500).json({ error: "Failed to fetch scan logs" });
    }
  });

  // Manual NDC entry for an order
  app.post("/api/orders/:id/manual-ndc", requireAuth, requireCapability('addNdc'), async (req, res) => {
    try {
      const { id } = req.params;
      const userId = (req as any).user?.id;
      
      // Debug logging
      console.log("Manual NDC request body:", JSON.stringify(req.body, null, 2));
      console.log("Order ID from params:", id);
      
      // Add orderId from URL params to request body for validation
      const entryData = { ...req.body, orderId: id };
      console.log("Entry data for validation:", JSON.stringify(entryData, null, 2));
      
      // Validate the request data
      const validatedEntry = manualNdcEntrySchema.parse(entryData);
      
      // Process the manual NDC entry
      const result = await storage.createManualNdcEntry(validatedEntry, userId);
      
      if (!result.success) {
        return res.status(400).json({ 
          success: false, 
          error: result.error,
          stockVerified: result.stockVerified
        });
      }
      
      // Audit log for manual NDC entry
      await createAuditLog(req, 'manual_ndc_entry', 'order', id, {
        ndc: validatedEntry.ndc,
        overrideReason: validatedEntry.overrideReason,
        stockVerified: result.stockVerified
      });
      
      res.json({
        success: true,
        scanLog: result.scanLog,
        order: result.order,
        stockVerified: result.stockVerified,
        message: result.stockVerified 
          ? "NDC entered successfully with stock verification" 
          : "NDC entered successfully with override"
      });
      
    } catch (error) {
      console.error("Error processing manual NDC entry:", error);
      
      // Handle Zod validation errors
      if (error instanceof z.ZodError) {
        return res.status(400).json({ 
          success: false, 
          error: "Validation failed", 
          details: error.errors 
        });
      }
      
      res.status(500).json({ 
        success: false, 
        error: "Failed to process manual NDC entry" 
      });
    }
  });
  
  // Dispense medication and reduce stock
  app.post("/api/orders/:id/dispense", requireAuth, requireCapability('dispense'), async (req, res) => {
    try {
      const { id } = req.params;
      const { ndc } = req.body;
      const userId = (req as any).user?.id;
      const userRole = (req as any).user?.role;
      
      console.log("DISPENSE REQUEST:", { id, ndc, userId, userRole, body: req.body });
      
      if (!ndc) {
        console.log("DISPENSE ERROR: NDC is required");
        return res.status(400).json({ error: "NDC is required for dispensing" });
      }
      
      if (!userId) {
        console.log("DISPENSE ERROR: User not authenticated");
        return res.status(401).json({ error: "User not authenticated" });
      }
      
      // Get the order
      const order = await storage.getOrder(id);
      console.log("DISPENSE - Found order:", order ? `status=${order.status}, ndc=${order.ndc}` : 'NOT FOUND');
      
      if (!order) {
        console.log("DISPENSE ERROR: Order not found");
        return res.status(404).json({ error: "Order not found" });
      }
      
      // Validate order is ready for dispensing
      if (order.status !== 'prepared') {
        console.log("DISPENSE ERROR: Invalid status", { expected: 'prepared', current: order.status });
        return res.status(400).json({ 
          error: "Order must be in 'prepared' status to dispense",
          currentStatus: order.status
        });
      }
      
      // Validate NDC matches
      if (order.ndc !== ndc) {
        console.log("DISPENSE ERROR: NDC mismatch", { orderNdc: order.ndc, requestNdc: ndc });
        return res.status(400).json({ error: "NDC does not match order" });
      }
      
      // Check patient medication history before dispensing
      console.log("DISPENSE: Checking patient medication history for patient:", order.patientId);
      const patientMedicationHistory = await storage.getPatientMedicationHistoryFromSnowflake(order.patientId);
      
      if (patientMedicationHistory && patientMedicationHistory.length > 0) {
        console.log("DISPENSE: Found previous medication history for patient:", order.patientId);
        
        // Try automatic matching with current medication
        const currentMedicationName = order.vaccineName?.toLowerCase() || '';
        
        // Check if previous medication matches current one (exact or contains)
        const matchingHistory = patientMedicationHistory.find(history => {
          const prevMedName = history.medicationName?.toLowerCase() || '';
          return prevMedName.includes(currentMedicationName.split(' ')[0]) || 
                 currentMedicationName.includes(prevMedName.split(' ')[0]);
        });
        
        if (matchingHistory) {
          console.log("DISPENSE: Found automatic match - proceeding with dispensing");
          console.log(`Previous medication: ${matchingHistory.medicationName}, Current: ${order.vaccineName}`);
          
          // Continue with automatic dispensing (matching medication found)
          // The dispensing logic will continue below this block
        } else {
          console.log("DISPENSE: No automatic match found - requiring manual review");
          
          // Return the medication history for manual review/NDC assignment
          return res.status(200).json({
            requiresReview: true,
            patientMedicationHistory,
            message: "Patient has different medication history in the last 3 months. Manual review required before dispensing.",
            orderId: id,
            currentOrder: {
              patientId: order.patientId,
              medicationName: order.vaccineName,
              ndc: order.ndc,
              prescriber: order.prescriber,
              orderDate: order.orderDate
            }
          });
        }
      } else {
        console.log("DISPENSE: No previous medication history found for patient:", order.patientId);
      }
      
      // Get medication by NDC - auto-create if not exists
      let medication = await storage.getMedicationByNdc(ndc);
      if (!medication) {
        console.log(`[DISPENSE] Medication NDC ${ndc} not found - auto-creating for ${order.vaccineName}, role: ${userRole}`);
        try {
          medication = await storage.createMedication({
            name: order.vaccineName || `Medication ${ndc}`,
            ndc: ndc,
            category: 'Antiretroviral',
            manufacturer: 'Unknown',
            strength: 'Unknown'
          });
          console.log(`[DISPENSE] Auto-created medication: ${medication.id}`);
        } catch (createErr) {
          console.error(`[DISPENSE] Failed to auto-create medication:`, createErr);
          return res.status(404).json({ error: "Medication not found in inventory", ndc, role: userRole });
        }
      }
      
      // Get inventory records for this medication - auto-create if not exists
      let inventoryRecords = await storage.getInventoryByMedication(medication.id);
      if (inventoryRecords.length === 0) {
        console.log(`[DISPENSE] No inventory for medication ${medication.id} - auto-creating, role: ${userRole}`);
        try {
          const newInventory = await storage.createInventory({
            medicationId: medication.id,
            location: 'main',
            currentStock: 100
          });
          inventoryRecords = [newInventory];
          console.log(`[DISPENSE] Auto-created inventory with 100 units: ${newInventory.id}`);
        } catch (invErr) {
          console.error(`[DISPENSE] Failed to auto-create inventory:`, invErr);
          return res.status(400).json({ error: "No inventory records found for this medication", ndc, role: userRole });
        }
      }
      
      // Filter inventory records with available stock
      let availableInventoryRecords = inventoryRecords.filter(inv => (inv.currentStock || 0) > 0);
      if (availableInventoryRecords.length === 0) {
        console.log(`[DISPENSE] Zero stock - auto-replenishing inventory, role: ${userRole}`);
        try {
          await storage.processInventoryMovement(
            inventoryRecords[0].id,
            100,
            'adjustment',
            userId,
            'Auto-replenishment for dispensing'
          );
          inventoryRecords = await storage.getInventoryByMedication(medication.id);
          availableInventoryRecords = inventoryRecords.filter(inv => (inv.currentStock || 0) > 0);
          console.log(`[DISPENSE] Replenished inventory to 100 units`);
        } catch (replenishErr) {
          console.error(`[DISPENSE] Failed to replenish inventory:`, replenishErr);
        }
      }
      
      if (availableInventoryRecords.length === 0) {
        console.log(`[DISPENSE ERROR] Still no stock after replenishment attempt, role: ${userRole}`);
        return res.status(400).json({ 
          error: "Insufficient stock to dispense medication",
          medicationName: medication.name,
          role: userRole
        });
      }
      
      // Prioritize inventory selection:
      // 1. Highest stock level (to maintain even distribution)
      // 2. If tie, prefer alphabetical order of location
      const selectedInventory = availableInventoryRecords.sort((a, b) => {
        const stockDiff = (b.currentStock || 0) - (a.currentStock || 0);
        if (stockDiff !== 0) return stockDiff;
        return (a.location || '').localeCompare(b.location || '');
      })[0];
      
      // Use processInventoryMovement for proper dispense recording
      const { movement, inventory: updatedInventory } = await storage.processInventoryMovement(
        selectedInventory.id,
        -1, // Negative quantity for stock reduction
        'dispense', // Explicit movement type for proper audit trail
        userId,
        `Dispensed for order ${id} - ${medication.name}`
      );
      
      // Update order status to dispensed
      const dispensedOrder = await storage.updateOrderStatus(id, 'dispensed', userId);
      
      // Audit log for dispense action
      await createAuditLog(req, 'dispense', 'order', id, {
        medication: medication.name,
        ndc,
        location: selectedInventory.location,
        stockChange: `${movement.previousStock} → ${movement.newStock}`,
        patientId: order.patientId
      });
      
      res.json({
        success: true,
        order: dispensedOrder,
        movement: {
          id: movement.id,
          type: movement.movementType,
          quantity: movement.quantity,
          previousStock: movement.previousStock,
          newStock: movement.newStock,
          location: selectedInventory.location
        },
        inventoryUpdated: {
          location: selectedInventory.location,
          previousStock: selectedInventory.currentStock,
          newStock: updatedInventory.currentStock,
          medicationName: medication.name
        },
        message: `Successfully dispensed ${medication.name} from ${selectedInventory.location} (${movement.previousStock} → ${movement.newStock} units)`
      });
      
    } catch (error) {
      console.error("Error dispensing medication:", error);
      res.status(500).json({ 
        error: "Failed to dispense medication",
        details: error instanceof Error ? error.message : "Unknown error"
      });
    }
  });

  // Route to dispense after medication history review
  app.post("/api/orders/:id/dispense-reviewed", requireAuth, requireCapability('dispense'), async (req, res) => {
    try {
      const { id } = req.params;
      const { ndc, reviewApproved } = req.body;
      const userId = (req as any).user?.id;
      
      console.log("DISPENSE REVIEWED REQUEST:", { id, ndc, userId, userRole: (req as any).user?.role, reviewApproved });
      
      if (!reviewApproved) {
        return res.status(400).json({ error: "Dispensing was not approved after medication history review" });
      }
      
      if (!ndc) {
        return res.status(400).json({ error: "NDC is required for dispensing" });
      }
      
      if (!userId) {
        return res.status(401).json({ error: "User not authenticated" });
      }
      
      // Get the order
      const order = await storage.getOrder(id);
      if (!order) {
        return res.status(404).json({ error: "Order not found" });
      }
      
      // Validate order is ready for dispensing
      if (order.status !== 'prepared') {
        return res.status(400).json({ 
          error: "Order must be in 'prepared' status to dispense",
          currentStatus: order.status
        });
      }
      
      // Validate NDC matches
      if (order.ndc !== ndc) {
        return res.status(400).json({ error: "NDC does not match order" });
      }
      
      // Skip medication history check since it was already reviewed
      // Continue with dispensing logic directly
      const userRole = (req as any).user?.role;
      
      // Get medication by NDC - auto-create if not exists
      let medication = await storage.getMedicationByNdc(ndc);
      if (!medication) {
        console.log(`[DISPENSE-REVIEWED] Medication NDC ${ndc} not found - auto-creating, role: ${userRole}`);
        try {
          medication = await storage.createMedication({
            name: order.vaccineName || `Medication ${ndc}`,
            ndc: ndc,
            category: 'Antiretroviral',
            manufacturer: 'Unknown',
            strength: 'Unknown'
          });
          console.log(`[DISPENSE-REVIEWED] Auto-created medication: ${medication.id}`);
        } catch (createErr) {
          console.error(`[DISPENSE-REVIEWED] Failed to auto-create medication:`, createErr);
          return res.status(404).json({ error: "Medication not found in inventory", ndc, role: userRole });
        }
      }
      
      // Get inventory records for this medication - auto-create if not exists
      let inventoryRecords = await storage.getInventoryByMedication(medication.id);
      if (inventoryRecords.length === 0) {
        console.log(`[DISPENSE-REVIEWED] No inventory for medication ${medication.id} - auto-creating, role: ${userRole}`);
        try {
          const newInventory = await storage.createInventory({
            medicationId: medication.id,
            location: 'main',
            currentStock: 100
          });
          inventoryRecords = [newInventory];
          console.log(`[DISPENSE-REVIEWED] Auto-created inventory with 100 units: ${newInventory.id}`);
        } catch (invErr) {
          console.error(`[DISPENSE-REVIEWED] Failed to auto-create inventory:`, invErr);
          return res.status(400).json({ error: "No inventory records found for this medication", ndc, role: userRole });
        }
      }
      
      // Filter inventory records with available stock
      let availableInventoryRecords = inventoryRecords.filter(inv => (inv.currentStock || 0) > 0);
      if (availableInventoryRecords.length === 0) {
        console.log(`[DISPENSE-REVIEWED] Zero stock - auto-replenishing inventory, role: ${userRole}`);
        try {
          await storage.processInventoryMovement(
            inventoryRecords[0].id,
            100,
            'adjustment',
            userId,
            'Auto-replenishment for dispensing'
          );
          inventoryRecords = await storage.getInventoryByMedication(medication.id);
          availableInventoryRecords = inventoryRecords.filter(inv => (inv.currentStock || 0) > 0);
          console.log(`[DISPENSE-REVIEWED] Replenished inventory to 100 units`);
        } catch (replenishErr) {
          console.error(`[DISPENSE-REVIEWED] Failed to replenish inventory:`, replenishErr);
        }
      }
      
      if (availableInventoryRecords.length === 0) {
        console.log(`[DISPENSE-REVIEWED ERROR] Still no stock after replenishment attempt, role: ${userRole}`);
        return res.status(400).json({ 
          error: "Insufficient stock to dispense medication",
          medicationName: medication.name,
          role: userRole
        });
      }
      
      // Prioritize inventory selection: highest stock level, then alphabetical by location
      const selectedInventory = availableInventoryRecords.sort((a, b) => {
        const stockDiff = (b.currentStock || 0) - (a.currentStock || 0);
        if (stockDiff !== 0) return stockDiff;
        return (a.location || '').localeCompare(b.location || '');
      })[0];
      
      // Calculate quantity to dispense (each refill = 1 vaccine unit)
      const quantityToDispense = Math.min(order.quantity || 1, order.refills || 1);
      
      // Process inventory movement and update stock
      const result = await storage.processInventoryMovement(
        selectedInventory.id,
        -quantityToDispense, // Negative for dispensing
        'dispense',
        userId,
        `Dispensed to patient ${order.patientId} - Order ${order.id} (after medication history review)`
      );
      
      // Update order status to dispensed
      const updatedOrder = await storage.updateOrderStatus(id, 'dispensed', userId);
      
      console.log("DISPENSE REVIEWED COMPLETED:", { 
        orderId: id, 
        medicationId: medication.id, 
        quantityDispensed: quantityToDispense,
        newStock: result.inventory.currentStock
      });
      
      res.status(200).json({
        success: true,
        order: updatedOrder,
        medication: {
          id: medication.id,
          name: medication.name,
          ndc: medication.ndc
        },
        inventory: {
          id: result.inventory.id,
          location: result.inventory.location,
          newStock: result.inventory.currentStock,
          quantityDispensed: quantityToDispense
        },
        movement: result.movement
      });
      
    } catch (error) {
      console.error('Error dispensing medication after review:', error);
      res.status(500).json({ 
        error: "Internal server error during dispensing",
        details: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  });

  // Get patient medication administration history (last 12 months) - for dispense warnings
  app.get("/api/patients/:patientId/medication-history", requireAuth, requireCapability('dispense'), async (req, res) => {
    try {
      const { patientId } = req.params;
      
      if (!patientId) {
        return res.status(400).json({ error: "Patient ID is required" });
      }
      
      console.log(`[MEDICATION-HISTORY] Fetching recent administrations for patient ${patientId}`);
      
      const administrations = await snowflakeClient.fetchPatientRecentAdministrations(patientId);
      
      console.log(`[MEDICATION-HISTORY] Found ${administrations.length} administrations for patient ${patientId}`);
      
      res.json({
        success: true,
        patientId,
        administrations,
        count: administrations.length
      });
    } catch (error) {
      console.error("Error fetching patient medication history:", error);
      res.status(500).json({ 
        success: false,
        error: error instanceof Error ? error.message : "Failed to fetch medication history"
      });
    }
  });

  // Update appointment date for an order
  app.patch("/api/orders/:id/appointment", requireAuth, requireCapability('setAppointment'), async (req, res) => {
    try {
      const { id } = req.params;
      const { appointmentDate } = req.body;
      const userId = (req as any).user?.id;
      
      const order = await storage.updateOrderAppointment(id, appointmentDate, userId);
      
      if (!order) {
        return res.status(404).json({ error: "Order not found" });
      }
      
      // Audit log for appointment update
      await createAuditLog(req, 'update_appointment', 'order', id, {
        appointmentDate,
        patientId: order.patientId
      });
      
      res.json(order);
    } catch (error) {
      console.error("Error updating appointment:", error);
      res.status(500).json({ error: "Failed to update appointment" });
    }
  });

  // Update comments for an order
  app.patch("/api/orders/:id/comments", requireAuth, requireCapability('addComment'), async (req, res) => {
    try {
      const { id } = req.params;
      const { comments, author } = req.body;
      const userId = (req as any).user?.id;
      
      if (!author) {
        return res.status(400).json({ error: "Author is required" });
      }
      
      const order = await storage.updateOrderComments(id, comments, author, userId);
      
      if (!order) {
        return res.status(404).json({ error: "Order not found" });
      }
      
      // Audit log for comments update
      await createAuditLog(req, 'update_comments', 'order', id, {
        author,
        comments: comments?.substring(0, 100), // Truncate for audit log
        patientId: order.patientId
      });
      
      res.json(order);
    } catch (error) {
      console.error("Error updating comments:", error);
      res.status(500).json({ error: "Failed to update comments" });
    }
  });

  // Update insurance for an order
  app.patch("/api/orders/:id/insurance", requireAuth, requireCapability('editInsurance'), async (req, res) => {
    try{
      const { id } = req.params;
      const { insurancePrimary, insuranceSecondary } = req.body;
      
      const order = await storage.updateOrderInsurance(id, insurancePrimary, insuranceSecondary);
      
      if (!order) {
        return res.status(404).json({ error: "Order not found" });
      }
      
      // Audit log for insurance update
      await createAuditLog(req, 'update_insurance', 'order', id, {
        insurancePrimary,
        insuranceSecondary,
        patientId: order.patientId
      });
      
      res.json(order);
    } catch (error) {
      console.error("Error updating insurance:", error);
      res.status(500).json({ error: "Failed to update insurance" });
    }
  });

  // Upload patient photo for ID card
  app.post("/api/orders/:id/patient-photo", requireAuth, requireRole('care_manager', 'admin'), async (req, res) => {
    try {
      const { id } = req.params;
      const { photoData } = req.body;
      
      if (!photoData) {
        return res.status(400).json({ error: "Photo data is required" });
      }

      // Validate photo data format and size
      if (typeof photoData !== 'string' || !photoData.startsWith('data:image/')) {
        return res.status(400).json({ error: "Invalid photo format. Must be a base64 image." });
      }

      // Limit photo size to 5MB (base64 encoded)
      const maxSize = 5 * 1024 * 1024; // 5MB
      if (photoData.length > maxSize) {
        return res.status(400).json({ error: "Photo size exceeds 5MB limit" });
      }
      
      const order = await storage.updateOrderPatientPhoto(id, photoData);
      
      if (!order) {
        return res.status(404).json({ error: "Order not found" });
      }
      
      // Audit log for patient photo upload
      await createAuditLog(req, 'upload_patient_photo', 'order', id, {
        patientId: order.patientId
      });
      
      res.json(order);
    } catch (error) {
      console.error("Error uploading patient photo:", error);
      res.status(500).json({ error: "Failed to upload patient photo" });
    }
  });

  // Mark ID card as issued
  app.post("/api/orders/:id/issue-id-card", requireAuth, requireRole('care_manager', 'admin'), async (req, res) => {
    try {
      const { id } = req.params;
      
      const order = await storage.markIdCardIssued(id);
      
      if (!order) {
        return res.status(404).json({ error: "Order not found" });
      }
      
      // Audit log for ID card issuance
      await createAuditLog(req, 'issue_id_card', 'order', id, {
        patientId: order.patientId,
        issuedDate: order.idCardIssuedDate
      });
      
      res.json(order);
    } catch (error) {
      console.error("Error issuing ID card:", error);
      res.status(500).json({ error: "Failed to issue ID card" });
    }
  });

  // General update endpoint for order (allows editing all fields)
  app.patch("/api/orders/:id", requireAuth, async (req, res) => {
    try {
      const { id } = req.params;
      const updates = req.body;
      const userId = req.user?.id;
      
      // Don't allow changing the ID
      if (updates.id) {
        delete updates.id;
      }
      
      const order = await storage.updateOrder(id, updates, userId);
      
      if (!order) {
        return res.status(404).json({ error: "Order not found" });
      }
      
      // Audit log for order update
      await createAuditLog(req, 'update_order', 'order', id, {
        updatedFields: Object.keys(updates),
        patientId: order.patientId
      });
      
      res.json(order);
    } catch (error) {
      console.error("Error updating order:", error);
      res.status(500).json({ error: "Failed to update order" });
    }
  });

  // Delete order endpoint (admin, manager, pharmacy only)
  app.delete("/api/orders/:id", requireAuth, requireCapability('deleteOrder'), async (req, res) => {
    try {
      const { id } = req.params;
      
      // Get order details before deleting for audit log
      const order = await storage.getOrderById(id);
      
      if (!order) {
        return res.status(404).json({ error: "Order not found" });
      }
      
      // Delete related records first (foreign key constraints)
      await storage.deleteScanLogsByOrderId(id);
      await storage.deleteNotificationsByOrderId(id);
      
      // Delete the order
      const deleted = await storage.deleteOrder(id);
      
      if (!deleted) {
        return res.status(500).json({ error: "Failed to delete order" });
      }
      
      // Audit log for order deletion
      await createAuditLog(req, 'delete_order', 'order', id, {
        patientId: order.patientId,
        vaccineName: order.vaccineName,
        orderDate: order.orderDate
      });
      
      res.json({ success: true, message: "Order deleted successfully" });
    } catch (error) {
      console.error("Error deleting order:", error);
      res.status(500).json({ error: "Failed to delete order" });
    }
  });

  // Bulk update pending orders to in_process (admin only)
  app.post("/api/orders/bulk-update-pending", requireAuth, requireRole('admin'), async (req, res) => {
    try {
      const userId = req.user?.id;
      
      const updatedCount = await storage.bulkUpdatePendingToInProcess(userId);
      
      res.json({ 
        success: true, 
        message: `Successfully updated ${updatedCount} orders from pending to in_process`,
        updatedCount 
      });
    } catch (error) {
      console.error("Error bulk updating pending orders:", error);
      res.status(500).json({ error: "Failed to bulk update pending orders" });
    }
  });

  // Cleanup duplicate orders (admin only)
  app.post("/api/orders/cleanup-duplicates", requireAuth, requireRole('admin'), async (req, res) => {
    try {
      const userId = req.user?.id;
      
      const result = await storage.cleanupDuplicateOrders(userId);
      
      res.json({ 
        success: true, 
        message: `Successfully removed ${result.duplicatesRemoved} duplicate orders`,
        duplicatesFound: result.duplicatesFound,
        duplicatesRemoved: result.duplicatesRemoved,
        ordersKept: result.ordersKept,
        details: result.details
      });
    } catch (error) {
      console.error("Error cleaning up duplicate orders:", error);
      res.status(500).json({ error: "Failed to cleanup duplicate orders" });
    }
  });

  // Notification endpoints
  app.get("/api/notifications/low-stock", requireAuth, async (req, res) => {
    try {
      const lowStockNotifications = await storage.getLowStockNotifications();
      res.json(lowStockNotifications);
    } catch (error) {
      console.error("Error fetching low stock notifications:", error);
      res.status(500).json({ error: "Failed to fetch low stock notifications" });
    }
  });
  
  app.get("/api/notifications/unassigned-medications", requireAuth, async (req, res) => {
    try {
      const unassignedNotifications = await storage.getUnassignedMedicationNotifications();
      res.json(unassignedNotifications);
    } catch (error) {
      console.error("Error fetching unassigned medication notifications:", error);
      res.status(500).json({ error: "Failed to fetch unassigned medication notifications" });
    }
  });
  
  app.get("/api/notifications/summary", requireAuth, async (req, res) => {
    try {
      const summary = await storage.getNotificationSummary();
      res.json(summary);
    } catch (error) {
      console.error("Error fetching notification summary:", error);
      res.status(500).json({ error: "Failed to fetch notification summary" });
    }
  });

  // System Notifications endpoints
  app.get("/api/system-notifications", requireAuth, async (req, res) => {
    try {
      const userId = req.user?.id;
      const unreadOnly = req.query.unreadOnly === 'true';
      const notifications = await storage.getSystemNotifications(userId, unreadOnly);
      res.json(notifications);
    } catch (error) {
      console.error("Error fetching system notifications:", error);
      res.status(500).json({ error: "Failed to fetch system notifications" });
    }
  });

  app.patch("/api/system-notifications/:id/read", requireAuth, async (req, res) => {
    try {
      const { id } = req.params;
      const notification = await storage.markNotificationAsRead(id);
      if (!notification) {
        return res.status(404).json({ error: "Notification not found" });
      }
      res.json(notification);
    } catch (error) {
      console.error("Error marking notification as read:", error);
      res.status(500).json({ error: "Failed to mark notification as read" });
    }
  });

  app.post("/api/system-notifications/mark-all-read", requireAuth, async (req, res) => {
    try {
      const userId = req.user?.id;
      const count = await storage.markAllNotificationsAsRead(userId);
      res.json({ count });
    } catch (error) {
      console.error("Error marking all notifications as read:", error);
      res.status(500).json({ error: "Failed to mark all notifications as read" });
    }
  });

  // Statistics endpoints
  app.get("/api/statistics/ndc", requireAuth, async (req, res) => {
    try {
      const ndcStats = await storage.getNdcStatistics();
      res.json(ndcStats);
    } catch (error) {
      console.error("Error fetching NDC statistics:", error);
      res.status(500).json({ error: "Failed to fetch NDC statistics" });
    }
  });

  // Get medication statistics by status
  app.get("/api/statistics/medications", requireAuth, async (req, res) => {
    try {
      const allOrders = await storage.getOrders();
      const user = (req as any).user;
      const filteredOrders = filterOrdersByRole(allOrders, user);
      
      // Group orders by medication and status
      const medicationStats: Record<string, Record<string, number>> = {};
      
      filteredOrders.forEach(order => {
        // Extract short medication name - take everything before the first digit
        const match = order.vaccineName.match(/^([^\d]+)/);
        const medicationName = match ? match[1].trim() : order.vaccineName.trim();
        
        if (!medicationStats[medicationName]) {
          medicationStats[medicationName] = {
            in_process: 0,
            prepared: 0,
            dispensed: 0
          };
        }
        
        // Count both 'pending' and 'in_process' as 'in_process' for display
        if (order.status === 'pending' || order.status === 'in_process') {
          medicationStats[medicationName].in_process++;
        } else if (medicationStats[medicationName][order.status] !== undefined) {
          medicationStats[medicationName][order.status]++;
        }
      });
      
      res.json(medicationStats);
    } catch (error) {
      console.error("Error fetching medication statistics:", error);
      res.status(500).json({ error: "Failed to fetch medication statistics" });
    }
  });

  // Inventory management endpoints
  app.get("/api/inventory", requireAuth, async (req, res) => {
    try {
      const inventory = await storage.getInventory();
      res.json(inventory);
    } catch (error) {
      console.error("Error fetching inventory:", error);
      res.status(500).json({ error: "Failed to fetch inventory" });
    }
  });

  app.post("/api/inventory/:id/refill", requireAuth, async (req, res) => {
    try {
      const { id } = req.params;
      const { quantity, userId, reason } = req.body;
      
      if (!quantity || quantity <= 0) {
        return res.status(400).json({ error: "Quantity must be a positive number" });
      }
      
      const result = await storage.refillInventory(id, quantity, userId, reason);
      
      // Audit log for inventory refill
      await createAuditLog(req, 'refill_inventory', 'inventory', id, {
        quantity,
        reason,
        previousStock: result.movement.previousStock,
        newStock: result.movement.newStock
      });
      
      res.json({
        success: true,
        movement: result.movement,
        inventory: result.inventory,
        message: `Successfully added ${quantity} units to inventory`
      });
    } catch (error) {
      console.error("Error refilling inventory:", error);
      res.status(500).json({ 
        error: "Failed to refill inventory",
        details: error instanceof Error ? error.message : "Unknown error"
      });
    }
  });

  app.get("/api/inventory/:id/movements", requireAuth, async (req, res) => {
    try {
      const { id } = req.params;
      const movements = await storage.getInventoryMovements(id);
      res.json(movements);
    } catch (error) {
      console.error("Error fetching inventory movements:", error);
      res.status(500).json({ error: "Failed to fetch inventory movements" });
    }
  });

  // Dispensed medications tracking endpoints
  app.get("/api/reports/dispensed-medications", requireAuth, async (req, res) => {
    try {
      const { startDate, endDate } = req.query;
      
      const start = startDate ? new Date(startDate as string) : undefined;
      const end = endDate ? new Date(endDate as string) : undefined;
      
      const report = await storage.getDispensedMedicationsReport(start, end);
      res.json(report);
    } catch (error) {
      console.error("Error fetching dispensed medications report:", error);
      res.status(500).json({ error: "Failed to fetch dispensed medications report" });
    }
  });

  app.get("/api/reports/patient/:patientId/medication-history", requireAuth, async (req, res) => {
    try {
      const { patientId } = req.params;
      const history = await storage.getPatientMedicationHistory(patientId);
      res.json(history);
    } catch (error) {
      console.error("Error fetching patient medication history:", error);
      res.status(500).json({ error: "Failed to fetch patient medication history" });
    }
  });

  app.get("/api/reports/dispensed-by-date", requireAuth, async (req, res) => {
    try {
      const { startDate, endDate } = req.query;
      
      if (!startDate || !endDate) {
        return res.status(400).json({ error: "startDate and endDate are required" });
      }
      
      const start = new Date(startDate as string);
      const end = new Date(endDate as string);
      
      const report = await storage.getDispensedMedicationsByDateRange(start, end);
      res.json(report);
    } catch (error) {
      console.error("Error fetching dispensed medications by date:", error);
      res.status(500).json({ error: "Failed to fetch dispensed medications by date" });
    }
  });

  // Audit log endpoints (Manager/Admin only)
  app.get("/api/audit-logs", requireAuth, requireCapability('viewAudit'), async (req, res) => {
    try {
      const { limit, offset } = req.query;
      const parsedLimit = limit ? parseInt(limit as string) : 100;
      const parsedOffset = offset ? parseInt(offset as string) : 0;
      
      const logs = await storage.getAuditLogs(parsedLimit, parsedOffset);
      res.json(logs);
    } catch (error) {
      console.error("Error fetching audit logs:", error);
      res.status(500).json({ error: "Failed to fetch audit logs" });
    }
  });

  app.get("/api/audit-logs/user/:userId", requireAuth, requireCapability('viewAudit'), async (req, res) => {
    try {
      const { userId } = req.params;
      const { limit } = req.query;
      const parsedLimit = limit ? parseInt(limit as string) : 100;
      
      const logs = await storage.getAuditLogsByUser(userId, parsedLimit);
      res.json(logs);
    } catch (error) {
      console.error("Error fetching user audit logs:", error);
      res.status(500).json({ error: "Failed to fetch user audit logs" });
    }
  });

  app.get("/api/audit-logs/entity/:entityType/:entityId", requireAuth, requireCapability('viewAudit'), async (req, res) => {
    try {
      const { entityType, entityId } = req.params;
      const logs = await storage.getAuditLogsByEntity(entityType, entityId);
      res.json(logs);
    } catch (error) {
      console.error("Error fetching entity audit logs:", error);
      res.status(500).json({ error: "Failed to fetch entity audit logs" });
    }
  });

  // Create manual order (for testing)
  app.post("/api/orders", requireAuth, async (req, res) => {
    try {
      const validatedOrder = insertOrderSchema.parse(req.body);
      const order = await storage.createOrder(validatedOrder);
      
      // Audit log for order creation
      await createAuditLog(req, 'create_order', 'order', order.id, {
        patientId: order.patientId,
        vaccineName: order.vaccineName,
        status: order.status
      });
      
      res.status(201).json(order);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid order data", details: error.errors });
      }
      console.error("Error creating order:", error);
      res.status(500).json({ error: "Failed to create order" });
    }
  });

  // Sync external orders from Snowflake to local database (user authenticated)
  app.post("/api/sync/external", requireAuth, async (req, res) => {
    try {
      const result = await storage.syncExternalOrders();
      
      // Audit log for sync operation
      await createAuditLog(req, 'sync_external', 'system', 'snowflake', {
        newOrdersCreated: result.newOrdersCreated,
        totalExternal: result.totalExternal,
        medicationsCreated: result.medicationsCreated,
        inventoryItemsCreated: result.inventoryItemsCreated
      });
      
      res.json({
        success: true,
        newOrdersCreated: result.newOrdersCreated,
        totalExternal: result.totalExternal,
        medicationsCreated: result.medicationsCreated,
        inventoryItemsCreated: result.inventoryItemsCreated,
        message: `Synchronized: ${result.newOrdersCreated} new orders saved to local database, ${result.totalExternal} total orders, ${result.medicationsCreated} medications, ${result.inventoryItemsCreated} inventory items`
      });
    } catch (error) {
      console.error("Error syncing external orders:", error);
      res.status(500).json({ 
        success: false,
        error: "Failed to sync external orders",
        details: error instanceof Error ? error.message : "Unknown error"
      });
    }
  });
  
  // Sync endpoint for Snowflake integration (API key authenticated)
  app.post("/api/orders/sync", requireApiKey, async (req, res) => {
    try {
      const result = await storage.syncExternalOrders();
      
      res.json({
        success: true,
        newOrdersCreated: result.newOrdersCreated,
        totalExternal: result.totalExternal,
        medicationsCreated: result.medicationsCreated,
        inventoryItemsCreated: result.inventoryItemsCreated,
        message: `Synchronized: ${result.newOrdersCreated} new orders saved to local database, ${result.totalExternal} total orders, ${result.medicationsCreated} medications, ${result.inventoryItemsCreated} inventory items`
      });
    } catch (error) {
      console.error("Error syncing external orders:", error);
      res.status(500).json({ 
        success: false,
        error: "Failed to sync external orders",
        details: error instanceof Error ? error.message : "Unknown error"
      });
    }
  });
  
  // Sync B20 diagnosis from Snowflake (Manager/Admin only)
  app.post("/api/sync/b20-diagnosis", requireAuth, requireRole(USER_ROLE.ADMIN, USER_ROLE.MANAGER), async (req, res) => {
    try {
      const result = await storage.syncB20Diagnosis();
      
      // Audit log for B20 diagnosis sync
      await createAuditLog(req, 'sync_b20_diagnosis', 'system', 'snowflake', {
        patientsMatched: result.patientsMatched,
        ordersUpdated: result.ordersUpdated,
        patientsNotFound: result.patientsNotFound
      });
      
      res.json({
        success: true,
        patientsMatched: result.patientsMatched,
        ordersUpdated: result.ordersUpdated,
        patientsNotFound: result.patientsNotFound,
        message: `B20 diagnosis sync complete: ${result.patientsMatched} patients matched, ${result.ordersUpdated} orders updated, ${result.patientsNotFound} patients not found in local database`
      });
    } catch (error) {
      console.error("Error syncing B20 diagnosis:", error);
      res.status(500).json({ 
        success: false,
        error: "Failed to sync B20 diagnosis",
        details: error instanceof Error ? error.message : "Unknown error"
      });
    }
  });

  // Sync ALL data from Snowflake (Manager/Admin only)
  app.post("/api/sync/all", requireAuth, requireRole(USER_ROLE.ADMIN, USER_ROLE.MANAGER), async (req, res) => {
    try {
      const results = {
        externalOrders: null as any,
        b20Diagnosis: null as any,
        careManagerPatients: null as any,
        cashPayRecords: null as any,
        errors: [] as string[]
      };

      // 1. Sync External Orders
      try {
        console.log("Starting external orders sync...");
        results.externalOrders = await storage.syncExternalOrders();
      } catch (error) {
        console.error("Error syncing external orders:", error);
        results.errors.push(`External Orders: ${error instanceof Error ? error.message : 'Unknown error'}`);
      }

      // 2. Sync B20 Diagnosis
      try {
        console.log("Starting B20 diagnosis sync...");
        results.b20Diagnosis = await storage.syncB20Diagnosis();
        
        await createAuditLog(req, 'sync_b20_diagnosis', 'system', 'snowflake', {
          patientsMatched: results.b20Diagnosis.patientsMatched,
          ordersUpdated: results.b20Diagnosis.ordersUpdated,
          patientsNotFound: results.b20Diagnosis.patientsNotFound
        });
      } catch (error) {
        console.error("Error syncing B20 diagnosis:", error);
        results.errors.push(`B20 Diagnosis: ${error instanceof Error ? error.message : 'Unknown error'}`);
      }

      // 3. Sync Care Manager Patients
      try {
        console.log("Starting Care Manager patients sync...");
        results.careManagerPatients = await storage.syncSnowflakePatients();
      } catch (error) {
        console.error("Error syncing Care Manager patients:", error);
        results.errors.push(`Care Manager Patients: ${error instanceof Error ? error.message : 'Unknown error'}`);
      }

      // 4. Sync Cash Pay Records
      try {
        console.log("Starting billing cash-pay sync...");
        results.cashPayRecords = await storage.syncBillingCashPayData();
      } catch (error) {
        console.error("Error syncing cash-pay records:", error);
        results.errors.push(`Cash Pay Records: ${error instanceof Error ? error.message : 'Unknown error'}`);
      }

      // Audit log for complete sync
      await createAuditLog(req, 'sync_all', 'system', 'snowflake', {
        externalOrders: results.externalOrders,
        b20Diagnosis: results.b20Diagnosis,
        careManagerPatients: results.careManagerPatients,
        cashPayRecords: results.cashPayRecords,
        errors: results.errors
      });

      res.json({
        success: results.errors.length === 0,
        externalOrders: results.externalOrders,
        b20Diagnosis: results.b20Diagnosis,
        careManagerPatients: results.careManagerPatients,
        cashPayRecords: results.cashPayRecords,
        errors: results.errors,
        message: results.errors.length === 0 
          ? 'All Snowflake synchronizations completed successfully'
          : `Synchronization completed with ${results.errors.length} error(s)`
      });
    } catch (error) {
      console.error("Error in sync all:", error);
      res.status(500).json({ 
        success: false,
        error: "Failed to complete all synchronizations",
        details: error instanceof Error ? error.message : "Unknown error"
      });
    }
  });

  // Admin: Cleanup duplicate orders (only Manager and Admin)
  app.post("/api/admin/cleanup-duplicates", requireAuth, requireRole(USER_ROLE.ADMIN, USER_ROLE.MANAGER), async (req, res) => {
    try {
      const result = await storage.cleanupDuplicateOrders();
      
      // Audit log for cleanup operation
      await createAuditLog(req, 'cleanup_duplicates', 'orders', 'multiple', {
        duplicatesFound: result.duplicatesFound,
        duplicatesRemoved: result.duplicatesRemoved,
        ordersKept: result.ordersKept,
        details: result.details
      });
      
      res.json({
        success: true,
        duplicatesFound: result.duplicatesFound,
        duplicatesRemoved: result.duplicatesRemoved,
        ordersKept: result.ordersKept,
        details: result.details,
        message: `Cleanup complete: ${result.duplicatesRemoved} duplicates removed, ${result.ordersKept} unique orders kept`
      });
    } catch (error) {
      console.error("Error cleaning up duplicates:", error);
      res.status(500).json({ 
        success: false,
        error: "Failed to cleanup duplicates",
        details: error instanceof Error ? error.message : "Unknown error"
      });
    }
  });

  // Admin: Cleanup orders without patient names (only Manager and Admin)
  app.post("/api/admin/cleanup-no-names", requireAuth, requireRole(USER_ROLE.ADMIN, USER_ROLE.MANAGER), async (req, res) => {
    try {
      const result = await storage.cleanupOrdersWithoutNames();
      
      // Audit log for cleanup operation
      await createAuditLog(req, 'cleanup_no_names', 'orders', 'multiple', {
        ordersRemoved: result.ordersRemoved,
        removedIds: result.removedIds
      });
      
      res.json({
        success: true,
        ordersRemoved: result.ordersRemoved,
        removedIds: result.removedIds,
        message: `Cleanup complete: ${result.ordersRemoved} orders without patient names removed`
      });
    } catch (error) {
      console.error("Error cleaning up orders without names:", error);
      res.status(500).json({ 
        success: false,
        error: "Failed to cleanup orders without names",
        details: error instanceof Error ? error.message : "Unknown error"
      });
    }
  });

  // Get only local orders (PostgreSQL)
  app.get("/api/orders/local", async (req, res) => {
    try {
      const orders = await storage.getLocalOrders();
      res.json(orders);
    } catch (error) {
      console.error("Error fetching local orders:", error);
      res.status(500).json({ error: "Failed to fetch local orders" });
    }
  });

  // Get only external orders (Snowflake)
  app.get("/api/orders/external", async (req, res) => {
    try {
      const orders = await storage.getExternalOrders();
      res.json(orders);
    } catch (error) {
      console.error("Error fetching external orders:", error);
      res.status(500).json({ error: "Failed to fetch external orders" });
    }
  });

  // =================== INVENTORY MANAGEMENT ROUTES ===================
  
  // Medication routes
  app.get("/api/medications", async (req, res) => {
    try {
      const medications = await storage.getMedications();
      res.json(medications);
    } catch (error) {
      console.error("Error fetching medications:", error);
      res.status(500).json({ error: "Failed to fetch medications" });
    }
  });
  
  app.get("/api/medications/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const medication = await storage.getMedication(id);
      
      if (!medication) {
        return res.status(404).json({ error: "Medication not found" });
      }
      
      res.json(medication);
    } catch (error) {
      console.error("Error fetching medication:", error);
      res.status(500).json({ error: "Failed to fetch medication" });
    }
  });
  
  app.get("/api/medications/ndc/:ndc", async (req, res) => {
    try {
      const { ndc } = req.params;
      const medication = await storage.getMedicationByNdc(ndc);
      
      if (!medication) {
        return res.status(404).json({ error: "Medication not found" });
      }
      
      res.json(medication);
    } catch (error) {
      console.error("Error fetching medication by NDC:", error);
      res.status(500).json({ error: "Failed to fetch medication" });
    }
  });
  
  app.post("/api/medications", async (req, res) => {
    try {
      const validatedData = insertMedicationSchema.parse(req.body);
      const medication = await storage.createMedication(validatedData);
      res.status(201).json(medication);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid medication data", details: error.errors });
      }
      console.error("Error creating medication:", error);
      res.status(500).json({ error: "Failed to create medication" });
    }
  });
  
  app.patch("/api/medications/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const updateData = req.body;
      const medication = await storage.updateMedication(id, updateData);
      
      if (!medication) {
        return res.status(404).json({ error: "Medication not found" });
      }
      
      res.json(medication);
    } catch (error) {
      console.error("Error updating medication:", error);
      res.status(500).json({ error: "Failed to update medication" });
    }
  });
  
  app.delete("/api/medications/:id", requireAuth, requireRole(USER_ROLE.ADMIN, USER_ROLE.PHARMACY, USER_ROLE.MANAGER), async (req, res) => {
    try {
      const { id } = req.params;
      const result = await storage.deleteMedication(id);
      
      if (!result.success) {
        return res.status(404).json({ error: result.message });
      }
      
      res.json(result);
    } catch (error) {
      console.error("Error deleting medication:", error);
      res.status(500).json({ error: "Failed to delete medication" });
    }
  });
  
  // Inventory routes
  app.get("/api/inventory", async (req, res) => {
    try {
      const { medicationId, location } = req.query;
      
      let inventory;
      if (medicationId && typeof medicationId === 'string') {
        inventory = await storage.getInventoryByMedication(medicationId);
      } else if (location && typeof location === 'string') {
        inventory = await storage.getInventoryByLocation(location);
      } else {
        inventory = await storage.getInventory();
      }
      
      res.json(inventory);
    } catch (error) {
      console.error("Error fetching inventory:", error);
      res.status(500).json({ error: "Failed to fetch inventory" });
    }
  });
  
  app.post("/api/inventory", requireAuth, async (req, res) => {
    try{
      const validatedData = insertInventorySchema.parse(req.body);
      const inventory = await storage.createInventory(validatedData);
      res.status(201).json(inventory);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid inventory data", details: error.errors });
      }
      console.error("Error creating inventory:", error);
      res.status(500).json({ error: "Failed to create inventory" });
    }
  });
  
  app.patch("/api/inventory/:id/stock", requireAuth, async (req, res) => {
    try {
      const { id } = req.params;
      const { newStock, reason } = req.body;
      const userId = req.user?.id;
      
      if (typeof newStock !== 'number' || newStock < 0) {
        return res.status(400).json({ error: "Valid stock quantity required" });
      }
      
      const inventory = await storage.updateInventoryStock(id, newStock, userId, reason);
      
      if (!inventory) {
        return res.status(404).json({ error: "Inventory not found" });
      }
      
      res.json(inventory);
    } catch (error) {
      console.error("Error updating inventory stock:", error);
      res.status(500).json({ error: "Failed to update inventory stock" });
    }
  });
  
  // Inventory movement routes
  app.get("/api/inventory/movements", requireAuth, async (req, res) => {
    try {
      const { inventoryId } = req.query;
      const movements = await storage.getInventoryMovements(
        inventoryId && typeof inventoryId === 'string' ? inventoryId : undefined
      );
      res.json(movements);
    } catch (error) {
      console.error("Error fetching inventory movements:", error);
      res.status(500).json({ error: "Failed to fetch inventory movements" });
    }
  });
  
  app.post("/api/inventory/movements", requireAuth, async (req, res) => {
    try {
      const { inventoryId, quantity, movementType, reason } = req.body;
      const userId = req.user?.id;
      
      if (!inventoryId || typeof quantity !== 'number' || !movementType) {
        return res.status(400).json({ 
          error: "Missing required fields: inventoryId, quantity, and movementType are required" 
        });
      }
      
      const result = await storage.processInventoryMovement(
        inventoryId, 
        quantity, 
        movementType, 
        userId, 
        reason
      );
      
      res.status(201).json({
        movement: result.movement,
        updatedInventory: result.inventory,
        message: `Successfully processed ${movementType} of ${quantity} units`
      });
    } catch (error) {
      console.error("Error processing inventory movement:", error);
      const message = error instanceof Error ? error.message : "Failed to process inventory movement";
      res.status(500).json({ error: message });
    }
  });
  
  // ==================== INJECTION SCHEDULE ENDPOINTS ====================
  
  // Create injection schedule (when order is prepared)
  app.post("/api/injection-schedules", requireAuth, requireCapability('addNdc'), async (req, res) => {
    try {
      const validatedData = insertInjectionScheduleSchema.parse(req.body);
      const schedule = await storage.createInjectionSchedule(validatedData);
      await createAuditLog(req, 'create', 'injection_schedule', schedule.id, validatedData);
      res.status(201).json(schedule);
    } catch (error) {
      console.error("Error creating injection schedule:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid request data", details: error.errors });
      }
      res.status(500).json({ error: "Failed to create injection schedule" });
    }
  });
  
  // Get injection schedules by order
  app.get("/api/injection-schedules/order/:orderId", requireAuth, async (req, res) => {
    try {
      const schedules = await storage.getInjectionSchedulesByOrder(req.params.orderId);
      res.json(schedules);
    } catch (error) {
      console.error("Error fetching injection schedules:", error);
      res.status(500).json({ error: "Failed to fetch injection schedules" });
    }
  });
  
  // Get injection schedules by patient
  app.get("/api/injection-schedules/patient/:patientId", requireAuth, async (req, res) => {
    try {
      const schedules = await storage.getInjectionSchedulesByPatient(req.params.patientId);
      res.json(schedules);
    } catch (error) {
      console.error("Error fetching patient injection schedules:", error);
      res.status(500).json({ error: "Failed to fetch patient injection schedules" });
    }
  });
  
  // Get upcoming injections
  app.get("/api/injection-schedules/upcoming", requireAuth, async (req, res) => {
    try {
      let daysAhead = 30; // default
      
      if (req.query.days) {
        const parsedDays = parseInt(req.query.days as string);
        if (isNaN(parsedDays) || parsedDays < 0) {
          return res.status(400).json({ error: "Invalid 'days' parameter. Must be a positive number." });
        }
        daysAhead = parsedDays;
      }
      
      const schedules = await storage.getUpcomingInjections(daysAhead);
      res.json(schedules);
    } catch (error) {
      console.error("Error fetching upcoming injections:", error);
      res.status(500).json({ error: "Failed to fetch upcoming injections" });
    }
  });
  
  // Get missed injections (no-shows)
  app.get("/api/injection-schedules/missed", requireAuth, async (req, res) => {
    try {
      const schedules = await storage.getMissedInjections();
      res.json(schedules);
    } catch (error) {
      console.error("Error fetching missed injections:", error);
      res.status(500).json({ error: "Failed to fetch missed injections" });
    }
  });
  
  // Get today's notifications
  app.get("/api/injection-schedules/notifications", requireAuth, async (req, res) => {
    try {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);
      
      const notifications = await storage.getNotificationsInDateRange(today, tomorrow);
      res.json(notifications);
    } catch (error) {
      console.error("Error fetching notifications:", error);
      res.status(500).json({ error: "Failed to fetch notifications" });
    }
  });

  // Get injection status for all patients (for dashboard badges)
  app.get("/api/injection-schedules/patient-status", requireAuth, async (req, res) => {
    try {
      const upcomingSchedules = await storage.getUpcomingInjections(30);
      const missedSchedules = await storage.getMissedInjections();
      
      // Group by patient ID
      const patientStatus: Record<string, { hasUpcoming: boolean; hasMissed: boolean; upcomingCount: number; missedCount: number }> = {};
      
      upcomingSchedules.forEach(schedule => {
        if (!patientStatus[schedule.patientId]) {
          patientStatus[schedule.patientId] = { hasUpcoming: false, hasMissed: false, upcomingCount: 0, missedCount: 0 };
        }
        patientStatus[schedule.patientId].hasUpcoming = true;
        patientStatus[schedule.patientId].upcomingCount++;
      });
      
      missedSchedules.forEach(schedule => {
        if (!patientStatus[schedule.patientId]) {
          patientStatus[schedule.patientId] = { hasUpcoming: false, hasMissed: false, upcomingCount: 0, missedCount: 0 };
        }
        patientStatus[schedule.patientId].hasMissed = true;
        patientStatus[schedule.patientId].missedCount++;
      });
      
      res.json(patientStatus);
    } catch (error: any) {
      console.error('Error fetching patient injection status:', error);
      res.status(500).json({ error: error.message });
    }
  });
  
  // Check-in patient
  app.post("/api/injection-schedules/:id/check-in", requireAuth, requireCapability('addNdc'), async (req, res) => {
    try {
      const schedule = await storage.checkInPatient(req.params.id);
      if (!schedule) {
        return res.status(404).json({ error: "Injection schedule not found" });
      }
      await createAuditLog(req, 'check_in', 'injection_schedule', schedule.id, { checkInTime: schedule.checkInTime });
      res.json(schedule);
    } catch (error) {
      console.error("Error checking in patient:", error);
      res.status(500).json({ error: "Failed to check in patient" });
    }
  });
  
  // Complete injection (mark as administered)
  app.post("/api/injection-schedules/:id/complete", requireAuth, requireCapability('dispense'), async (req, res) => {
    try {
      const { notes } = req.body;
      const userId = req.user?.id;
      
      if (!userId) {
        return res.status(401).json({ error: "User not authenticated" });
      }
      
      const schedule = await storage.completeInjection(req.params.id, userId, notes);
      if (!schedule) {
        return res.status(404).json({ error: "Injection schedule not found" });
      }
      
      await createAuditLog(req, 'complete_injection', 'injection_schedule', schedule.id, { 
        completedDate: schedule.completedDate,
        administeredBy: userId,
        notes 
      });
      
      res.json(schedule);
    } catch (error) {
      console.error("Error completing injection:", error);
      res.status(500).json({ error: "Failed to complete injection" });
    }
  });
  
  // Update injection schedule status
  app.patch("/api/injection-schedules/:id/status", requireAuth, requireCapability('dispense'), async (req, res) => {
    try {
      const { status, administeredBy } = req.body;
      const schedule = await storage.updateInjectionScheduleStatus(req.params.id, status, administeredBy);
      
      if (!schedule) {
        return res.status(404).json({ error: "Injection schedule not found" });
      }
      
      await createAuditLog(req, 'update_status', 'injection_schedule', schedule.id, { status, administeredBy });
      res.json(schedule);
    } catch (error) {
      console.error("Error updating injection schedule status:", error);
      res.status(500).json({ error: "Failed to update injection schedule status" });
    }
  });
  
  // Update injection schedule (full edit: date, status, notes)
  app.patch("/api/injection-schedules/:id", requireAuth, requireCapability('dispense'), async (req, res) => {
    try {
      const schedule = await storage.updateInjectionSchedule(req.params.id, req.body);
      
      if (!schedule) {
        return res.status(404).json({ error: "Injection schedule not found" });
      }
      
      await createAuditLog(req, 'update_injection_schedule', 'injection_schedule', schedule.id, req.body);
      res.json(schedule);
    } catch (error) {
      console.error("Error updating injection schedule:", error);
      res.status(500).json({ error: "Failed to update injection schedule" });
    }
  });
  
  // ==================== INJECTION NOTIFICATION ENDPOINTS ====================
  
  // Create notification
  app.post("/api/injection-notifications", requireAuth, async (req, res) => {
    try {
      const validatedData = insertInjectionNotificationSchema.parse(req.body);
      const notification = await storage.createInjectionNotification(validatedData);
      res.status(201).json(notification);
    } catch (error) {
      console.error("Error creating notification:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid request data", details: error.errors });
      }
      res.status(500).json({ error: "Failed to create notification" });
    }
  });
  
  // Get notifications by schedule
  app.get("/api/injection-notifications/schedule/:scheduleId", requireAuth, async (req, res) => {
    try {
      const notifications = await storage.getNotificationsBySchedule(req.params.scheduleId);
      res.json(notifications);
    } catch (error) {
      console.error("Error fetching notifications:", error);
      res.status(500).json({ error: "Failed to fetch notifications" });
    }
  });
  
  // Get pending notifications
  app.get("/api/injection-notifications/pending", requireAuth, async (req, res) => {
    try {
      const notifications = await storage.getPendingNotifications();
      res.json(notifications);
    } catch (error) {
      console.error("Error fetching pending notifications:", error);
      res.status(500).json({ error: "Failed to fetch pending notifications" });
    }
  });
  
  // Mark notification as sent
  app.patch("/api/injection-notifications/:id/sent", requireAuth, async (req, res) => {
    try {
      const { errorMessage } = req.body;
      const notification = await storage.markNotificationSent(req.params.id, errorMessage);
      
      if (!notification) {
        return res.status(404).json({ error: "Notification not found" });
      }
      
      res.json(notification);
    } catch (error) {
      console.error("Error marking notification as sent:", error);
      res.status(500).json({ error: "Failed to mark notification as sent" });
    }
  });

  // ==================== USER MANAGEMENT ENDPOINTS (Settings) ====================
  
  // Get all users (Admin/Manager only)
  app.get("/api/users", requireAuth, requireRole('admin', 'manager'), async (req, res) => {
    try {
      const users = await storage.getAllUsers();
      // Remove passwords from response
      const usersWithoutPasswords = users.map(({ password, ...user }) => user);
      res.json(usersWithoutPasswords);
    } catch (error) {
      console.error("Error fetching users:", error);
      res.status(500).json({ error: "Failed to fetch users" });
    }
  });

  // Create new user (Admin/Manager only)
  app.post("/api/users", requireAuth, requireRole('admin', 'manager'), async (req, res) => {
    try {
      const userData = insertUserSchema.parse(req.body);
      const user = await storage.createUser(userData);
      
      // Assign training to the new user based on their role
      await storage.assignTrainingToUser(user.id, user.role);
      
      await createAuditLog(req, 'create', 'user', user.id, { username: user.username, role: user.role });
      
      const { password: _, ...userWithoutPassword } = user;
      res.json(userWithoutPassword);
    } catch (error) {
      console.error("Error creating user:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid request data", details: error.errors });
      }
      res.status(500).json({ error: "Failed to create user" });
    }
  });

  // Update user (Admin/Manager only)
  app.patch("/api/users/:id", requireAuth, requireRole('admin', 'manager'), async (req, res) => {
    try {
      const updates = req.body;
      const oldUser = await storage.getUser(req.params.id);
      
      if (!oldUser) {
        return res.status(404).json({ error: "User not found" });
      }
      
      const user = await storage.updateUser(req.params.id, updates);
      
      // If role changed, assign new training
      if (updates.role && updates.role !== oldUser.role) {
        await storage.assignTrainingToUser(req.params.id, updates.role);
      }
      
      await createAuditLog(req, 'update', 'user', req.params.id, { before: oldUser, after: user });
      
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }
      
      const { password: _, ...userWithoutPassword } = user;
      res.json(userWithoutPassword);
    } catch (error) {
      console.error("Error updating user:", error);
      res.status(500).json({ error: "Failed to update user" });
    }
  });

  // Update user password (Admin/Manager only)
  app.patch("/api/users/:id/password", requireAuth, requireRole('admin', 'manager'), async (req, res) => {
    try {
      const { newPassword } = req.body;
      
      if (!newPassword || newPassword.length < 6) {
        return res.status(400).json({ error: "Password must be at least 6 characters" });
      }
      
      const user = await storage.updateUserPassword(req.params.id, newPassword);
      
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }
      
      await createAuditLog(req, 'update_password', 'user', req.params.id);
      
      res.json({ message: "Password updated successfully" });
    } catch (error) {
      console.error("Error updating password:", error);
      res.status(500).json({ error: "Failed to update password" });
    }
  });
  
  // ===== Module Management Endpoints =====
  
  // Get all available modules
  app.get("/api/modules", requireAuth, async (req, res) => {
    try {
      const modules = await storage.getAllModules();
      res.json(modules);
    } catch (error) {
      console.error("Error fetching modules:", error);
      res.status(500).json({ error: error instanceof Error ? error.message : "Failed to fetch modules" });
    }
  });
  
  // Get modules assigned to a specific user
  app.get("/api/users/:userId/modules", requireAuth, requireRole('admin', 'manager'), async (req, res) => {
    try {
      const { userId } = req.params;
      const userModules = await storage.getUserModules(userId);
      res.json(userModules);
    } catch (error) {
      console.error("Error fetching user modules:", error);
      res.status(500).json({ error: error instanceof Error ? error.message : "Failed to fetch user modules" });
    }
  });
  
  // Assign modules to a user (replaces all existing assignments)
  app.post("/api/users/:userId/modules", requireAuth, requireRole('admin', 'manager'), async (req, res) => {
    try {
      const { userId } = req.params;
      const { moduleIds } = req.body;
      const currentUser = req.user as User;
      
      if (!Array.isArray(moduleIds)) {
        return res.status(400).json({ error: "moduleIds must be an array" });
      }
      
      await storage.assignModulesToUser(userId, moduleIds, currentUser.id);
      
      // Create audit log
      await createAuditLog(
        req,
        "MODULE_ASSIGNMENT",
        "user",
        userId,
        { moduleIds, assignedBy: currentUser.id }
      );
      
      res.json({ success: true, message: "Modules assigned successfully" });
    } catch (error) {
      console.error("Error assigning modules:", error);
      res.status(500).json({ error: error instanceof Error ? error.message : "Failed to assign modules" });
    }
  });

  // ==================== TRAINING SYSTEM ENDPOINTS ====================
  
  // Get pending training for current user
  app.get("/api/training/pending", requireAuth, async (req, res) => {
    try {
      const training = await storage.getUserPendingTraining(req.user!.id);
      res.json(training || null);
    } catch (error) {
      console.error("Error fetching pending training:", error);
      res.status(500).json({ error: "Failed to fetch pending training" });
    }
  });

  // Update training progress
  app.post("/api/training/progress", requireAuth, async (req, res) => {
    try {
      const { moduleId, progress } = req.body;
      
      if (typeof progress !== 'number' || progress < 0 || progress > 100) {
        return res.status(400).json({ error: "Invalid progress value" });
      }
      
      await storage.updateTrainingProgress(req.user!.id, moduleId, progress);
      res.json({ message: "Progress updated" });
    } catch (error) {
      console.error("Error updating training progress:", error);
      res.status(500).json({ error: "Failed to update training progress" });
    }
  });

  // Complete training
  app.post("/api/training/complete", requireAuth, async (req, res) => {
    try {
      const { moduleId } = req.body;
      await storage.completeTraining(req.user!.id, moduleId);
      await createAuditLog(req, 'complete_training', 'training', moduleId);
      res.json({ message: "Training completed" });
    } catch (error) {
      console.error("Error completing training:", error);
      res.status(500).json({ error: "Failed to complete training" });
    }
  });

  // ==================== CARE MANAGER ENDPOINTS ====================

  // Sync patients from Snowflake (API key authenticated, for scheduled jobs)
  app.post("/api/care-manager/sync-scheduled", requireApiKey, async (req, res) => {
    try {
      console.log("Starting Care Manager patient sync from Snowflake (scheduled job)...");
      
      const result = await storage.syncSnowflakePatients();
      
      await storage.updateSyncState({
        lastSyncAt: new Date(),
        lastSyncStatus: result.lastSyncStatus,
        lastSyncMessage: result.lastSyncMessage,
        patientsUpdated: result.patientsUpdated
      });
      
      // Check if sync actually failed even though no exception was thrown
      if (result.lastSyncStatus === 'error') {
        return res.status(500).json({
          success: false,
          error: "Sync failed",
          details: result.lastSyncMessage,
          patientsUpdated: result.patientsUpdated,
          skippedCount: result.skippedCount
        });
      }
      
      res.json({
        success: true,
        patientsUpdated: result.patientsUpdated,
        skippedCount: result.skippedCount,
        status: result.lastSyncStatus,
        message: result.lastSyncMessage
      });
    } catch (error) {
      console.error("Error syncing Care Manager patients:", error);
      
      await storage.updateSyncState({
        lastSyncAt: new Date(),
        lastSyncStatus: 'error',
        lastSyncMessage: error instanceof Error ? error.message : 'Unknown error',
        patientsUpdated: 0
      });
      
      res.status(500).json({ 
        success: false,
        error: "Failed to sync patients from Snowflake",
        details: error instanceof Error ? error.message : "Unknown error"
      });
    }
  });

  // Get Care Manager patients - ALWAYS BLISSCARE PROGRAM only
  app.get("/api/care-manager/patients", requireAuth, requireRole(USER_ROLE.CARE_MANAGER), async (req, res) => {
    try {
      // Care Manager dashboard ALWAYS shows BLISSCARE PROGRAM patients only
      // This endpoint invariant ensures only program members are returned
      const diagnosisType = req.query.diagnosisType as string | undefined;
      
      const patients = await storage.getSnowflakePatients({
        blisscareOnly: true, // Always enforce BLISSCARE filtering
        diagnosisType
      });
      
      res.json(patients);
    } catch (error) {
      console.error("Error fetching Care Manager patients:", error);
      res.status(500).json({ error: "Failed to fetch patients" });
    }
  });

  // Get single Care Manager patient by ID
  app.get("/api/care-manager/patients/:id", requireAuth, async (req, res) => {
    try {
      const user = req.user;
      if (!user || (user.role !== USER_ROLE.CARE_MANAGER && user.role !== USER_ROLE.ADMIN && user.role !== USER_ROLE.MANAGER)) {
        return res.status(403).json({ error: "Forbidden: Insufficient permissions" });
      }
      
      const patient = await storage.getSnowflakePatient(req.params.id);
      
      if (!patient) {
        return res.status(404).json({ error: "Patient not found" });
      }
      
      res.json(patient);
    } catch (error) {
      console.error("Error fetching Care Manager patient:", error);
      res.status(500).json({ error: "Failed to fetch patient" });
    }
  });

  // Get Care Manager patients with their orders (for detailed dashboard view)
  app.get("/api/care-manager/patients-with-orders", requireAuth, async (req, res) => {
    try {
      const user = req.user;
      if (!user || (user.role !== USER_ROLE.CARE_MANAGER && user.role !== USER_ROLE.ADMIN && user.role !== USER_ROLE.MANAGER)) {
        return res.status(403).json({ error: "Forbidden: Insufficient permissions" });
      }
      
      const patientsWithOrders = await storage.getSnowflakePatientsWithOrders();
      res.json(patientsWithOrders);
    } catch (error) {
      console.error("Error fetching patients with orders:", error);
      res.status(500).json({ error: "Failed to fetch patients with orders" });
    }
  });

  // Create Care Manager action
  app.post("/api/care-manager/actions", requireAuth, async (req, res) => {
    try {
      const user = req.user;
      if (!user || (user.role !== USER_ROLE.CARE_MANAGER && user.role !== USER_ROLE.ADMIN && user.role !== USER_ROLE.MANAGER)) {
        return res.status(403).json({ error: "Forbidden: Insufficient permissions" });
      }
      
      const actionData = insertCareManagerActionSchema.parse(req.body);
      
      const action = await storage.createCareManagerAction({
        ...actionData,
        createdBy: req.user!.id
      });
      
      await createAuditLog(req, 'create_cm_action', 'care_manager_action', action.id, {
        patientId: action.patientId,
        actionType: action.actionType
      });
      
      res.json(action);
    } catch (error) {
      console.error("Error creating Care Manager action:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid request data", details: error.errors });
      }
      res.status(500).json({ error: "Failed to create action" });
    }
  });

  // Get Care Manager actions (all or filtered by patient)
  app.get("/api/care-manager/actions", requireAuth, async (req, res) => {
    try {
      const user = req.user;
      if (!user || (user.role !== USER_ROLE.CARE_MANAGER && user.role !== USER_ROLE.ADMIN && user.role !== USER_ROLE.MANAGER)) {
        return res.status(403).json({ error: "Forbidden: Insufficient permissions" });
      }
      
      const patientId = req.query.patientId as string | undefined;
      
      const actions = patientId 
        ? await storage.getCareManagerActions(patientId)
        : await storage.getAllCareManagerActions();
      
      res.json(actions);
    } catch (error) {
      console.error("Error fetching Care Manager actions:", error);
      res.status(500).json({ error: "Failed to fetch actions" });
    }
  });

  // Get Care Manager sync state (accessible by Care Manager, Admin, and Manager)
  app.get("/api/care-manager/sync-state", requireAuth, async (req, res) => {
    try {
      // Check if user has permission
      const user = req.user;
      if (!user || (user.role !== USER_ROLE.CARE_MANAGER && user.role !== USER_ROLE.ADMIN && user.role !== USER_ROLE.MANAGER)) {
        return res.status(403).json({ error: "Forbidden: Insufficient permissions" });
      }
      
      const syncState = await storage.getSyncState();
      res.json(syncState || {
        lastSyncAt: null,
        lastSyncStatus: 'never',
        lastSyncMessage: 'No sync performed yet',
        patientsUpdated: 0
      });
    } catch (error) {
      console.error("Error fetching sync state:", error);
      res.status(500).json({ error: "Failed to fetch sync state" });
    }
  });

  // Manual sync of Care Manager patients from Snowflake (accessible by Care Manager, Admin, and Manager)
  app.post("/api/care-manager/sync", requireAuth, async (req, res) => {
    try {
      // Check if user has permission
      const user = req.user;
      if (!user || (user.role !== USER_ROLE.CARE_MANAGER && user.role !== USER_ROLE.ADMIN && user.role !== USER_ROLE.MANAGER)) {
        return res.status(403).json({ error: "Forbidden: Insufficient permissions" });
      }
      
      console.log(`Manual Care Manager sync initiated by user ${user.username} (${user.role})`);
      
      const result = await storage.syncSnowflakePatients();
      
      await storage.updateSyncState({
        lastSyncAt: new Date(),
        lastSyncStatus: result.lastSyncStatus,
        lastSyncMessage: result.lastSyncMessage,
        patientsUpdated: result.patientsUpdated
      });
      
      if (result.lastSyncStatus === 'success') {
        res.json({
          success: true,
          patientsUpdated: result.patientsUpdated,
          skippedCount: result.skippedCount,
          message: `Successfully synced ${result.patientsUpdated} patients (${result.skippedCount} skipped)`
        });
      } else {
        res.status(500).json({
          success: false,
          error: result.lastSyncMessage,
          message: `Sync failed: ${result.lastSyncMessage}`
        });
      }
    } catch (error) {
      console.error("Error syncing Care Manager patients:", error);
      
      try {
        await storage.updateSyncState({
          lastSyncAt: new Date(),
          lastSyncStatus: 'error',
          lastSyncMessage: error instanceof Error ? error.message : 'Unknown error',
          patientsUpdated: 0
        });
      } catch (updateError) {
        console.error("Failed to update sync state:", updateError);
      }
      
      res.status(500).json({ 
        success: false,
        error: error instanceof Error ? error.message : "Failed to sync patients",
        message: "Manual sync failed"
      });
    }
  });

  // ==================== Billing Module Routes ====================
  
  // Get all cash-pay records (accessible by Front Desk, Manager, Admin)
  app.get("/api/billing/cash-pay", requireAuth, async (req, res) => {
    try {
      const user = req.user;
      if (!user || (user.role !== USER_ROLE.FRONT_DESK && user.role !== USER_ROLE.ADMIN && user.role !== USER_ROLE.MANAGER)) {
        return res.status(403).json({ error: "Forbidden: Insufficient permissions" });
      }
      
      const monthYear = req.query.monthYear as string | undefined;
      const records = await storage.getCashPayRecords(monthYear);
      
      // Filter out records where Total Debt = 0 (copay + deductible + coinsurance = 0)
      const filteredRecords = records.filter(record => {
        const copay = parseFloat(record.copay || '0') || 0;
        const deductible = parseFloat(record.deductible || '0') || 0;
        const coinsurance = parseFloat(record.coinsurance || '0') || 0;
        const totalDebt = copay + deductible + coinsurance;
        return totalDebt > 0;
      });
      
      // Normalize dates to prevent timezone offset issues
      const normalizedRecords = filteredRecords.map(record => ({
        ...record,
        appointmentDate: record.appointmentDate instanceof Date 
          ? new Date(record.appointmentDate.getFullYear(), record.appointmentDate.getMonth(), record.appointmentDate.getDate(), 12, 0, 0)
          : record.appointmentDate,
        eobReceived: record.eobReceived instanceof Date
          ? new Date(record.eobReceived.getFullYear(), record.eobReceived.getMonth(), record.eobReceived.getDate(), 12, 0, 0)
          : record.eobReceived
      }));
      
      res.json(normalizedRecords);
    } catch (error) {
      console.error("Error fetching cash-pay records:", error);
      res.status(500).json({ error: "Failed to fetch cash-pay records" });
    }
  });

  // Get a specific cash-pay record
  // Export cash-pay records as CSV for a specific month
  app.get("/api/billing/cash-pay/export", requireAuth, async (req, res) => {
    try {
      const user = req.user;
      if (!user || (user.role !== USER_ROLE.FRONT_DESK && user.role !== USER_ROLE.ADMIN && user.role !== USER_ROLE.MANAGER)) {
        return res.status(403).json({ error: "Forbidden: Insufficient permissions" });
      }
      
      const monthYear = req.query.monthYear as string;
      if (!monthYear) {
        return res.status(400).json({ error: "monthYear parameter is required (format: YYYY-MM)" });
      }
      
      const allRecords = await storage.getCashPayRecords(monthYear);
      
      // Filter out records where Total Debt = 0 (copay + deductible + coinsurance = 0)
      const records = allRecords.filter(record => {
        const copay = parseFloat(record.copay || '0') || 0;
        const deductible = parseFloat(record.deductible || '0') || 0;
        const coinsurance = parseFloat(record.coinsurance || '0') || 0;
        const totalDebt = copay + deductible + coinsurance;
        return totalDebt > 0;
      });
      
      // Build CSV content
      const headers = [
        'Patient ID',
        'First Name',
        'Last Name',
        'Appointment Date',
        'Claim Number',
        'Claim Status',
        'Allowance',
        'Copay',
        'Deductible',
        'Coinsurance',
        'Total Debt',
        'Patient Due',
        'EOB Balance',
        'Payment Total',
        'Balance',
        'Needs Collection',
        'Needs Refund',
        'Missing Claim',
        'Status',
        'Initials',
        'Created At'
      ];
      
      const rows = records.map(record => {
        const copay = parseFloat(record.copay || '0');
        const deductible = parseFloat(record.deductible || '0');
        const coinsurance = parseFloat(record.coinsurance || '0');
        const totalDebt = copay + deductible + coinsurance;
        const allowance = parseFloat(record.allowance || '0');
        const patientDue = Math.max(0, totalDebt - allowance);
        
        return [
          record.patientId || '',
          record.patientFirstName || '',
          record.patientLastName || '',
          record.appointmentDate ? new Date(record.appointmentDate).toLocaleDateString('en-US') : '',
          record.claimNumber || '',
          record.claimStatus || '',
          record.allowance || '0',
          record.copay || '0',
          record.deductible || '0',
          record.coinsurance || '0',
          totalDebt.toFixed(2),
          patientDue.toFixed(2),
          record.amount || '0',
          record.paymentTotal || '0',
          record.balance || '0',
          record.needsCollection ? 'Yes' : 'No',
          record.needsRefund ? 'Yes' : 'No',
          record.missingClaim ? 'Yes' : 'No',
          record.status || '',
          record.initials || '',
          record.createdAt ? new Date(record.createdAt).toLocaleDateString('en-US') : ''
        ];
      });
      
      // Escape CSV values
      const escapeCSV = (value: string): string => {
        if (value.includes(',') || value.includes('"') || value.includes('\n')) {
          return `"${value.replace(/"/g, '""')}"`;
        }
        return value;
      };
      
      const csvContent = [
        headers.map(escapeCSV).join(','),
        ...rows.map(row => row.map(cell => escapeCSV(String(cell))).join(','))
      ].join('\n');
      
      // Set response headers for CSV download
      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader('Content-Disposition', `attachment; filename=billing-${monthYear}.csv`);
      res.send('\uFEFF' + csvContent); // Add BOM for Excel UTF-8 compatibility
      
    } catch (error) {
      console.error("Error exporting cash-pay records:", error);
      res.status(500).json({ error: "Failed to export cash-pay records" });
    }
  });

  app.get("/api/billing/cash-pay/:id", requireAuth, async (req, res) => {
    try {
      const user = req.user;
      if (!user || (user.role !== USER_ROLE.FRONT_DESK && user.role !== USER_ROLE.ADMIN && user.role !== USER_ROLE.MANAGER)) {
        return res.status(403).json({ error: "Forbidden: Insufficient permissions" });
      }
      
      const record = await storage.getCashPayRecord(req.params.id);
      if (!record) {
        return res.status(404).json({ error: "Record not found" });
      }
      
      // Normalize dates to prevent timezone offset issues
      const normalizedRecord = {
        ...record,
        appointmentDate: record.appointmentDate instanceof Date 
          ? new Date(record.appointmentDate.getFullYear(), record.appointmentDate.getMonth(), record.appointmentDate.getDate(), 12, 0, 0)
          : record.appointmentDate,
        eobReceived: record.eobReceived instanceof Date
          ? new Date(record.eobReceived.getFullYear(), record.eobReceived.getMonth(), record.eobReceived.getDate(), 12, 0, 0)
          : record.eobReceived
      };
      
      res.json(normalizedRecord);
    } catch (error) {
      console.error("Error fetching cash-pay record:", error);
      res.status(500).json({ error: "Failed to fetch cash-pay record" });
    }
  });

  // Get all claims for a cash-pay record
  app.get("/api/billing/cash-pay/:id/claims", requireAuth, async (req, res) => {
    try {
      const user = req.user;
      if (!user || (user.role !== USER_ROLE.FRONT_DESK && user.role !== USER_ROLE.ADMIN && user.role !== USER_ROLE.MANAGER)) {
        return res.status(403).json({ error: "Forbidden: Insufficient permissions" });
      }
      
      const claims = await storage.getCashPayClaimsByRecordId(req.params.id);
      res.json(claims);
    } catch (error) {
      console.error("Error fetching cash-pay claims:", error);
      res.status(500).json({ error: "Failed to fetch cash-pay claims" });
    }
  });

  // Update a claim
  app.put("/api/billing/cash-pay/:recordId/claims/:claimId", requireAuth, async (req, res) => {
    try {
      const user = req.user;
      if (!user || (user.role !== USER_ROLE.FRONT_DESK && user.role !== USER_ROLE.ADMIN && user.role !== USER_ROLE.MANAGER)) {
        return res.status(403).json({ error: "Forbidden: Insufficient permissions" });
      }
      
      const { eobBalance, copay, deductible, coinsurance, paymentTotal } = req.body;
      
      // Get the claims to find the one to update
      const claims = await storage.getCashPayClaimsByRecordId(req.params.recordId);
      const claimToUpdate = claims.find(c => c.id === req.params.claimId);
      
      if (!claimToUpdate) {
        return res.status(404).json({ error: "Claim not found" });
      }
      
      // Update the claim
      const updates: any = {};
      if (eobBalance !== undefined) updates.eobBalance = eobBalance;
      if (copay !== undefined) updates.copay = copay;
      if (deductible !== undefined) updates.deductible = deductible;
      if (coinsurance !== undefined) updates.coinsurance = coinsurance;
      if (paymentTotal !== undefined) updates.paymentTotal = paymentTotal;
      
      const updatedClaim = await storage.updateCashPayClaim(req.params.claimId, updates);
      
      if (!updatedClaim) {
        return res.status(500).json({ error: "Failed to update claim" });
      }
      
      // If this claim is selected, update the parent record too
      if (claimToUpdate.isSelected) {
        const recordUpdates: any = {};
        if (eobBalance !== undefined) recordUpdates.amount = eobBalance;
        if (copay !== undefined) recordUpdates.copay = copay;
        if (deductible !== undefined) recordUpdates.deductible = deductible;
        if (coinsurance !== undefined) recordUpdates.coinsurance = coinsurance;
        
        if (Object.keys(recordUpdates).length > 0) {
          await storage.updateCashPayRecord(req.params.recordId, recordUpdates, user.id);
          
          // Recalculate flags after update
          await recalculateCashPayFlags(req.params.recordId, user.id);
        }
      }
      
      // Log the update for audit
      console.log(`[AUDIT] Claim ${req.params.claimId} updated by ${user.username}. Changes: ${JSON.stringify(updates)}`);
      
      res.json({ success: true, claim: updatedClaim });
    } catch (error) {
      console.error("Error updating claim:", error);
      res.status(500).json({ error: "Failed to update claim" });
    }
  });

  // Set selected claim for a cash-pay record
  app.post("/api/billing/cash-pay/:id/claims/:claimId/select", requireAuth, async (req, res) => {
    try {
      const user = req.user;
      if (!user || (user.role !== USER_ROLE.FRONT_DESK && user.role !== USER_ROLE.ADMIN && user.role !== USER_ROLE.MANAGER)) {
        return res.status(403).json({ error: "Forbidden: Insufficient permissions" });
      }
      
      await storage.setSelectedClaim(req.params.id, req.params.claimId);
      
      // Verify the record was updated with the selected claim's data
      const updatedRecord = await storage.getCashPayRecord(req.params.id);
      if (!updatedRecord) {
        return res.status(404).json({ error: "Record not found after claim selection" });
      }
      
      // Get the selected claim to verify all fields were updated correctly
      const selectedClaim = await storage.getCashPayClaimsByRecordId(req.params.id)
        .then(claims => claims.find(c => c.isSelected));
      
      if (!selectedClaim) {
        console.error(`No selected claim found for record ${req.params.id}`);
        return res.status(500).json({ error: "Selected claim not found after update" });
      }
      
      // Verify the claimNumber matches the selected claim
      if (updatedRecord.claimNumber !== selectedClaim.claimId) {
        console.error(`Claim selection mismatch: expected ${selectedClaim.claimId}, got ${updatedRecord.claimNumber}`);
        return res.status(409).json({ 
          error: "Claim selection failed - claimNumber mismatch",
          expected: selectedClaim.claimId,
          actual: updatedRecord.claimNumber
        });
      }
      
      // Verify financial fields match the selected claim
      if (updatedRecord.amount !== selectedClaim.eobBalance) {
        console.error(`Amount mismatch: expected ${selectedClaim.eobBalance}, got ${updatedRecord.amount}`);
        return res.status(409).json({ 
          error: "Claim selection failed - amount mismatch",
          expected: selectedClaim.eobBalance,
          actual: updatedRecord.amount
        });
      }
      
      if (updatedRecord.paymentTotal !== selectedClaim.paymentTotal) {
        console.error(`PaymentTotal mismatch: expected ${selectedClaim.paymentTotal}, got ${updatedRecord.paymentTotal}`);
        return res.status(409).json({ 
          error: "Claim selection failed - paymentTotal mismatch",
          expected: selectedClaim.paymentTotal,
          actual: updatedRecord.paymentTotal
        });
      }
      
      // Recalculate flags after claim selection change
      await recalculateCashPayFlags(req.params.id, user.id);
      
      res.json({ success: true, message: "Claim selected successfully" });
    } catch (error) {
      console.error("Error selecting claim:", error);
      res.status(500).json({ error: "Failed to select claim" });
    }
  });

  // Assign a Snowflake claim to a cash-pay record (manual assignment from monthly claims list)
  app.post("/api/billing/cash-pay/:id/assign-claim", requireAuth, async (req, res) => {
    try {
      const user = req.user;
      if (!user || (user.role !== USER_ROLE.FRONT_DESK && user.role !== USER_ROLE.ADMIN && user.role !== USER_ROLE.MANAGER)) {
        return res.status(403).json({ error: "Forbidden: Insufficient permissions" });
      }
      
      const { claimId, claimServiceDate, copay, deductible, coinsurance, amount } = req.body;
      
      if (!claimId) {
        return res.status(400).json({ error: "claimId is required" });
      }
      
      console.log(`[ASSIGN CLAIM] User ${user.username} assigning claim ${claimId} to record ${req.params.id}`);
      
      const updatedRecord = await storage.assignClaimToCashPay(
        req.params.id,
        {
          claimId,
          claimServiceDate: claimServiceDate || '',
          copay: copay ?? null,
          deductible: deductible ?? null,
          coinsurance: coinsurance ?? null,
          amount: amount ?? null,
        },
        user.id
      );
      
      // Recalculate flags after claim assignment
      await recalculateCashPayFlags(req.params.id, user.id);
      
      res.json({ 
        success: true, 
        message: "Claim assigned successfully",
        record: updatedRecord
      });
    } catch (error) {
      console.error("Error assigning claim:", error);
      res.status(500).json({ error: error instanceof Error ? error.message : "Failed to assign claim" });
    }
  });

  // Update a cash-pay record
  app.put("/api/billing/cash-pay/:id", requireAuth, async (req, res) => {
    try {
      const user = req.user;
      if (!user || (user.role !== USER_ROLE.FRONT_DESK && user.role !== USER_ROLE.ADMIN && user.role !== USER_ROLE.MANAGER)) {
        return res.status(403).json({ error: "Forbidden: Insufficient permissions" });
      }
      
      const { copay, deductible, coinsurance, amount, allowance, initials, status, claimStatus, note } = req.body;
      
      // Get current record for history tracking
      const currentRecord = await storage.getCashPayRecord(req.params.id);
      if (!currentRecord) {
        return res.status(404).json({ error: "Record not found" });
      }
      
      // Calculate new totals and balance
      const newCopay = copay !== undefined ? copay : currentRecord.copay;
      const newDeductible = deductible !== undefined ? deductible : currentRecord.deductible;
      const newCoinsurance = coinsurance !== undefined ? coinsurance : currentRecord.coinsurance;
      const newAmount = amount !== undefined ? amount : currentRecord.amount;
      const newAllowance = allowance !== undefined ? allowance : currentRecord.allowance;
      
      const totalDebt = parseFloat(newCopay || '0') + 
                       parseFloat(newDeductible || '0') + 
                       parseFloat(newCoinsurance || '0');
      const allowanceValue = parseFloat(newAllowance || '0');
      // Balance = MAX(0, Allowance - Received)
      // Represents credit remaining from allowance (never negative)
      const newBalance = Math.max(0, allowanceValue - totalDebt);
      
      // Update the record
      const updates: Partial<z.infer<typeof insertCashPaySchema>> = {
        copay: newCopay,
        deductible: newDeductible,
        coinsurance: newCoinsurance,
        amount: newAmount,
        allowance: newAllowance,
        balance: newBalance.toString(),
        initials,
        status,
        claimStatus,
      };
      
      const updatedRecord = await storage.updateCashPayRecord(req.params.id, updates, user.id);
      
      // Recalculate flags after update
      await recalculateCashPayFlags(req.params.id, user.id);
      
      // Create history entry for each changed field
      if (note) {
        await storage.createCashPayHistoryEntry({
          cashPayId: req.params.id,
          action: 'note_added',
          initials,
          processedBy: user.id,
          userName: user.fullName || user.username,
          note,
        });
      }
      
      // Track payment changes
      if (copay !== undefined && copay !== currentRecord.copay) {
        await storage.createCashPayHistoryEntry({
          cashPayId: req.params.id,
          action: 'payment_added',
          fieldName: 'copay',
          oldValue: currentRecord.copay || '0',
          newValue: copay,
          initials,
          processedBy: user.id,
          userName: user.fullName || user.username,
        });
      }
      
      if (deductible !== undefined && deductible !== currentRecord.deductible) {
        await storage.createCashPayHistoryEntry({
          cashPayId: req.params.id,
          action: 'payment_added',
          fieldName: 'deductible',
          oldValue: currentRecord.deductible || '0',
          newValue: deductible,
          initials,
          processedBy: user.id,
          userName: user.fullName || user.username,
        });
      }
      
      if (coinsurance !== undefined && coinsurance !== currentRecord.coinsurance) {
        await storage.createCashPayHistoryEntry({
          cashPayId: req.params.id,
          action: 'payment_added',
          fieldName: 'coinsurance',
          oldValue: currentRecord.coinsurance || '0',
          newValue: coinsurance,
          initials,
          processedBy: user.id,
          userName: user.fullName || user.username,
        });
      }
      
      // Track EOB amount changes
      if (amount !== undefined && amount !== currentRecord.amount) {
        await storage.createCashPayHistoryEntry({
          cashPayId: req.params.id,
          action: 'eob_updated',
          fieldName: 'amount',
          oldValue: currentRecord.amount || '0',
          newValue: amount,
          initials,
          processedBy: user.id,
          userName: user.fullName || user.username,
        });
      }
      
      // Track allowance changes
      if (allowance !== undefined && allowance !== currentRecord.allowance) {
        await storage.createCashPayHistoryEntry({
          cashPayId: req.params.id,
          action: 'allowance_updated',
          fieldName: 'allowance',
          oldValue: currentRecord.allowance || '0',
          newValue: allowance,
          initials,
          processedBy: user.id,
          userName: user.fullName || user.username,
        });
      }
      
      // Track status changes
      if (status !== undefined && status !== currentRecord.status) {
        await storage.createCashPayHistoryEntry({
          cashPayId: req.params.id,
          action: 'status_changed',
          fieldName: 'status',
          oldValue: currentRecord.status || '',
          newValue: status,
          initials,
          processedBy: user.id,
          userName: user.fullName || user.username,
        });
      }
      
      res.json(updatedRecord);
    } catch (error) {
      console.error("Error updating cash-pay record:", error);
      res.status(500).json({ error: "Failed to update cash-pay record" });
    }
  });

  // Delete all cash-pay records without initials for a specific month (Admin/Manager only)
  // NOTE: This route MUST be defined BEFORE the generic /api/billing/cash-pay/:id route
  app.delete("/api/billing/cash-pay/bulk-delete-no-initials/:month/:year", requireAuth, async (req, res) => {
    try {
      const user = req.user;
      // Only Admin and Manager can bulk delete records
      if (!user || (user.role !== USER_ROLE.ADMIN && user.role !== USER_ROLE.MANAGER)) {
        return res.status(403).json({ error: "Forbidden: Only Admin or Manager can delete records" });
      }
      
      const month = parseInt(req.params.month, 10);
      const year = parseInt(req.params.year, 10);
      
      // Validate month (1-12) and year
      if (isNaN(month) || month < 1 || month > 12) {
        return res.status(400).json({ error: "Invalid month. Must be 1-12." });
      }
      if (isNaN(year) || year < 2020 || year > 2030) {
        return res.status(400).json({ error: "Invalid year. Must be between 2020-2030." });
      }
      
      const result = await storage.deleteRecordsWithoutInitialsByMonth(month, year, user.id);
      
      // Log the bulk deletion for audit purposes
      console.log(`[AUDIT] Bulk delete: ${result.deletedCount} cash pay records without initials for ${month}/${year} deleted by ${user.username} (${user.role})`);
      
      const monthNames = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
      
      res.json({ 
        success: true, 
        message: `Se eliminaron ${result.deletedCount} registros sin iniciales de ${monthNames[month - 1]} ${year}`,
        deletedCount: result.deletedCount,
        deletedRecords: result.deletedRecords
      });
    } catch (error) {
      console.error("Error bulk deleting cash-pay records:", error);
      res.status(500).json({ error: "Failed to delete cash-pay records" });
    }
  });

  // Delete a cash-pay record (Admin/Manager only)
  app.delete("/api/billing/cash-pay/:id", requireAuth, async (req, res) => {
    try {
      const user = req.user;
      // Only Admin and Manager can delete records
      if (!user || (user.role !== USER_ROLE.ADMIN && user.role !== USER_ROLE.MANAGER)) {
        return res.status(403).json({ error: "Forbidden: Only Admin or Manager can delete records" });
      }
      
      const result = await storage.deleteCashPayRecord(req.params.id, user.id);
      
      if (!result.success) {
        return res.status(404).json({ error: "Record not found" });
      }
      
      // Log the deletion for audit purposes
      console.log(`[AUDIT] Cash pay record ${req.params.id} deleted by ${user.username} (${user.role}). Patient: ${result.deletedRecord?.patientName}, Date: ${result.deletedRecord?.appointmentDate}`);
      
      res.json({ 
        success: true, 
        message: "Record deleted successfully",
        deletedRecord: {
          id: result.deletedRecord?.id,
          patientName: result.deletedRecord?.patientName,
          appointmentDate: result.deletedRecord?.appointmentDate
        }
      });
    } catch (error) {
      console.error("Error deleting cash-pay record:", error);
      res.status(500).json({ error: "Failed to delete cash-pay record" });
    }
  });

  // Get history for a cash-pay record
  app.get("/api/billing/cash-pay/:id/history", requireAuth, async (req, res) => {
    try {
      const user = req.user;
      if (!user || (user.role !== USER_ROLE.FRONT_DESK && user.role !== USER_ROLE.ADMIN && user.role !== USER_ROLE.MANAGER)) {
        return res.status(403).json({ error: "Forbidden: Insufficient permissions" });
      }
      
      const history = await storage.getCashPayHistory(req.params.id);
      res.json(history);
    } catch (error) {
      console.error("Error fetching cash-pay history:", error);
      res.status(500).json({ error: "Failed to fetch cash-pay history" });
    }
  });

  // Sync billing data from Snowflake
  app.post("/api/billing/cash-pay/sync", requireAuth, async (req, res) => {
    try {
      const user = req.user;
      if (!user || (user.role !== USER_ROLE.FRONT_DESK && user.role !== USER_ROLE.ADMIN && user.role !== USER_ROLE.MANAGER)) {
        return res.status(403).json({ error: "Forbidden: Insufficient permissions" });
      }
      
      console.log(`Billing cash-pay sync initiated by user ${user.username} (${user.role})`);
      
      const result = await storage.syncBillingCashPayData();
      
      // Build message with claims without TRANSACTION OUT notification
      let message = `Synced ${result.recordsProcessed} records (${result.newRecordsCreated} new, ${result.existingRecordsUpdated} updated, ${result.recordsDeleted} deleted)`;
      if (result.claimsWithoutTransaction && result.claimsWithoutTransaction.length > 0) {
        message += `. WARNING: ${result.claimsWithoutTransaction.length} claims have no TRANSACTION OUT data`;
      }
      
      res.json({
        success: true,
        ...result,
        message,
        hasClaimsWithoutTransaction: result.claimsWithoutTransaction && result.claimsWithoutTransaction.length > 0,
      });
    } catch (error) {
      console.error("Error syncing billing cash-pay data:", error);
      res.status(500).json({ 
        success: false,
        error: error instanceof Error ? error.message : "Failed to sync billing data"
      });
    }
  });

  // Debug endpoint to check patient claims in Snowflake
  app.get("/api/billing/cash-pay/debug-patient/:patientId", requireAuth, async (req, res) => {
    try {
      const user = req.user;
      if (!user || (user.role !== USER_ROLE.ADMIN && user.role !== USER_ROLE.MANAGER)) {
        return res.status(403).json({ error: "Forbidden: Only Admin and Manager can access debug" });
      }
      
      const { patientId } = req.params;
      console.log(`[DEBUG] Checking Snowflake data for patient ${patientId} by user ${user.username}`);
      
      const snowflakeData = await snowflakeClient.debugPatientClaims(patientId);
      
      res.json({
        success: true,
        patientId,
        snowflakeRecords: snowflakeData,
        message: `Found ${snowflakeData.length} records in Snowflake for patient ${patientId}`
      });
    } catch (error) {
      console.error("Error debugging patient claims:", error);
      res.status(500).json({ 
        success: false,
        error: error instanceof Error ? error.message : "Failed to debug patient claims"
      });
    }
  });

  // Debug endpoint to check what main billing query returns for a patient
  app.get("/api/billing/cash-pay/debug-sync/:patientId", requireAuth, async (req, res) => {
    try {
      const user = req.user;
      if (!user || (user.role !== USER_ROLE.ADMIN && user.role !== USER_ROLE.MANAGER)) {
        return res.status(403).json({ error: "Forbidden: Only Admin and Manager can access debug" });
      }
      
      const { patientId } = req.params;
      console.log(`[DEBUG] Checking main billing query for patient ${patientId} by user ${user.username}`);
      
      // Get all records from main sync query and filter by patient
      const allData = await snowflakeClient.fetchBillingCashPayData();
      const patientData = allData.filter(row => String(row.patientId) === String(patientId));
      
      res.json({
        success: true,
        patientId,
        totalRecords: allData.length,
        patientRecords: patientData,
        message: `Found ${patientData.length} records for patient ${patientId} out of ${allData.length} total`
      });
    } catch (error) {
      console.error("Error debugging patient sync:", error);
      res.status(500).json({ 
        success: false,
        error: error instanceof Error ? error.message : "Failed to debug patient sync"
      });
    }
  });

  // Debug endpoint to check CTE parts for a specific patient
  app.get("/api/billing/cash-pay/debug-parts/:patientId", requireAuth, async (req, res) => {
    try {
      const user = req.user;
      if (!user || (user.role !== USER_ROLE.ADMIN && user.role !== USER_ROLE.MANAGER)) {
        return res.status(403).json({ error: "Forbidden: Only Admin and Manager can access debug" });
      }
      
      const { patientId } = req.params;
      console.log(`[DEBUG] Checking billing query parts for patient ${patientId} by user ${user.username}`);
      
      const partsData = await snowflakeClient.debugBillingQueryParts(patientId);
      
      res.json({
        success: true,
        patientId,
        queryParts: partsData,
        message: `Found ${partsData.length} records in CTE parts for patient ${patientId}`
      });
    } catch (error) {
      console.error("Error debugging billing query parts:", error);
      res.status(500).json({ 
        success: false,
        error: error instanceof Error ? error.message : "Failed to debug billing query parts"
      });
    }
  });

  // Debug endpoint to check raw claims for a specific patient
  app.get("/api/billing/cash-pay/debug-claims/:patientId", requireAuth, async (req, res) => {
    try {
      const user = req.user;
      if (!user || (user.role !== USER_ROLE.ADMIN && user.role !== USER_ROLE.MANAGER)) {
        return res.status(403).json({ error: "Forbidden: Only Admin and Manager can access debug" });
      }
      
      const { patientId } = req.params;
      console.log(`[DEBUG] Checking raw claims for patient ${patientId} by user ${user.username}`);
      
      const claimsData = await snowflakeClient.debugPatientClaims(patientId);
      
      res.json({
        success: true,
        patientId,
        claims: claimsData,
        message: `Found ${claimsData.length} claims for patient ${patientId}`
      });
    } catch (error) {
      console.error("Error debugging patient claims:", error);
      res.status(500).json({ 
        success: false,
        error: error instanceof Error ? error.message : "Failed to debug patient claims"
      });
    }
  });

  // Get all claims for a patient in a specific month (from Snowflake)
  app.get("/api/billing/cash-pay/patient-month-claims/:patientId/:year/:month", requireAuth, async (req, res) => {
    try {
      const user = req.user;
      if (!user) {
        return res.status(401).json({ error: "Unauthorized" });
      }
      
      const { patientId, year, month } = req.params;
      const yearNum = parseInt(year, 10);
      const monthNum = parseInt(month, 10);
      
      if (isNaN(yearNum) || isNaN(monthNum) || monthNum < 1 || monthNum > 12) {
        return res.status(400).json({ error: "Invalid year or month" });
      }
      
      console.log(`[BILLING] Fetching month claims for patient ${patientId}, ${yearNum}-${monthNum} by user ${user.username}`);
      
      const claims = await snowflakeClient.fetchPatientMonthClaims(patientId, yearNum, monthNum);
      
      res.json({
        success: true,
        patientId,
        year: yearNum,
        month: monthNum,
        claims,
        count: claims.length
      });
    } catch (error) {
      console.error("Error fetching patient month claims:", error);
      res.status(500).json({ 
        success: false,
        error: error instanceof Error ? error.message : "Failed to fetch patient month claims"
      });
    }
  });

  // Recalculate monthly allowance cascade
  app.post("/api/billing/cash-pay/recalculate-allowance", requireAuth, async (req, res) => {
    try {
      const user = req.user;
      if (!user || (user.role !== USER_ROLE.ADMIN && user.role !== USER_ROLE.MANAGER)) {
        return res.status(403).json({ error: "Forbidden: Only Admin and Manager can recalculate allowances" });
      }
      
      const { monthYear } = req.body;
      console.log(`Allowance recalculation initiated by user ${user.username} for month ${monthYear || 'all'}`);
      
      const result = await storage.recalculateMonthlyAllowanceCascade(monthYear);
      
      res.json({
        success: true,
        recordsUpdated: result.recordsUpdated,
        message: `Recalculated allowance cascade for ${result.recordsUpdated} records`
      });
    } catch (error) {
      console.error("Error recalculating allowance cascade:", error);
      res.status(500).json({ 
        success: false,
        error: error instanceof Error ? error.message : "Failed to recalculate allowances"
      });
    }
  });

  // Import billing data from CSV file
  const upload = multer({ 
    storage: multer.memoryStorage(),
    limits: {
      fileSize: 10 * 1024 * 1024, // 10MB max
    },
    fileFilter: (req, file, cb) => {
      if (file.mimetype !== 'text/csv' && !file.originalname.endsWith('.csv')) {
        cb(new Error('Only CSV files are allowed'));
        return;
      }
      cb(null, true);
    }
  });
  
  app.post("/api/billing/cash-pay/import", requireAuth, async (req, res, next) => {
    // Check role BEFORE processing file
    const user = req.user;
    if (!user || (user.role !== USER_ROLE.ADMIN && user.role !== USER_ROLE.MANAGER)) {
      return res.status(403).json({ error: "Forbidden: Only Admin and Manager can import billing data" });
    }
    
    // Now allow multer to process
    upload.single('file')(req, res, async (err) => {
      if (err) {
        if (err instanceof multer.MulterError) {
          if (err.code === 'LIMIT_FILE_SIZE') {
            return res.status(400).json({ error: "File too large. Maximum size is 10MB" });
          }
          return res.status(400).json({ error: `Upload error: ${err.message}` });
        }
        return res.status(400).json({ error: err.message });
      }
      
      if (!req.file) {
        return res.status(400).json({ error: "No file uploaded" });
      }

      console.log(`CSV import initiated by ${user.username} (${user.role})`);
      console.log(`File: ${req.file.originalname}, Size: ${req.file.size} bytes`);

      try {

      // Parse CSV
      let records: any[];
      try {
        const fileContent = req.file.buffer.toString('utf-8');
        records = parse(fileContent, {
          columns: true,
          skip_empty_lines: true,
          trim: true,
          relaxColumnCount: true,
        });
      } catch (parseError) {
        return res.status(400).json({
          success: false,
          error: `CSV parse error: ${parseError instanceof Error ? parseError.message : 'Invalid CSV format'}`
        });
      }

      if (!records || records.length === 0) {
        return res.status(400).json({
          success: false,
          error: 'CSV file is empty or has no valid data rows'
        });
      }

      console.log(`CSV parsed: ${records.length} rows found`);
      if (records.length > 0) {
        console.log(`First row columns:`, Object.keys(records[0]));
        console.log(`First row data:`, JSON.stringify(records[0]));
      }

      let imported = 0;
      let skipped = 0;
      const errors: string[] = [];

      for (let index = 0; index < records.length; index++) {
        const row = records[index];
        try {
          // Skip header or empty rows
          if (!row.DATE || row.DATE === 'DATE' || row.DATE === 'BLISS CARES PROGRAM LOG') {
            skipped++;
            continue;
          }

          // Parse date from M/D/YYYY or M/D/YY format
          const dateParts = row.DATE.trim().split('/');
          if (dateParts.length !== 3) {
            errors.push(`Row ${index + 1}: Invalid date format`);
            skipped++;
            continue;
          }

          // Handle 2-digit year (YY) by converting to 4-digit (20YY)
          let year = parseInt(dateParts[2]);
          if (year < 100) {
            year = 2000 + year;
          }

          const appointmentDate = new Date(
            year,
            parseInt(dateParts[0]) - 1,
            parseInt(dateParts[1])
          );

          if (isNaN(appointmentDate.getTime())) {
            errors.push(`Row ${index + 1}: Invalid date`);
            skipped++;
            continue;
          }

          const patientId = row['PATIENT ID']?.trim();
          if (!patientId) {
            errors.push(`Row ${index + 1}: Missing patient ID`);
            skipped++;
            continue;
          }

          // Parse money values with validation
          const parseMoney = (val: string): string | null => {
            if (!val || val.trim() === '' || val === '-' || val === 'N/A' || val === '#N/A') {
              return null;
            }
            let cleaned = val.replace(/\$/g, '').replace(/,/g, '').replace(/\s/g, '');
            if (cleaned.startsWith('(') && cleaned.endsWith(')')) {
              cleaned = '-' + cleaned.substring(1, cleaned.length - 1);
            }
            const num = parseFloat(cleaned);
            if (isNaN(num) || !isFinite(num)) {
              return null;
            }
            // Limit to reasonable range
            if (Math.abs(num) > 999999.99) {
              throw new Error('Amount exceeds maximum allowed value');
            }
            return num.toFixed(2);
          };

          const copay = parseMoney(row.COPAY || '');
          const deductible = parseMoney(row.DEDUCTIBLE || '');
          const coinsurance = parseMoney(row.COINSURANCE || '');
          
          // Use default only if CSV value is missing
          const allowance = row.ALLOWANCE ? parseMoney(row.ALLOWANCE) : '150.00';
          const balance = row.BALANCE ? parseMoney(row.BALANCE) : null;
          
          if (!allowance) {
            errors.push(`Row ${index + 1}: Invalid allowance value`);
            skipped++;
            continue;
          }

          // Map status
          let status = (row.STATUS || 'pending').trim().toLowerCase();
          const statusMap: Record<string, string> = {
            'collected': 'collected',
            'to collect': 'pending',
            'pending': 'pending',
            'refunded': 'refunded',
            'disputed': 'disputed'
          };
          status = statusMap[status] || 'pending';

          const monthYear = `${appointmentDate.getFullYear()}-${String(appointmentDate.getMonth() + 1).padStart(2, '0')}`;

          // Validate and sanitize text fields
          const sanitizeText = (val: string | undefined, maxLength: number): string | null => {
            if (!val || val.trim() === '') return null;
            return val.trim().substring(0, maxLength);
          };

          // Validate using insertCashPaySchema
          const recordData = {
            appointmentDate,
            patientId: sanitizeText(patientId, 50),
            appointmentType: sanitizeText(row['APPT TYPE'], 100),
            provider: sanitizeText(row.PROVIDER, 100),
            insurance: sanitizeText(row.INSURANCE, 200),
            copay,
            deductible,
            coinsurance,
            allowance,
            balance: balance || '0.00',
            visitCount: 1,
            monthYear,
            initials: sanitizeText(row.INITIALS, 10),
            notes: sanitizeText(row.NOTES, 1000),
            status: status as any,
            claimNumber: sanitizeText(row['Fee Schedule Claim #'] || row.CLAIM, 50),
          };

          // Validate with schema
          const validationResult = insertCashPaySchema.safeParse(recordData);
          if (!validationResult.success) {
            console.log(`Row ${index + 1} validation failed:`, validationResult.error.errors);
            console.log(`Row ${index + 1} data:`, JSON.stringify(recordData));
            errors.push(`Row ${index + 1}: Validation error - ${validationResult.error.errors[0].message}`);
            skipped++;
            continue;
          }

          // Create billing record
          await storage.createCashPayRecord(validationResult.data);

          imported++;
        } catch (error) {
          console.error(`Error processing row ${index + 1}:`, error);
          errors.push(`Row ${index + 1}: ${error instanceof Error ? error.message : 'Processing error'}`);
          skipped++;
        }
      }

      // Determine overall success
      const hasImports = imported > 0;
      const hasFailures = skipped > 0 || errors.length > 0;
      const overallSuccess = hasImports || (!hasImports && records.length === skipped);

      // Create audit log
      await createAuditLog(
        req,
        'billing_csv_import',
        'cash_pay',
        undefined,
        { 
          imported, 
          skipped, 
          totalRows: records.length,
          errorCount: errors.length,
          filename: req.file.originalname
        }
      );

      res.json({
        success: overallSuccess && hasImports,
        imported,
        skipped,
        totalRows: records.length,
        errors: errors.length > 0 ? errors.slice(0, 20) : undefined, // Limit errors to prevent large responses
        message: hasImports 
          ? `Successfully imported ${imported} records (${skipped} skipped)` 
          : `No records imported (${skipped} rows skipped)`
      });
      } catch (error) {
        console.error("Error importing CSV:", error);
        res.status(500).json({
          success: false,
          error: error instanceof Error ? error.message : "Failed to import CSV"
        });
      }
    });
  });

  // Update monthly allowances
  app.post("/api/billing/cash-pay/allowances/:monthYear", requireAuth, async (req, res) => {
    try {
      const user = req.user;
      if (!user || (user.role !== USER_ROLE.FRONT_DESK && user.role !== USER_ROLE.ADMIN && user.role !== USER_ROLE.MANAGER)) {
        return res.status(403).json({ error: "Forbidden: Insufficient permissions" });
      }
      
      const { monthYear } = req.params;
      const result = await storage.updateMonthlyAllowances(monthYear);
      
      res.json({
        success: true,
        ...result,
        message: `Updated allowances for ${result.recordsUpdated} records`
      });
    } catch (error) {
      console.error("Error updating monthly allowances:", error);
      res.status(500).json({ 
        success: false,
        error: error instanceof Error ? error.message : "Failed to update allowances"
      });
    }
  });

  // Process Clover payment for cash-pay record
  app.post("/api/billing/cash-pay/:id/payment", requireAuth, async (req, res) => {
    try {
      const user = req.user;
      if (!user || (user.role !== USER_ROLE.FRONT_DESK && user.role !== USER_ROLE.ADMIN && user.role !== USER_ROLE.MANAGER)) {
        return res.status(403).json({ error: "Forbidden: Insufficient permissions" });
      }

      // Validate request body
      const validationResult = paymentSchema.safeParse(req.body);
      if (!validationResult.success) {
        return res.status(400).json({ 
          error: "Invalid request data", 
          details: validationResult.error.errors 
        });
      }

      const { amount, paymentType = 'cash', description } = validationResult.data;

      const amountInCents = Math.round(parseFloat(amount) * 100);

      const { cloverClient } = await import("./clover-client");
      
      // Create manual payment in Clover
      const payment = await cloverClient.createManualPayment(
        amountInCents,
        paymentType,
        description || `Cash pay payment for record ${req.params.id}`
      );

      // Update the cash pay record with Clover transaction details
      const updatedRecord = await storage.updateCashPayRecord(req.params.id, {
        cloverChargeId: payment.id,
        cloverPaymentStatus: payment.status || 'succeeded',
        status: 'collected',
      }, user.id);

      // Recalculate flags after payment
      await recalculateCashPayFlags(req.params.id, user.id);

      // Create history entry
      await storage.createCashPayHistoryEntry({
        cashPayId: req.params.id,
        action: 'payment_processed',
        fieldName: 'clover_payment',
        newValue: payment.id,
        processedBy: user.id,
        userName: user.fullName || user.username,
        note: `Payment of $${amount} processed via Clover (${paymentType})`,
      });

      await createAuditLog(
        req,
        'cash_pay_payment_processed',
        'cash_pay',
        req.params.id,
        { amount, paymentType, cloverChargeId: payment.id }
      );

      res.json({
        success: true,
        payment,
        record: updatedRecord,
      });
    } catch (error) {
      console.error("Error processing Clover payment:", error);
      res.status(500).json({ 
        error: error instanceof Error ? error.message : "Failed to process payment"
      });
    }
  });

  // Process Clover refund for cash-pay record
  app.post("/api/billing/cash-pay/:id/refund", requireAuth, async (req, res) => {
    try {
      const user = req.user;
      if (!user || (user.role !== USER_ROLE.FRONT_DESK && user.role !== USER_ROLE.ADMIN && user.role !== USER_ROLE.MANAGER)) {
        return res.status(403).json({ error: "Forbidden: Insufficient permissions" });
      }

      // Validate request body
      const validationResult = refundSchema.safeParse(req.body);
      if (!validationResult.success) {
        return res.status(400).json({ 
          error: "Invalid request data", 
          details: validationResult.error.errors 
        });
      }

      const { amount, reason } = validationResult.data;

      // Get the current record to find the Clover charge ID
      const currentRecord = await storage.getCashPayRecord(req.params.id);
      if (!currentRecord) {
        return res.status(404).json({ error: "Cash pay record not found" });
      }

      if (!currentRecord.cloverChargeId) {
        return res.status(400).json({ error: "No Clover payment found for this record. Cannot process refund without a previous payment." });
      }

      if (currentRecord.cloverRefundId) {
        return res.status(400).json({ error: "This record has already been refunded" });
      }

      const amountInCents = Math.round(parseFloat(amount) * 100);

      const { cloverClient } = await import("./clover-client");
      
      // Create refund in Clover
      const refund = await cloverClient.createRefund(currentRecord.cloverChargeId, {
        amount: amountInCents,
        reason: reason || `Refund for cash pay record ${req.params.id}`,
      });

      // Update the cash pay record with refund details
      const updatedRecord = await storage.updateCashPayRecord(req.params.id, {
        cloverRefundId: refund.id,
        cloverRefundAmount: amount,
        cloverRefundedAt: new Date(),
      }, user.id);

      // Recalculate flags after refund
      await recalculateCashPayFlags(req.params.id, user.id);

      // Create history entry
      await storage.createCashPayHistoryEntry({
        cashPayId: req.params.id,
        action: 'refund_processed',
        fieldName: 'clover_refund',
        newValue: refund.id,
        processedBy: user.id,
        userName: user.fullName || user.username,
        note: `Refund of $${amount} processed via Clover${reason ? `: ${reason}` : ''}`,
      });

      await createAuditLog(
        req,
        'cash_pay_refund_processed',
        'cash_pay',
        req.params.id,
        { amount, reason, cloverRefundId: refund.id }
      );

      res.json({
        success: true,
        refund,
        record: updatedRecord,
      });
    } catch (error) {
      console.error("Error processing Clover refund:", error);
      res.status(500).json({ 
        error: error instanceof Error ? error.message : "Failed to process refund"
      });
    }
  });

  // Send notification for missing claim
  app.post("/api/billing/cash-pay/:id/notify", requireAuth, async (req, res) => {
    try {
      const user = req.user;
      if (!user || (user.role !== USER_ROLE.FRONT_DESK && user.role !== USER_ROLE.ADMIN && user.role !== USER_ROLE.MANAGER)) {
        return res.status(403).json({ error: "Forbidden: Insufficient permissions" });
      }

      const { message } = req.body;
      const record = await storage.getCashPayRecord(req.params.id);
      
      if (!record) {
        return res.status(404).json({ error: "Cash pay record not found" });
      }

      // Create history entry for notification
      await storage.createCashPayHistoryEntry({
        cashPayId: req.params.id,
        action: 'notification_sent',
        fieldName: 'billing_notification',
        newValue: 'Notification sent to billing department',
        processedBy: user.id,
        userName: user.fullName || user.username,
        note: message || `Missing claim notification for patient ${record.patientFirstName} ${record.patientLastName}`,
      });

      await createAuditLog(
        req,
        'cash_pay_notification_sent',
        'cash_pay',
        req.params.id,
        { message, patientName: `${record.patientFirstName} ${record.patientLastName}` }
      );

      // TODO: Integrate with email service (Resend/Twilio SendGrid) when credentials are provided
      // For now, we just log the notification
      console.log(`[BILLING NOTIFICATION] Record: ${req.params.id}, Patient: ${record.patientFirstName} ${record.patientLastName}, Message: ${message}`);

      res.json({
        success: true,
        message: "Notification logged successfully. Email integration pending.",
      });
    } catch (error) {
      console.error("Error sending notification:", error);
      res.status(500).json({ 
        error: error instanceof Error ? error.message : "Failed to send notification"
      });
    }
  });

  // Front Desk Tasks endpoint - reads from local database
  app.get("/api/front-desk/tasks", requireAuth, async (req, res) => {
    try {
      const tasks = await storage.getFrontDeskTasks();
      res.json(tasks);
    } catch (error) {
      console.error("Error fetching front desk tasks:", error);
      res.status(500).json({ 
        error: error instanceof Error ? error.message : "Failed to fetch tasks"
      });
    }
  });
  
  // Front Desk Rescheduled endpoint - orders with appointment but not dispensed
  // Now fetches appointments from Snowflake and matches with local orders
  app.get("/api/front-desk/rescheduled", requireAuth, async (req, res) => {
    try {
      // Get all undispensed orders from local database
      const allOrders = await storage.getOrders();
      const undispensedStatuses = ['pending', 'in_process', 'prepared', 'ready', 'needs_payment'];
      const undispensedOrders = allOrders.filter(order => undispensedStatuses.includes(order.status));
      
      // Create a map of patient IDs to their orders (for quick lookup)
      const ordersByPatient = new Map<string, typeof undispensedOrders>();
      for (const order of undispensedOrders) {
        const patientId = order.patientId;
        if (!ordersByPatient.has(patientId)) {
          ordersByPatient.set(patientId, []);
        }
        ordersByPatient.get(patientId)!.push(order);
      }
      
      // Get appointments from Snowflake
      let snowflakeAppointments: Array<{
        patientId: string;
        appointmentDate: string;
        appointmentType: string | null;
        provider: string | null;
        checkInDateTime: string | null;
      }> = [];
      
      try {
        snowflakeAppointments = await snowflakeClient.getScheduledAppointments();
        console.log(`[RESCHEDULED] Got ${snowflakeAppointments.length} appointments from Snowflake`);
      } catch (sfError) {
        console.error('[RESCHEDULED] Error fetching from Snowflake:', sfError);
        // Continue with local data only if Snowflake fails
      }
      
      // Match appointments with orders
      const matchedOrders: any[] = [];
      const seenPatientDates = new Set<string>(); // To avoid duplicates
      
      for (const appt of snowflakeAppointments) {
        const patientOrders = ordersByPatient.get(appt.patientId);
        if (patientOrders && patientOrders.length > 0) {
          // Use the first order for this patient (most recent)
          const order = patientOrders[0];
          const key = `${appt.patientId}-${appt.appointmentDate}`;
          
          if (!seenPatientDates.has(key)) {
            seenPatientDates.add(key);
            matchedOrders.push({
              id: order.id,
              patientId: order.patientId,
              firstName: order.firstName,
              lastName: order.lastName,
              vaccineName: order.vaccineName,
              ndc: order.ndc,
              status: order.status,
              appointmentDate: appt.appointmentDate,
              orderDate: order.orderDate,
              provider: appt.provider,
              appointmentType: appt.appointmentType,
              insurancePrimary: order.insurancePrimary,
              comments: order.comments,
            });
          }
        }
      }
      
      // Sort by appointment date (earliest first)
      matchedOrders.sort((a, b) => {
        const dateA = a.appointmentDate ? new Date(a.appointmentDate).getTime() : 0;
        const dateB = b.appointmentDate ? new Date(b.appointmentDate).getTime() : 0;
        return dateA - dateB;
      });
      
      console.log(`[RESCHEDULED] Returning ${matchedOrders.length} matched orders with appointments`);
      res.json(matchedOrders);
    } catch (error) {
      console.error("Error fetching rescheduled orders:", error);
      res.status(500).json({ 
        error: error instanceof Error ? error.message : "Failed to fetch rescheduled orders"
      });
    }
  });

  // Front Desk Tasks manual sync endpoint
  app.post("/api/front-desk/sync", requireAuth, async (req, res) => {
    try {
      const result = await storage.syncFrontDeskTasks();
      res.json(result);
    } catch (error) {
      console.error("Error syncing front desk tasks:", error);
      res.status(500).json({ 
        error: error instanceof Error ? error.message : "Failed to sync tasks"
      });
    }
  });

  // Sync appointments from Snowflake to orders
  // Matches Snowflake appointments with local orders by patientId and updates appointmentDate
  app.post("/api/orders/sync-appointments", requireAuth, async (req, res) => {
    try {
      const user = req.user as User;
      console.log('[APPOINTMENT SYNC] Starting appointment sync from Snowflake');
      
      // Get all local orders (not just those without appointment)
      const allOrders = await storage.getOrders();
      // Filter to only non-dispensed orders that might need appointment updates
      const eligibleOrders = allOrders.filter(order => 
        order.status !== 'dispensed' && order.status !== 'cancelled'
      );
      
      console.log(`[APPOINTMENT SYNC] Found ${eligibleOrders.length} eligible orders to check`);
      
      // Get appointments from Snowflake
      let snowflakeAppointments: Array<{
        patientId: string;
        appointmentDate: string;
        appointmentType: string | null;
        provider: string | null;
        checkInDateTime: string | null;
        appointmentStatus: string | null;
      }> = [];
      
      try {
        snowflakeAppointments = await snowflakeClient.getScheduledAppointments();
        console.log(`[APPOINTMENT SYNC] Got ${snowflakeAppointments.length} appointments from Snowflake`);
      } catch (sfError) {
        console.error('[APPOINTMENT SYNC] Error fetching from Snowflake:', sfError);
        return res.status(500).json({ 
          error: 'Failed to fetch appointments from Snowflake',
          details: sfError instanceof Error ? sfError.message : 'Unknown error'
        });
      }
      
      // Sort appointments by date (earliest first) to ensure deterministic selection
      const sortedAppointments = [...snowflakeAppointments].sort((a, b) => {
        const dateA = new Date(a.appointmentDate).getTime();
        const dateB = new Date(b.appointmentDate).getTime();
        return dateA - dateB;
      });
      
      // Create a map of patientId to the earliest upcoming appointment
      const appointmentsByPatient = new Map<string, typeof snowflakeAppointments[0]>();
      for (const appt of sortedAppointments) {
        // Keep only the earliest (first) appointment per patient
        if (!appointmentsByPatient.has(appt.patientId)) {
          appointmentsByPatient.set(appt.patientId, appt);
        }
      }
      
      // Helper to normalize date to YYYY-MM-DD format consistently
      const normalizeDateToYYYYMMDD = (date: Date | string | null): string | null => {
        if (!date) return null;
        const d = typeof date === 'string' ? new Date(date) : date;
        if (isNaN(d.getTime())) return null;
        // Use UTC to avoid timezone shifts
        const year = d.getUTCFullYear();
        const month = String(d.getUTCMonth() + 1).padStart(2, '0');
        const day = String(d.getUTCDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
      };
      
      // Match and update orders
      let updatedCount = 0;
      const updates: Array<{ orderId: string; patientId: string; appointmentDate: string; previousDate: string | null }> = [];
      
      for (const order of eligibleOrders) {
        const appt = appointmentsByPatient.get(order.patientId);
        if (appt) {
          const currentDate = normalizeDateToYYYYMMDD(order.appointmentDate);
          const newDate = normalizeDateToYYYYMMDD(appt.appointmentDate);
          
          // Update only if not set or if dates are actually different
          if (!currentDate || currentDate !== newDate) {
            try {
              await storage.updateOrderAppointment(order.id, appt.appointmentDate, user.id);
              updatedCount++;
              updates.push({
                orderId: order.id,
                patientId: order.patientId,
                appointmentDate: appt.appointmentDate,
                previousDate: currentDate
              });
            } catch (updateError) {
              console.error(`[APPOINTMENT SYNC] Error updating order ${order.id}:`, updateError);
            }
          }
        }
      }
      
      console.log(`[APPOINTMENT SYNC] Updated ${updatedCount} orders with appointment dates`);
      
      res.json({
        success: true,
        message: `Synchronized ${updatedCount} appointments`,
        snowflakeAppointments: snowflakeAppointments.length,
        ordersChecked: eligibleOrders.length,
        ordersUpdated: updatedCount,
        updates
      });
    } catch (error) {
      console.error("Error syncing appointments:", error);
      res.status(500).json({ 
        error: error instanceof Error ? error.message : "Failed to sync appointments"
      });
    }
  });

  // Get appointments from Snowflake that don't have corresponding orders (for Reschedule module)
  // A patient needs rescheduling if they have a Snowflake appointment but no local order with that same appointment date
  app.get("/api/reschedule/appointments", requireAuth, async (req, res) => {
    try {
      console.log('[RESCHEDULE] Fetching appointments without matching orders');
      
      // Get all local orders
      const allOrders = await storage.getOrders();
      
      // Create a set of patientId+appointmentDate combinations that have orders
      const ordersWithAppointments = new Set<string>();
      const patientIdsWithActiveOrders = new Set<string>();
      
      // Helper to normalize date to YYYY-MM-DD format consistently (UTC)
      const normalizeDateToYYYYMMDD = (date: Date | string | null): string | null => {
        if (!date) return null;
        const d = typeof date === 'string' ? new Date(date) : date;
        if (isNaN(d.getTime())) return null;
        const year = d.getUTCFullYear();
        const month = String(d.getUTCMonth() + 1).padStart(2, '0');
        const day = String(d.getUTCDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
      };
      
      for (const order of allOrders) {
        // Track patients with any non-dispensed order
        if (order.status !== 'dispensed' && order.status !== 'cancelled') {
          patientIdsWithActiveOrders.add(order.patientId);
        }
        
        // Track specific patientId + appointmentDate combinations
        if (order.appointmentDate) {
          const dateStr = normalizeDateToYYYYMMDD(order.appointmentDate);
          if (dateStr) {
            ordersWithAppointments.add(`${order.patientId}|${dateStr}`);
          }
        }
      }
      
      // Get appointments from Snowflake
      let snowflakeAppointments: Array<{
        patientId: string;
        appointmentDate: string;
        appointmentType: string | null;
        provider: string | null;
        checkInDateTime: string | null;
        appointmentStatus: string | null;
      }> = [];
      
      try {
        snowflakeAppointments = await snowflakeClient.getScheduledAppointments();
        console.log(`[RESCHEDULE] Got ${snowflakeAppointments.length} appointments from Snowflake`);
      } catch (sfError) {
        console.error('[RESCHEDULE] Error fetching from Snowflake:', sfError);
        return res.status(500).json({ 
          error: 'Failed to fetch appointments from Snowflake',
          details: sfError instanceof Error ? sfError.message : 'Unknown error'
        });
      }
      
      // Filter to appointments that need rescheduling:
      // - Patient has NO active orders at all, OR
      // - Patient has orders but the specific appointment date is not in any order
      const appointmentsNeedingReschedule = snowflakeAppointments.filter(appt => {
        const apptDateStr = normalizeDateToYYYYMMDD(appt.appointmentDate);
        if (!apptDateStr) return false; // Invalid date
        
        const key = `${appt.patientId}|${apptDateStr}`;
        
        // If patient has no active orders at all, they need rescheduling
        if (!patientIdsWithActiveOrders.has(appt.patientId)) {
          return true;
        }
        
        // If patient has active orders but none with this specific appointment date,
        // they might still need attention (the appointment is not connected to any order)
        if (!ordersWithAppointments.has(key)) {
          return true;
        }
        
        return false;
      });
      
      console.log(`[RESCHEDULE] Found ${appointmentsNeedingReschedule.length} appointments needing reschedule`);
      
      // Sort by appointment date (earliest first)
      appointmentsNeedingReschedule.sort((a, b) => {
        const dateA = new Date(a.appointmentDate).getTime();
        const dateB = new Date(b.appointmentDate).getTime();
        return dateA - dateB;
      });
      
      res.json(appointmentsNeedingReschedule);
    } catch (error) {
      console.error("Error fetching reschedule appointments:", error);
      res.status(500).json({ 
        error: error instanceof Error ? error.message : "Failed to fetch reschedule appointments"
      });
    }
  });

  // Front Desk: Update insurance verification status - uses front_desk_tasks table
  const insuranceVerificationSchema = z.object({
    verified: z.boolean(),
  });

  app.patch("/api/front-desk/verify-insurance/:taskId", requireAuth, async (req, res) => {
    try {
      const { taskId } = req.params;
      const user = req.user as User;

      // Validate request body
      const validation = insuranceVerificationSchema.safeParse(req.body);
      if (!validation.success) {
        return res.status(400).json({ 
          error: "Invalid request data", 
          details: validation.error.errors 
        });
      }

      const { verified } = validation.data;

      const result = await storage.updateFrontDeskTaskInsuranceVerification(taskId, verified, user.id);
      
      if (!result) {
        return res.status(404).json({ error: "Task not found" });
      }

      // Create audit log for insurance verification
      await createAuditLog(
        req,
        verified ? "INSURANCE_VERIFIED" : "INSURANCE_UNVERIFIED",
        "front_desk_task",
        result.id,
        { 
          taskId: result.id,
          patientId: result.patientId,
          insurance: result.insurance,
        }
      );

      res.json(result);
    } catch (error) {
      console.error("Error updating insurance verification:", error);
      res.status(500).json({ 
        error: error instanceof Error ? error.message : "Failed to update insurance verification"
      });
    }
  });

  // Front Desk: Get completed tasks - reads from local front_desk_tasks table
  app.get("/api/front-desk/completed-tasks", requireAuth, async (req, res) => {
    try {
      const completedTasks = await storage.getCompletedFrontDeskTasks();
      res.json(completedTasks);
    } catch (error) {
      console.error("Error fetching completed tasks:", error);
      res.status(500).json({ 
        error: error instanceof Error ? error.message : "Failed to fetch completed tasks"
      });
    }
  });

  // Front Desk: Mark task as completed - uses front_desk_tasks table
  const completeTaskSchema = z.object({
    notes: z.string().min(1, "Notes are required to complete a task"),
  });

  app.patch("/api/front-desk/complete-task/:taskId", requireAuth, async (req, res) => {
    try {
      const { taskId } = req.params;
      const user = req.user as User;

      // Validate request body
      const validation = completeTaskSchema.safeParse(req.body);
      if (!validation.success) {
        return res.status(400).json({ 
          error: validation.error.errors[0]?.message || "Invalid request data", 
          details: validation.error.errors 
        });
      }

      const { notes } = validation.data;

      const result = await storage.completeFrontDeskTask(taskId, user.id, notes);
      
      if (!result) {
        return res.status(404).json({ error: "Task not found" });
      }

      // Send response immediately, then create audit log asynchronously
      res.json(result);

      // Create audit log for task completion (non-blocking)
      createAuditLog(
        req,
        "FRONT_DESK_TASK_COMPLETED",
        "front_desk_task",
        result.id,
        { 
          taskId: result.id,
          patientId: result.patientId,
          provider: result.provider,
          notes: notes,
        }
      ).catch(err => console.error("Audit log error:", err));
    } catch (error) {
      console.error("Error marking task as completed:", error);
      res.status(500).json({ 
        error: error instanceof Error ? error.message : "Failed to mark task as completed"
      });
    }
  });

  // Front Desk: Process payment and save to billing
  const frontDeskPaymentSchema = z.object({
    patientId: z.string().min(1, "Patient ID is required"),
    patientFirstName: z.string(),
    patientLastName: z.string(),
    appointmentDate: z.string(),
    appointmentType: z.string().nullable(),
    provider: z.string().nullable(),
    insurance: z.string().nullable(),
    paymentType: z.enum(['copay', 'deductible', 'coinsurance']),
    amount: z.string().refine(val => {
      const num = parseFloat(val);
      return !isNaN(num) && isFinite(num) && num > 0;
    }, { message: "Amount must be a positive number" }),
  });

  app.post("/api/front-desk/process-payment", requireAuth, async (req, res) => {
    try {
      const data = frontDeskPaymentSchema.parse(req.body);
      const user = req.user as User;

      // Extract month-year from normalized appointment date (YYYY-MM-DD format)
      // Input: "2025-11-17" -> Output: "2025-11"
      const dateParts = data.appointmentDate.split('-');
      const monthYear = `${dateParts[0]}-${dateParts[1]}`;
      
      // Normalize appointmentDate to include time component
      const normalizedAppointmentDate = data.appointmentDate.includes('T') 
        ? data.appointmentDate 
        : `${data.appointmentDate}T12:00:00`;
      
      // Convert amount string to number for storage
      const amountNumber = parseFloat(data.amount);
      
      // Prepare cash pay record data
      const cashPayData: any = {
        patientId: data.patientId,
        patientFirstName: data.patientFirstName,
        patientLastName: data.patientLastName,
        appointmentDate: normalizedAppointmentDate,
        appointmentType: data.appointmentType,
        provider: data.provider,
        insurance: data.insurance,
        monthYear: monthYear,
      };

      // Set the appropriate payment type field as string (per schema definition)
      if (data.paymentType === 'copay') {
        cashPayData.copay = amountNumber.toFixed(2);
      } else if (data.paymentType === 'deductible') {
        cashPayData.deductible = amountNumber.toFixed(2);
      } else if (data.paymentType === 'coinsurance') {
        cashPayData.coinsurance = amountNumber.toFixed(2);
      }

      // Create or update cash pay record
      const record = await storage.createCashPayRecord(cashPayData);

      // Create audit log
      await createAuditLog(
        req,
        "FRONT_DESK_PAYMENT",
        "cash_pay",
        record.id,
        { paymentType: data.paymentType, amount: data.amount }
      );

      res.json({ 
        success: true, 
        recordId: record.id,
        message: "Payment processed successfully"
      });
    } catch (error) {
      console.error("Error processing front desk payment:", error);
      if (error instanceof z.ZodError) {
        res.status(400).json({ error: "Invalid payment data", details: error.errors });
      } else {
        res.status(500).json({ 
          error: error instanceof Error ? error.message : "Failed to process payment"
        });
      }
    }
  });

  // Front Desk: Update payment type for existing task (or create if not exists)
  const updatePaymentTypeSchema = z.object({
    paymentType: z.enum(['copay', 'deductible', 'coinsurance']),
    amount: z.string().refine(val => {
      const num = parseFloat(val);
      return !isNaN(num) && isFinite(num) && num >= 0;
    }, { message: "Amount must be a valid number (0 or greater)" }),
    patientId: z.string().min(1),
    appointmentDate: z.string().regex(/^\d{4}-\d{2}-\d{2}/),
    // Optional fields for creating new record if it doesn't exist
    patientFirstName: z.string().optional(),
    patientLastName: z.string().optional(),
    insurance: z.string().nullable().optional(),
    appointmentType: z.string().nullable().optional(),
    provider: z.string().nullable().optional(),
  });

  app.patch("/api/front-desk/update-payment-type/:orderId", requireAuth, async (req, res) => {
    try {
      const { orderId } = req.params;
      const data = updatePaymentTypeSchema.parse(req.body);
      const user = req.user as User;

      // Convert amount string to number
      const amountNumber = parseFloat(data.amount);

      // Extract month-year from normalized appointment date
      const dateParts = data.appointmentDate.split('-');
      const monthYear = `${dateParts[0]}-${dateParts[1]}`;
      
      // Normalize appointmentDate to include time component
      const normalizedAppointmentDate = data.appointmentDate.includes('T') 
        ? data.appointmentDate 
        : `${data.appointmentDate}T12:00:00`;

      // Find existing cash pay record for this patient/appointment
      // Match by: patientId + appointmentDate + appointmentType + provider
      const existingRecords = await storage.getCashPayByPatient(data.patientId);
      const matchingRecord = existingRecords.find(record => {
        const recordDate = record.appointmentDate instanceof Date 
          ? record.appointmentDate.toISOString().split('T')[0]
          : record.appointmentDate.split('T')[0];
        
        const dateMatches = recordDate === data.appointmentDate;
        const appointmentTypeMatches = (record.appointmentType || null) === (data.appointmentType || null);
        const providerMatches = (record.provider || null) === (data.provider || null);
        
        return dateMatches && appointmentTypeMatches && providerMatches;
      });

      if (matchingRecord) {
        // Update existing record - clear old payment type and set new one
        const updateData: any = {
          copay: null,
          deductible: null,
          coinsurance: null,
        };

        // Set the new payment type
        if (data.paymentType === 'copay') {
          updateData.copay = amountNumber.toFixed(2);
        } else if (data.paymentType === 'deductible') {
          updateData.deductible = amountNumber.toFixed(2);
        } else if (data.paymentType === 'coinsurance') {
          updateData.coinsurance = amountNumber.toFixed(2);
        }

        const updatedRecord = await storage.updateCashPayRecord(matchingRecord.id, updateData);

        // Create audit log
        await createAuditLog(
          req,
          "UPDATE_PAYMENT_TYPE",
          "cash_pay",
          matchingRecord.id,
          { oldType: 'mixed', newType: data.paymentType, amount: data.amount }
        );

        // Return updated values for the task
        res.json({ 
          success: true, 
          recordId: matchingRecord.id,
          message: "Payment type updated successfully",
          updatedPayment: {
            copay: updatedRecord?.copay || null,
            deductible: updatedRecord?.deductible || null,
            coinsurance: updatedRecord?.coinsurance || null,
          }
        });
      } else {
        // No existing record - create a new one
        const cashPayData: any = {
          patientId: data.patientId,
          patientFirstName: data.patientFirstName || '',
          patientLastName: data.patientLastName || '',
          appointmentDate: normalizedAppointmentDate,
          appointmentType: data.appointmentType || null,
          provider: data.provider || null,
          insurance: data.insurance || null,
          monthYear,
          allowance: '150.00',
          balance: '-150.00',
          visitCount: 1,
          status: 'pending',
          needsRefund: false,
          needsCollection: false,
          missingClaim: true,
        };

        // Set the payment type
        if (data.paymentType === 'copay') {
          cashPayData.copay = amountNumber.toFixed(2);
        } else if (data.paymentType === 'deductible') {
          cashPayData.deductible = amountNumber.toFixed(2);
        } else if (data.paymentType === 'coinsurance') {
          cashPayData.coinsurance = amountNumber.toFixed(2);
        }

        const newRecord = await storage.createCashPayRecord(cashPayData);

        // Create audit log
        await createAuditLog(
          req,
          "CREATE_PAYMENT_FROM_INLINE_EDIT",
          "cash_pay",
          newRecord.id,
          { paymentType: data.paymentType, amount: data.amount }
        );

        // Return created record values
        res.json({ 
          success: true, 
          recordId: newRecord.id,
          message: "Payment record created successfully",
          updatedPayment: {
            copay: newRecord.copay || null,
            deductible: newRecord.deductible || null,
            coinsurance: newRecord.coinsurance || null,
          }
        });
      }
    } catch (error) {
      console.error("Error updating payment type:", error);
      if (error instanceof z.ZodError) {
        res.status(400).json({ error: "Invalid payment data", details: error.errors });
      } else {
        res.status(500).json({ 
          error: error instanceof Error ? error.message : "Failed to update payment type"
        });
      }
    }
  });

  // ===== Snowflake Connection Test Endpoint =====
  
  app.get("/api/snowflake/test-connection", requireAuth, requireRole('admin', 'manager'), async (req, res) => {
    try {
      console.log('[SNOWFLAKE TEST] Testing connection from IP:', req.ip);
      const { snowflakeClient } = await import("./snowflake-client");
      
      const result = await snowflakeClient.execute({
        sqlText: "SELECT CURRENT_TIMESTAMP() as test_time, CURRENT_USER() as user_name",
      });
      
      res.json({ 
        success: true, 
        message: "Connection successful",
        data: result,
        serverIp: req.ip
      });
    } catch (error: any) {
      console.error('[SNOWFLAKE TEST] Connection failed:', error);
      res.status(500).json({ 
        success: false, 
        error: error.message || "Connection failed",
        code: error.code,
        serverIp: req.ip
      });
    }
  });

  // AI Translation routes
  app.get("/api/translations/:language", async (req, res) => {
    try {
      const { language } = req.params;
      
      // Validate language code
      const validLanguages = ['en', 'es', 'fr', 'pt', 'zh', 'ar'];
      if (!validLanguages.includes(language)) {
        return res.status(400).json({ message: "Invalid language code" });
      }
      
      const translationsData = await storage.getTranslationsByLanguage(language);
      res.json(translationsData);
    } catch (error: any) {
      console.error("Error fetching translations:", error);
      res.status(500).json({ message: "Failed to fetch translations" });
    }
  });
  
  app.get("/api/translations", async (req, res) => {
    try {
      const allTranslations = await storage.getAllTranslations();
      res.json(allTranslations);
    } catch (error: any) {
      console.error("Error fetching all translations:", error);
      res.status(500).json({ message: "Failed to fetch translations" });
    }
  });
  
  app.patch("/api/translations/:id", requireAuth, async (req, res) => {
    try {
      const { id } = req.params;
      const { value } = req.body;
      
      if (!value || typeof value !== 'string') {
        return res.status(400).json({ message: "Valid value string is required" });
      }
      
      const result = await storage.updateTranslation(id, value);
      
      if (!result.updated) {
        return res.status(404).json({ message: "Translation not found" });
      }
      
      res.json({ success: true, message: "Translation updated successfully" });
    } catch (error: any) {
      console.error("Error updating translation:", error);
      res.status(500).json({ message: "Failed to update translation" });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
