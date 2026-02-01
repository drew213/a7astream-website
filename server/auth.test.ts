import { describe, expect, it } from "vitest";
import {
  hashPassword,
  verifyPassword,
  generateToken,
  verifyToken,
  validatePasswordStrength,
  validateEmail,
} from "./auth";

describe("Password Hashing", () => {
  it("should hash a password", async () => {
    const password = "TestPassword123";
    const hash = await hashPassword(password);
    
    expect(hash).toBeTruthy();
    expect(hash).not.toBe(password);
    expect(hash.length).toBeGreaterThan(50);
  });

  it("should verify correct password", async () => {
    const password = "TestPassword123";
    const hash = await hashPassword(password);
    const isValid = await verifyPassword(password, hash);
    
    expect(isValid).toBe(true);
  });

  it("should reject incorrect password", async () => {
    const password = "TestPassword123";
    const hash = await hashPassword(password);
    const isValid = await verifyPassword("WrongPassword123", hash);
    
    expect(isValid).toBe(false);
  });
});

describe("JWT Tokens", () => {
  it("should generate a valid JWT token", () => {
    const token = generateToken(1, "test@example.com", "user");
    
    expect(token).toBeTruthy();
    expect(typeof token).toBe("string");
    expect(token.split(".")).toHaveLength(3); // JWT has 3 parts
  });

  it("should verify and decode a valid token", () => {
    const userId = 123;
    const email = "test@example.com";
    const role = "admin";
    
    const token = generateToken(userId, email, role);
    const decoded = verifyToken(token);
    
    expect(decoded).toBeTruthy();
    expect(decoded?.userId).toBe(userId);
    expect(decoded?.email).toBe(email);
    expect(decoded?.role).toBe(role);
  });

  it("should reject invalid token", () => {
    const decoded = verifyToken("invalid.token.here");
    
    expect(decoded).toBeNull();
  });

  it("should reject tampered token", () => {
    const token = generateToken(1, "test@example.com", "user");
    const tamperedToken = token.slice(0, -5) + "xxxxx";
    const decoded = verifyToken(tamperedToken);
    
    expect(decoded).toBeNull();
  });
});

describe("Password Validation", () => {
  it("should accept strong password", () => {
    const result = validatePasswordStrength("StrongPass123");
    
    expect(result.valid).toBe(true);
    expect(result.errors).toHaveLength(0);
  });

  it("should reject password too short", () => {
    const result = validatePasswordStrength("Short1");
    
    expect(result.valid).toBe(false);
    expect(result.errors).toContain("Password must be at least 8 characters long");
  });

  it("should reject password without uppercase", () => {
    const result = validatePasswordStrength("lowercase123");
    
    expect(result.valid).toBe(false);
    expect(result.errors).toContain("Password must contain at least one uppercase letter");
  });

  it("should reject password without lowercase", () => {
    const result = validatePasswordStrength("UPPERCASE123");
    
    expect(result.valid).toBe(false);
    expect(result.errors).toContain("Password must contain at least one lowercase letter");
  });

  it("should reject password without numbers", () => {
    const result = validatePasswordStrength("NoNumbers");
    
    expect(result.valid).toBe(false);
    expect(result.errors).toContain("Password must contain at least one number");
  });

  it("should return multiple errors for weak password", () => {
    const result = validatePasswordStrength("weak");
    
    expect(result.valid).toBe(false);
    expect(result.errors.length).toBeGreaterThan(1);
  });
});

describe("Email Validation", () => {
  it("should accept valid email", () => {
    expect(validateEmail("test@example.com")).toBe(true);
    expect(validateEmail("user.name+tag@example.co.uk")).toBe(true);
  });

  it("should reject invalid email", () => {
    expect(validateEmail("notanemail")).toBe(false);
    expect(validateEmail("@example.com")).toBe(false);
    expect(validateEmail("test@")).toBe(false);
    expect(validateEmail("test@.com")).toBe(false);
  });
});
