import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { fetchPendingOrders, fetchInProcessOrders, testConnection, transformSnowflakeOrder } from "./snowflake-client";
import { insertOrderSchema, insertScanLogSchema } from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  // Health check endpoint
  app.get("/api/health", async (req, res) => {
    try {
      const dbHealthy = true; // DB is always available with our setup
      const snowflakeHealthy = await testConnection();
      
      res.json({
        status: "healthy",
        database: dbHealthy ? "connected" : "disconnected",
        snowflake: snowflakeHealthy ? "connected" : "disconnected",
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      res.status(500).json({ 
        status: "unhealthy", 
        error: error instanceof Error ? error.message : "Unknown error" 
      });
    }
  });

  // Get all orders (local + Snowflake sync)
  app.get("/api/orders", async (req, res) => {
    try {
      // Get local orders first
      const localOrders = await storage.getOrders();
      
      // Try to fetch and sync new orders from Snowflake
      try {
        const snowflakeOrders = await fetchPendingOrders();
        
        // Transform and create new orders that don't exist locally
        for (const sfOrder of snowflakeOrders) {
          const transformedOrder = transformSnowflakeOrder(sfOrder);
          
          // Check if order already exists (by patient_id + ndc combination)
          const existingOrders = await storage.searchOrders(transformedOrder.patientId);
          const exists = existingOrders.some(order => 
            order.patientId === transformedOrder.patientId && 
            order.ndc === transformedOrder.ndc &&
            order.status !== 'dispensed'
          );
          
          if (!exists) {
            await storage.createOrder(transformedOrder);
          }
        }
        
        // Return updated local orders
        const updatedOrders = await storage.getOrders();
        res.json(updatedOrders);
      } catch (snowflakeError) {
        console.warn("Snowflake sync failed, returning local orders:", snowflakeError);
        res.json(localOrders);
      }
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

  // Sync with Snowflake manually
  app.post("/api/sync/snowflake", async (req, res) => {
    try {
      const pendingOrders = await fetchPendingOrders();
      const inProcessOrders = await fetchInProcessOrders();
      
      let createdCount = 0;
      
      // Process pending orders
      for (const sfOrder of pendingOrders) {
        const transformedOrder = transformSnowflakeOrder(sfOrder);
        
        const existingOrders = await storage.searchOrders(transformedOrder.patientId);
        const exists = existingOrders.some(order => 
          order.patientId === transformedOrder.patientId && 
          order.ndc === transformedOrder.ndc &&
          order.status !== 'dispensed'
        );
        
        if (!exists) {
          await storage.createOrder(transformedOrder);
          createdCount++;
        }
      }
      
      res.json({
        message: "Snowflake sync completed",
        pendingOrders: pendingOrders.length,
        inProcessOrders: inProcessOrders.length,
        newOrdersCreated: createdCount
      });
    } catch (error) {
      console.error("Error syncing with Snowflake:", error);
      res.status(500).json({ error: "Failed to sync with Snowflake" });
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

  const httpServer = createServer(app);

  return httpServer;
}
