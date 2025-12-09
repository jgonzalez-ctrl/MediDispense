import express, { type Request, Response, NextFunction } from "express";
import session from "express-session";
import connectPgSimple from "connect-pg-simple";
import { registerRoutes } from "./routes";
import { setupVite, serveStatic, log } from "./vite";
import { seedDefaultUsers } from "./seed";
import { seedModules } from "./module-seeder";
import { injectionNotificationService } from "./injection-notification-service";
import { careManagerSyncService } from "./care-manager-sync-service";
import { externalOrdersSyncService } from "./external-orders-sync-service";
import { frontDeskSyncService } from "./front-desk-sync-service";
import { startErrorMonitoring } from "./ai-monitoring";
import { seedTranslations } from "./translation-seeder";

const app = express();

// Trust proxy - required for secure cookies to work behind Replit's proxy
app.set('trust proxy', 1);

app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// Session configuration - require SESSION_SECRET for security
if (!process.env.SESSION_SECRET && process.env.NODE_ENV === "production") {
  throw new Error("SESSION_SECRET environment variable must be set in production");
}

const PgSession = connectPgSimple(session);
app.use(
  session({
    store: new PgSession({
      conString: process.env.DATABASE_URL,
      createTableIfMissing: true,
    }),
    secret: process.env.SESSION_SECRET || "dev-secret-change-in-production",
    resave: false,
    saveUninitialized: false,
    cookie: {
      secure: process.env.NODE_ENV === "production",
      httpOnly: true,
      sameSite: "lax", // CSRF protection - prevents cross-site requests
      maxAge: 24 * 60 * 60 * 1000, // 24 hours
    },
  })
);

app.use((req, res, next) => {
  const start = Date.now();
  const path = req.path;
  let capturedJsonResponse: Record<string, any> | undefined = undefined;

  const originalResJson = res.json;
  res.json = function (bodyJson, ...args) {
    capturedJsonResponse = bodyJson;
    return originalResJson.apply(res, [bodyJson, ...args]);
  };

  res.on("finish", () => {
    const duration = Date.now() - start;
    if (path.startsWith("/api")) {
      let logLine = `${req.method} ${path} ${res.statusCode} in ${duration}ms`;
      if (capturedJsonResponse) {
        logLine += ` :: ${JSON.stringify(capturedJsonResponse)}`;
      }

      if (logLine.length > 80) {
        logLine = logLine.slice(0, 79) + "…";
      }

      log(logLine);
    }
  });

  next();
});

(async () => {
  const server = await registerRoutes(app);

  app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
    const status = err.status || err.statusCode || 500;
    const message = err.message || "Internal Server Error";

    res.status(status).json({ message });
    throw err;
  });

  // importantly only setup vite in development and after
  // setting up all the other routes so the catch-all route
  // doesn't interfere with the other routes
  if (app.get("env") === "development") {
    await setupVite(app, server);
  } else {
    serveStatic(app);
  }

  // ALWAYS serve the app on the port specified in the environment variable PORT
  // Other ports are firewalled. Default to 5000 if not specified.
  // this serves both the API and the client.
  // It is the only port that is not firewalled.
  const port = parseInt(process.env.PORT || '5000', 10);
  server.listen({
    port,
    host: "0.0.0.0",
    reusePort: true,
  }, () => {
    log(`serving on port ${port}`);
    
    // Run seeding and background services AFTER server starts listening
    // This ensures the port is available quickly and database operations don't block startup
    setImmediate(async () => {
      try {
        // Seed default users (creates them if they don't exist)
        await seedDefaultUsers();
      } catch (err) {
        console.error('Failed to seed default users:', err);
      }
      
      try {
        // Seed system modules (creates available modules)
        await seedModules();
      } catch (err) {
        console.error('Failed to seed modules:', err);
      }
      
      try {
        // Seed translations (loads existing i18n into database)
        await seedTranslations();
      } catch (err) {
        console.error('Failed to seed translations:', err);
      }
      
      // Fix orders with NDC that are incorrectly in 'in_process' status
      // They should be 'prepared' (Ready to Schedule)
      try {
        const { db } = await import('./db');
        const { orders, medications, inventory } = await import('@shared/schema');
        const { eq, and, isNotNull, ne, sql } = await import('drizzle-orm');
        
        const result = await db.execute(sql`
          UPDATE orders 
          SET status = 'prepared' 
          WHERE ndc IS NOT NULL 
            AND ndc != '' 
            AND status = 'in_process'
        `);
        
        const rowCount = (result as any).rowCount || 0;
        if (rowCount > 0) {
          console.log(`[STARTUP FIX] Updated ${rowCount} orders with NDC from 'in_process' to 'prepared'`);
        }
        
        // Ensure common NDCs have medications and inventory
        const commonNdcs = [
          { ndc: '49702-0240-15', name: 'Cabenuva 600 mg/3 mL-900 mg/3 mL IM suspension, extended release', category: 'Antiretroviral', manufacturer: 'ViiV Healthcare', strength: '600 mg/3 mL-900 mg/3 mL' }
        ];
        
        for (const med of commonNdcs) {
          try {
            // Check if medication exists
            const existingMedResult = await db.execute(sql`SELECT id FROM medications WHERE ndc = ${med.ndc}`);
            const existingMedRows = (existingMedResult as any).rows || existingMedResult;
            
            let medId: string | null = null;
            
            if (!existingMedRows || existingMedRows.length === 0) {
              // Create medication
              console.log(`[STARTUP FIX] Creating medication ${med.ndc}...`);
              const medResult = await db.execute(sql`
                INSERT INTO medications (id, name, ndc, category, manufacturer, strength)
                VALUES (gen_random_uuid()::text, ${med.name}, ${med.ndc}, ${med.category}, ${med.manufacturer}, ${med.strength})
                RETURNING id
              `);
              const rows = (medResult as any).rows || medResult;
              medId = rows?.[0]?.id;
              console.log(`[STARTUP FIX] Created medication ${med.ndc}, id: ${medId}`);
            } else {
              medId = existingMedRows[0]?.id;
              console.log(`[STARTUP FIX] Medication ${med.ndc} already exists with id: ${medId}`);
            }
            
            if (medId) {
              // Check if inventory exists for this medication
              const existingInvResult = await db.execute(sql`SELECT id, current_stock FROM inventory WHERE medication_id = ${medId}`);
              const existingInvRows = (existingInvResult as any).rows || existingInvResult;
              
              if (!existingInvRows || existingInvRows.length === 0) {
                // Create inventory with stock
                await db.execute(sql`
                  INSERT INTO inventory (id, medication_id, location, current_stock, last_updated)
                  VALUES (gen_random_uuid()::text, ${medId}, 'main', 100, NOW())
                `);
                console.log(`[STARTUP FIX] Created inventory for ${med.ndc} with 100 units stock`);
              } else if ((existingInvRows[0]?.current_stock || 0) === 0) {
                // Update stock if it's zero
                await db.execute(sql`
                  UPDATE inventory SET current_stock = 100, last_updated = NOW() 
                  WHERE medication_id = ${medId}
                `);
                console.log(`[STARTUP FIX] Updated inventory for ${med.ndc} to 100 units stock`);
              } else {
                console.log(`[STARTUP FIX] Inventory for ${med.ndc} already has ${existingInvRows[0]?.current_stock} units`);
              }
            }
          } catch (medErr) {
            console.error(`[STARTUP FIX] Error processing medication ${med.ndc}:`, medErr);
          }
        }
      } catch (err) {
        console.error('Failed to fix order statuses or medications:', err);
      }
      
      // Start background services
      injectionNotificationService.start(60 * 60 * 1000);
      careManagerSyncService.start(60 * 60 * 1000);
      externalOrdersSyncService.start(60 * 60 * 1000);
      frontDeskSyncService.start(10 * 60 * 1000); // Every 10 minutes
      
      // Start AI error monitoring (if enabled and tables exist)
      try {
        await startErrorMonitoring();
      } catch (err) {
        console.error('Failed to start AI error monitoring:', err);
      }
    });
  });
})();
