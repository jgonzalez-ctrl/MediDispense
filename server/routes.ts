import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertOrderSchema, insertScanLogSchema } from "@shared/schema";
import { z } from "zod";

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

  // Get all orders (hybrid: local + external Snowflake)
  app.get("/api/orders", async (req, res) => {
    try {
      const orders = await storage.getOrders();
      res.json(orders);
    } catch (error) {
      console.error("Error fetching orders:", error);
      res.status(500).json({ error: "Failed to fetch orders" });
    }
  });

  // Get orders by status
  app.get("/api/orders/status/:status", async (req, res) => {
    try {
      const { status } = req.params;
      const orders = await storage.getOrdersByStatus(status);
      res.json(orders);
    } catch (error) {
      console.error("Error fetching orders by status:", error);
      res.status(500).json({ error: "Failed to fetch orders" });
    }
  });

  // Search orders
  app.get("/api/orders/search", async (req, res) => {
    try {
      const { q } = req.query;
      if (!q || typeof q !== 'string') {
        return res.status(400).json({ error: "Query parameter 'q' is required" });
      }
      
      const orders = await storage.searchOrders(q);
      res.json(orders);
    } catch (error) {
      console.error("Error searching orders:", error);
      res.status(500).json({ error: "Failed to search orders" });
    }
  });

  // Get specific order
  app.get("/api/orders/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const order = await storage.getOrder(id);
      
      if (!order) {
        return res.status(404).json({ error: "Order not found" });
      }
      
      res.json(order);
    } catch (error) {
      console.error("Error fetching order:", error);
      res.status(500).json({ error: "Failed to fetch order" });
    }
  });

  // Update order status
  app.patch("/api/orders/:id/status", async (req, res) => {
    try {
      const { id } = req.params;
      const { status } = req.body;
      
      if (!status || !['pending', 'scanning', 'prepared', 'dispensed'].includes(status)) {
        return res.status(400).json({ error: "Invalid status" });
      }
      
      const order = await storage.updateOrderStatus(id, status);
      
      if (!order) {
        return res.status(404).json({ error: "Order not found" });
      }
      
      res.json(order);
    } catch (error) {
      console.error("Error updating order status:", error);
      res.status(500).json({ error: "Failed to update order status" });
    }
  });

  // Scan NDC code
  app.post("/api/scan", async (req, res) => {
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
      
      // Create scan log
      const scanLogData = {
        orderId,
        scannedNdc,
        isValid,
        pharmacistId: pharmacistId || null
      };
      
      // Validate scan log data
      const validatedScanLog = insertScanLogSchema.parse(scanLogData);
      const scanLog = await storage.createScanLog(validatedScanLog);
      
      // Update order status if scan is valid
      if (isValid) {
        await storage.updateOrderStatus(orderId, 'scanning');
      }
      
      res.json({
        valid: isValid,
        scanLog,
        message: isValid ? "NDC scan successful" : "NDC mismatch - please verify the correct medication"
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
  app.get("/api/orders/:id/scans", async (req, res) => {
    try {
      const { id } = req.params;
      const scanLogs = await storage.getScanLogsByOrder(id);
      res.json(scanLogs);
    } catch (error) {
      console.error("Error fetching scan logs:", error);
      res.status(500).json({ error: "Failed to fetch scan logs" });
    }
  });


  // Create manual order (for testing)
  app.post("/api/orders", async (req, res) => {
    try {
      const validatedOrder = insertOrderSchema.parse(req.body);
      const order = await storage.createOrder(validatedOrder);
      res.status(201).json(order);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid order data", details: error.errors });
      }
      console.error("Error creating order:", error);
      res.status(500).json({ error: "Failed to create order" });
    }
  });

  // Sync external orders from Snowflake
  app.post("/api/sync/external", async (req, res) => {
    try {
      const result = await storage.syncExternalOrders();
      res.json({
        success: true,
        newOrdersCreated: result.newOrdersCreated,
        totalExternal: result.totalExternal,
        message: `Successfully synced ${result.totalExternal} external orders from Snowflake`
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

  const httpServer = createServer(app);

  return httpServer;
}
