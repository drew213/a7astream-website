/**
 * In-memory store for tracking failed login attempts
 * For production, consider using Redis for distributed systems
 */

interface LoginAttempt {
  count: number;
  firstAttempt: Date;
  lockedUntil: Date | null;
}

const loginAttempts = new Map<string, LoginAttempt>();

const MAX_ATTEMPTS = 5;
const LOCKOUT_DURATION_MS = 15 * 60 * 1000; // 15 minutes
const ATTEMPT_WINDOW_MS = 15 * 60 * 1000; // 15 minutes

/**
 * Record a failed login attempt
 * Returns true if account should be locked
 */
export function recordFailedAttempt(identifier: string): { locked: boolean; remainingAttempts: number; lockedUntil?: Date } {
  const now = new Date();
  const attempt = loginAttempts.get(identifier);

  if (!attempt) {
    // First failed attempt
    loginAttempts.set(identifier, {
      count: 1,
      firstAttempt: now,
      lockedUntil: null,
    });
    return { locked: false, remainingAttempts: MAX_ATTEMPTS - 1 };
  }

  // Check if we're still in the lockout period
  if (attempt.lockedUntil && attempt.lockedUntil > now) {
    return {
      locked: true,
      remainingAttempts: 0,
      lockedUntil: attempt.lockedUntil,
    };
  }

  // Check if the attempt window has expired
  const windowExpired = now.getTime() - attempt.firstAttempt.getTime() > ATTEMPT_WINDOW_MS;
  
  if (windowExpired) {
    // Reset the counter
    loginAttempts.set(identifier, {
      count: 1,
      firstAttempt: now,
      lockedUntil: null,
    });
    return { locked: false, remainingAttempts: MAX_ATTEMPTS - 1 };
  }

  // Increment the counter
  const newCount = attempt.count + 1;
  
  if (newCount >= MAX_ATTEMPTS) {
    // Lock the account
    const lockedUntil = new Date(now.getTime() + LOCKOUT_DURATION_MS);
    loginAttempts.set(identifier, {
      count: newCount,
      firstAttempt: attempt.firstAttempt,
      lockedUntil,
    });
    return {
      locked: true,
      remainingAttempts: 0,
      lockedUntil,
    };
  }

  // Update the counter
  loginAttempts.set(identifier, {
    ...attempt,
    count: newCount,
  });

  return {
    locked: false,
    remainingAttempts: MAX_ATTEMPTS - newCount,
  };
}

/**
 * Check if an account is currently locked
 */
export function isAccountLocked(identifier: string): { locked: boolean; lockedUntil?: Date } {
  const attempt = loginAttempts.get(identifier);
  
  if (!attempt || !attempt.lockedUntil) {
    return { locked: false };
  }

  const now = new Date();
  
  if (attempt.lockedUntil > now) {
    return {
      locked: true,
      lockedUntil: attempt.lockedUntil,
    };
  }

  // Lockout period has expired
  return { locked: false };
}

/**
 * Clear failed attempts after successful login
 */
export function clearFailedAttempts(identifier: string): void {
  loginAttempts.delete(identifier);
}

/**
 * Get remaining attempts before lockout
 */
export function getRemainingAttempts(identifier: string): number {
  const attempt = loginAttempts.get(identifier);
  
  if (!attempt) {
    return MAX_ATTEMPTS;
  }

  const now = new Date();
  
  // Check if locked
  if (attempt.lockedUntil && attempt.lockedUntil > now) {
    return 0;
  }

  // Check if window expired
  const windowExpired = now.getTime() - attempt.firstAttempt.getTime() > ATTEMPT_WINDOW_MS;
  
  if (windowExpired) {
    return MAX_ATTEMPTS;
  }

  return Math.max(0, MAX_ATTEMPTS - attempt.count);
}

/**
 * Clean up expired entries (call periodically)
 */
export function cleanupExpiredAttempts(): void {
  const now = new Date();
  const toDelete: string[] = [];
  
  loginAttempts.forEach((attempt, identifier) => {
    const windowExpired = now.getTime() - attempt.firstAttempt.getTime() > ATTEMPT_WINDOW_MS;
    const lockoutExpired = !attempt.lockedUntil || attempt.lockedUntil < now;
    
    if (windowExpired && lockoutExpired) {
      toDelete.push(identifier);
    }
  });
  
  toDelete.forEach(identifier => loginAttempts.delete(identifier));
}

// Run cleanup every 5 minutes
setInterval(cleanupExpiredAttempts, 5 * 60 * 1000);
