import type { Request } from "express";
import { verifyToken } from "../auth";
import { getUserById } from "../db";
import type { User } from "../../drizzle/schema";

/**
 * Extract JWT token from Authorization header or cookies
 */
function extractToken(req: Request): string | null {
  // Check Authorization header first (Bearer token)
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith("Bearer ")) {
    return authHeader.substring(7);
  }

  // Check cookies
  const cookieToken = req.cookies?.auth_token;
  if (cookieToken) {
    return cookieToken;
  }

  return null;
}

/**
 * Authenticate request using JWT token
 * Returns user if authenticated, null otherwise
 */
export async function authenticateRequest(req: Request): Promise<User | null> {
  const token = extractToken(req);
  
  if (!token) {
    return null;
  }

  // Verify JWT token
  const decoded = verifyToken(token);
  if (!decoded) {
    return null;
  }

  // Get user from database
  const user = await getUserById(decoded.userId);
  if (!user) {
    return null;
  }

  return user;
}
