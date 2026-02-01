import { TRPCError } from "@trpc/server";
import { ENV } from "./env";
import nodemailer from "nodemailer";

export type NotificationPayload = {
  title: string;
  content: string;
  recipientEmail: string;
};

const TITLE_MAX_LENGTH = 1200;
const CONTENT_MAX_LENGTH = 20000;

const trimValue = (value: string): string => value.trim();

const isNonEmptyString = (value: unknown): value is string =>
  typeof value === "string" && value.trim().length > 0;

const validatePayload = (input: NotificationPayload): NotificationPayload => {
  if (!isNonEmptyString(input.title)) {
    throw new TRPCError({
      code: "BAD_REQUEST",
      message: "Notification title is required.",
    });
  }
  if (!isNonEmptyString(input.content)) {
    throw new TRPCError({
      code: "BAD_REQUEST",
      message: "Notification content is required.",
    });
  }
  if (!isNonEmptyString(input.recipientEmail)) {
    throw new TRPCError({
      code: "BAD_REQUEST",
      message: "Recipient email is required.",
    });
  }

  const title = trimValue(input.title);
  const content = trimValue(input.content);
  const recipientEmail = trimValue(input.recipientEmail);

  if (title.length > TITLE_MAX_LENGTH) {
    throw new TRPCError({
      code: "BAD_REQUEST",
      message: `Notification title must be at most ${TITLE_MAX_LENGTH} characters.`,
    });
  }
  if (content.length > CONTENT_MAX_LENGTH) {
    throw new TRPCError({
      code: "BAD_REQUEST",
      message: `Notification content must be at most ${CONTENT_MAX_LENGTH} characters.`,
    });
  }

  return { title, content, recipientEmail };
};

const createTransporter = () => {
  if (!ENV.smtpHost || !ENV.smtpUser || !ENV.smtpPass) {
    throw new TRPCError({
      code: "INTERNAL_SERVER_ERROR",
      message: "SMTP configuration is incomplete.",
    });
  }

  return nodemailer.createTransport({
    host: ENV.smtpHost,
    port: ENV.smtpPort ?? 587,
    secure: ENV.smtpSecure ?? false,
    auth: {
      user: ENV.smtpUser,
      pass: ENV.smtpPass,
    },
  });
};

/**
 * Sends a notification email to the registrant via SendGrid SMTP.
 * Returns `true` if the email was sent successfully, `false` if
 * delivery fails (callers can retry or log). Validation errors
 * bubble up as TRPC errors so callers can fix the payload.
 */
export async function notifyOwner(
  payload: NotificationPayload
): Promise<boolean> {
  const { title, content, recipientEmail } = validatePayload(payload);

  if (!ENV.emailFrom) {
    throw new TRPCError({
      code: "INTERNAL_SERVER_ERROR",
      message: "Sender email (EMAIL_FROM) is not configured.",
    });
  }

  const transporter = createTransporter();

  try {
    await transporter.sendMail({
      from: ENV.emailFrom,
      to: recipientEmail,
      subject: title,
      text: content,
    });

    return true;
  } catch (error) {
    console.warn(
      "[Notification] Error sending email via SendGrid SMTP:",
      error
    );
    return false;
  }
}
