import bcrypt from "bcryptjs";
import { db } from "./db";
import { users } from "@shared/schema";
import { eq } from "drizzle-orm";

interface SeedUser {
  username: string;
  password: string;
  role: "admin" | "pharmacy" | "manager" | "care_manager" | "front_desk" | "nurse";
  fullName: string;
  email: string;
}

const defaultUsers: SeedUser[] = [
  {
    username: "jgonzalez",
    password: "Bliss2901",
    role: "admin",
    fullName: "José González",
    email: "jgonzalez@pharmdispense.com"
  },
  {
    username: "Bmorales",
    password: "Bliss2901",
    role: "pharmacy",
    fullName: "Brenda Morales",
    email: "bmorales@pharmdispense.com"
  },
  {
    username: "Mvargas",
    password: "Bliss2901",
    role: "manager",
    fullName: "María Vargas",
    email: "mvargas@pharmdispense.com"
  },
  {
    username: "Mavenancio",
    password: "Bliss2901",
    role: "care_manager",
    fullName: "Miguel Avenancio",
    email: "mavenancio@pharmdispense.com"
  },
  {
    username: "mmuriel",
    password: "Bliss2901",
    role: "front_desk",
    fullName: "María Muriel",
    email: "mmuriel@pharmdispense.com"
  },
  {
    username: "enurse",
    password: "Bliss2901",
    role: "nurse",
    fullName: "Elizabeth Nurse",
    email: "enurse@pharmdispense.com"
  },
  {
    username: "iramirez",
    password: "Bliss2901",
    role: "nurse",
    fullName: "Ivelisse Ramirez",
    email: "iramirez@pharmdispense.com"
  },
  {
    username: "dbaez",
    password: "Bliss2901",
    role: "manager",
    fullName: "Daniel Baez",
    email: "dbaez@pharmdispense.com"
  }
];

export async function seedDefaultUsers() {
  try {
    console.log("🌱 Starting user seed...");
    
    let createdCount = 0;
    let skippedCount = 0;

    for (const seedUser of defaultUsers) {
      // Check if user already exists
      const existingUser = await db
        .select()
        .from(users)
        .where(eq(users.username, seedUser.username))
        .limit(1);

      if (existingUser.length > 0) {
        console.log(`  ⏭️  User ${seedUser.username} already exists, skipping...`);
        skippedCount++;
        continue;
      }

      // Create new user with hashed password
      const hashedPassword = await bcrypt.hash(seedUser.password, 10);
      
      await db.insert(users).values({
        username: seedUser.username,
        password: hashedPassword,
        role: seedUser.role,
        fullName: seedUser.fullName,
        email: seedUser.email,
        isActive: true
      });

      console.log(`  ✅ Created user: ${seedUser.username} (${seedUser.role})`);
      createdCount++;
    }

    console.log(`🌱 Seed completed: ${createdCount} users created, ${skippedCount} users skipped`);
  } catch (error) {
    console.error("❌ Error seeding users:", error);
    throw error;
  }
}
