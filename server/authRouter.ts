import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { publicProcedure, router } from "./_core/trpc";
import {
  hashPassword,
  verifyPassword,
  generateToken,
  generateVerificationToken,
  generatePasswordResetToken,
  validatePasswordStrength,
  validateEmail,
} from "./auth";
import {
  createUser,
  getUserByEmail,
  getUserByVerificationToken,
  updateUserVerification,
  updateUserPassword,
  updateLastSignedIn,
  createPasswordResetToken,
  getPasswordResetToken,
  markPasswordResetTokenAsUsed,
} from "./db";
import { sendEmail } from "./email";
import {
  isAccountLocked,
  recordFailedAttempt,
  clearFailedAttempts,
} from "./loginAttempts";

const COOKIE_NAME = "auth_token";
const COOKIE_MAX_AGE = 7 * 24 * 60 * 60 * 1000; // 7 days

export const authRouter = router({
  /**
   * Get current user
   */
  me: publicProcedure.query(({ ctx }) => ctx.user),

  /**
   * Register new user
   */
  register: publicProcedure
    .input(
      z.object({
        email: z.string().email("Valid email is required"),
        password: z.string().min(8, "Password must be at least 8 characters"),
        name: z.string().min(1, "Name is required"),
      })
    )
    .mutation(async ({ input, ctx }) => {
      // Validate email format
      if (!validateEmail(input.email)) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "Invalid email format",
        });
      }

      // Validate password strength
      const passwordValidation = validatePasswordStrength(input.password);
      if (!passwordValidation.valid) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: passwordValidation.errors.join(", "),
        });
      }

      // Check if user already exists
      const existingUser = await getUserByEmail(input.email);
      if (existingUser) {
        throw new TRPCError({
          code: "CONFLICT",
          message: "User with this email already exists",
        });
      }

      // Hash password
      const passwordHash = await hashPassword(input.password);

      // Generate verification token
      const verificationToken = generateVerificationToken();

      // Create user
      await createUser({
        email: input.email,
        passwordHash,
        name: input.name,
        verificationToken,
        emailVerified: false,
        role: "user",
      });

      // Send verification email
      const verificationUrl = `${ctx.req.protocol}://${ctx.req.get("host")}/verify-email?token=${verificationToken}`;
      
      await sendEmail({
        to: input.email,
        subject: "Verify Your A7Astream Account",
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #C8102E;">Welcome to A7Astream!</h2>
            <p>Thank you for registering. Please verify your email address by clicking the button below:</p>
            <div style="text-align: center; margin: 30px 0;">
              <a href="${verificationUrl}" style="background-color: #C8102E; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; display: inline-block;">Verify Email</a>
            </div>
            <p>Or copy and paste this link into your browser:</p>
            <p style="color: #666; word-break: break-all;">${verificationUrl}</p>
            <p style="color: #666; font-size: 12px; margin-top: 30px;">If you didn't create an account, please ignore this email.</p>
          </div>
        `,
      });

      return {
        success: true,
        message: "Registration successful. Please check your email to verify your account.",
      };
    }),

  /**
   * Verify email
   */
  verifyEmail: publicProcedure
    .input(
      z.object({
        token: z.string(),
      })
    )
    .mutation(async ({ input }) => {
      const user = await getUserByVerificationToken(input.token);

      if (!user) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "Invalid or expired verification token",
        });
      }

      if (user.emailVerified) {
        return {
          success: true,
          message: "Email already verified",
        };
      }

      await updateUserVerification(user.id, true);

      return {
        success: true,
        message: "Email verified successfully. You can now log in.",
      };
    }),

  /**
   * Login
   */
  login: publicProcedure
    .input(
      z.object({
        email: z.string().email(),
        password: z.string(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      // Check if account is locked
      const lockStatus = isAccountLocked(input.email);
      if (lockStatus.locked && lockStatus.lockedUntil) {
        const minutesRemaining = Math.ceil(
          (lockStatus.lockedUntil.getTime() - Date.now()) / (60 * 1000)
        );
        throw new TRPCError({
          code: "TOO_MANY_REQUESTS",
          message: `Account temporarily locked due to too many failed login attempts. Please try again in ${minutesRemaining} minute(s).`,
        });
      }

      // Get user by email
      const user = await getUserByEmail(input.email);

      if (!user) {
        // Record failed attempt
        const attemptResult = recordFailedAttempt(input.email);
        const message = attemptResult.locked
          ? "Too many failed login attempts. Account locked for 15 minutes."
          : `Invalid email or password. ${attemptResult.remainingAttempts} attempt(s) remaining.`;
        
        throw new TRPCError({
          code: "UNAUTHORIZED",
          message,
        });
      }

      // Verify password
      const isValidPassword = await verifyPassword(input.password, user.passwordHash);

      if (!isValidPassword) {
        // Record failed attempt
        const attemptResult = recordFailedAttempt(input.email);
        const message = attemptResult.locked
          ? "Too many failed login attempts. Account locked for 15 minutes."
          : `Invalid email or password. ${attemptResult.remainingAttempts} attempt(s) remaining.`;
        
        throw new TRPCError({
          code: "UNAUTHORIZED",
          message,
        });
      }

      // Check if email is verified
      if (!user.emailVerified) {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "Please verify your email before logging in",
        });
      }

      // Clear failed attempts on successful login
      clearFailedAttempts(input.email);

      // Generate JWT token
      const token = generateToken(user.id, user.email, user.role);

      // Update last signed in
      await updateLastSignedIn(user.id);

      // Set cookie
      ctx.res.cookie(COOKIE_NAME, token, {
        httpOnly: true,
        secure: ctx.req.protocol === "https",
        sameSite: ctx.req.protocol === "https" ? "none" : "lax",
        maxAge: COOKIE_MAX_AGE,
        path: "/",
      });

      return {
        success: true,
        token,
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
        },
      };
    }),

  /**
   * Logout
   */
  logout: publicProcedure.mutation(({ ctx }) => {
    ctx.res.clearCookie(COOKIE_NAME, {
      httpOnly: true,
      secure: ctx.req.protocol === "https",
      sameSite: ctx.req.protocol === "https" ? "none" : "lax",
      path: "/",
      maxAge: -1,
    });

    return {
      success: true,
    };
  }),

  /**
   * Request password reset
   */
  requestPasswordReset: publicProcedure
    .input(
      z.object({
        email: z.string().email(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const user = await getUserByEmail(input.email);

      // Don't reveal if user exists or not (security best practice)
      if (!user) {
        return {
          success: true,
          message: "If an account exists with this email, you will receive a password reset link.",
        };
      }

      // Generate reset token
      const resetToken = generatePasswordResetToken();
      const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

      // Save reset token
      await createPasswordResetToken({
        userId: user.id,
        token: resetToken,
        expiresAt,
        used: false,
      });

      // Send reset email
      const resetUrl = `${ctx.req.protocol}://${ctx.req.get("host")}/reset-password?token=${resetToken}`;

      await sendEmail({
        to: user.email,
        subject: "Reset Your A7Astream Password",
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #C8102E;">Password Reset Request</h2>
            <p>We received a request to reset your password. Click the button below to create a new password:</p>
            <div style="text-align: center; margin: 30px 0;">
              <a href="${resetUrl}" style="background-color: #C8102E; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; display: inline-block;">Reset Password</a>
            </div>
            <p>Or copy and paste this link into your browser:</p>
            <p style="color: #666; word-break: break-all;">${resetUrl}</p>
            <p style="color: #666; font-size: 12px; margin-top: 30px;">This link will expire in 1 hour.</p>
            <p style="color: #666; font-size: 12px;">If you didn't request a password reset, please ignore this email.</p>
          </div>
        `,
      });

      return {
        success: true,
        message: "If an account exists with this email, you will receive a password reset link.",
      };
    }),

  /**
   * Reset password
   */
  resetPassword: publicProcedure
    .input(
      z.object({
        token: z.string(),
        newPassword: z.string().min(8),
      })
    )
    .mutation(async ({ input }) => {
      // Validate password strength
      const passwordValidation = validatePasswordStrength(input.newPassword);
      if (!passwordValidation.valid) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: passwordValidation.errors.join(", "),
        });
      }

      // Get reset token
      const resetToken = await getPasswordResetToken(input.token);

      if (!resetToken) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "Invalid or expired reset token",
        });
      }

      // Check if token is expired
      if (new Date() > resetToken.expiresAt) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "Reset token has expired",
        });
      }

      // Hash new password
      const passwordHash = await hashPassword(input.newPassword);

      // Update user password
      await updateUserPassword(resetToken.userId, passwordHash);

      // Mark token as used
      await markPasswordResetTokenAsUsed(resetToken.id);

      return {
        success: true,
        message: "Password reset successfully. You can now log in with your new password.",
      };
    }),
});
