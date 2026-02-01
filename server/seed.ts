import dotenv from "dotenv";
dotenv.config();

import { getDb } from "./db";
import { users } from "../drizzle/schema";
import { eq } from "drizzle-orm";
import bcrypt from "bcryptjs";

const ADMIN_EMAIL = "admin@a7astream.com";
const ADMIN_PASSWORD = "PASS_word#mines3478";
const ADMIN_NAME = "A7Astream Admin";

async function seed() {
  console.log("[Seed] Checking for existing admin...");

  const db = await getDb();
  if (!db) {
    console.error("[Seed] DATABASE_URL is:", process.env.DATABASE_URL);
    throw new Error("Database not available");
  }

  const existing = await db
    .select()
    .from(users)
    .where(eq(users.email, ADMIN_EMAIL))
    .limit(1);

  if (existing.length > 0) {
    console.log(
      `[Seed] Admin with email "${ADMIN_EMAIL}" already exists. Skipping.`
    );
    return;
  }

  const passwordHash = await bcrypt.hash(ADMIN_PASSWORD, 10);

  await db.insert(users).values({
    email: ADMIN_EMAIL,
    passwordHash,
    name: ADMIN_NAME,
    emailVerified: true,
    role: "admin",
  });

  console.log("[Seed] Admin created successfully.");
  console.log(`  Email:    ${ADMIN_EMAIL}`);
  console.log(`  Password: ${ADMIN_PASSWORD}`);
  console.log("");
  console.log("[!] Change ADMIN_PASSWORD before deploying to production.");
}

seed().catch(err => {
  console.error("[Seed] Failed:", err);
  process.exit(1);
});
