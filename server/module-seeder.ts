import { db } from "./db";
import { modules } from "@shared/schema";
import { eq } from "drizzle-orm";

const SYSTEM_MODULES = [
  {
    name: "dashboard",
    displayName: "Dashboard",
    description: "View orders dashboard and statistics",
    isActive: true,
  },
  {
    name: "front_desk",
    displayName: "Front Desk",
    description: "Manage front desk tasks and patient check-in",
    isActive: true,
  },
  {
    name: "dispensing",
    displayName: "Dispensing",
    description: "Dispense medications and manage prescriptions",
    isActive: true,
  },
  {
    name: "inventory",
    displayName: "Inventory",
    description: "Manage medication inventory and stock levels",
    isActive: true,
  },
  {
    name: "care_manager",
    displayName: "Care Manager",
    description: "Manage patient care and follow-ups",
    isActive: true,
  },
  {
    name: "billing",
    displayName: "Billing",
    description: "Manage billing and payments",
    isActive: true,
  },
  {
    name: "reports",
    displayName: "Reports",
    description: "View and generate reports",
    isActive: true,
  },
  {
    name: "settings",
    displayName: "Settings",
    description: "System settings and user management",
    isActive: true,
  },
];

export async function seedModules() {
  console.log("🌱 Starting module seed...");
  
  let createdCount = 0;
  let skippedCount = 0;

  for (const moduleData of SYSTEM_MODULES) {
    try {
      // Check if module already exists
      const existing = await db
        .select()
        .from(modules)
        .where(eq(modules.name, moduleData.name))
        .limit(1);

      if (existing.length > 0) {
        console.log(`  ⏭️  Module ${moduleData.name} already exists, skipping...`);
        skippedCount++;
      } else {
        await db.insert(modules).values(moduleData);
        console.log(`  ✅ Created module: ${moduleData.displayName}`);
        createdCount++;
      }
    } catch (error) {
      console.error(`  ❌ Error creating module ${moduleData.name}:`, error);
    }
  }

  console.log(`🌱 Module seed completed: ${createdCount} modules created, ${skippedCount} modules skipped`);
}
