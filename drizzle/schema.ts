import { boolean, int, mysqlEnum, mysqlTable, text, timestamp, varchar } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow with independent authentication.
 * Uses email/password authentication with bcrypt hashing.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  /**
   * Surrogate primary key. Auto-incremented numeric value managed by the database.
   * Use this for relations between tables.
   */
  id: int("id").autoincrement().primaryKey(),
  /** User's email address - used for login */
  email: varchar("email", { length: 320 }).notNull().unique(),
  /** Bcrypt hashed password */
  passwordHash: varchar("passwordHash", { length: 255 }).notNull(),
  /** User's full name */
  name: varchar("name", { length: 255 }),
  /** Email verification status */
  emailVerified: boolean("emailVerified").default(false).notNull(),
  /** Email verification token */
  verificationToken: varchar("verificationToken", { length: 255 }),
  /** User role for access control */
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  /** Account creation timestamp */
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  /** Last update timestamp */
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  /** Last successful login timestamp */
  lastSignedIn: timestamp("lastSignedIn"),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Studios table for beta program registration
 */
export const studios = mysqlTable("studios", {
  id: int("id").autoincrement().primaryKey(),
  companyName: varchar("companyName", { length: 255 }).notNull(),
  contactPerson: varchar("contactPerson", { length: 255 }).notNull(),
  email: varchar("email", { length: 320 }).notNull(),
  studioSize: varchar("studioSize", { length: 50 }).notNull(),
  contentFocus: text("contentFocus").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Studio = typeof studios.$inferSelect;
export type InsertStudio = typeof studios.$inferInsert;

/**
 * NDAs table for signed non-disclosure agreements
 */
export const ndas = mysqlTable("ndas", {
  id: int("id").autoincrement().primaryKey(),
  companyName: varchar("companyName", { length: 255 }).notNull(),
  signerName: varchar("signerName", { length: 255 }).notNull(),
  signerTitle: varchar("signerTitle", { length: 255 }).notNull(),
  email: varchar("email", { length: 320 }).notNull(),
  signatureData: text("signatureData").notNull(), // Base64 encoded signature image
  ipAddress: varchar("ipAddress", { length: 45 }),
  signedAt: timestamp("signedAt").defaultNow().notNull(),
});

export type Nda = typeof ndas.$inferSelect;
export type InsertNda = typeof ndas.$inferInsert;

/**
 * Password reset tokens table for secure password recovery
 */
export const passwordResetTokens = mysqlTable("passwordResetTokens", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  token: varchar("token", { length: 255 }).notNull().unique(),
  expiresAt: timestamp("expiresAt").notNull(),
  used: boolean("used").default(false).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type PasswordResetToken = typeof passwordResetTokens.$inferSelect;
export type InsertPasswordResetToken = typeof passwordResetTokens.$inferInsert;