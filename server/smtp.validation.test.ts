import { describe, expect, it } from "vitest";
import { sendEmail } from "./email";

describe("SMTP Configuration Validation", () => {
  it("should successfully connect to SMTP server and validate credentials", async () => {
    // This test validates that SMTP credentials are correct by attempting to send a test email
    // If credentials are invalid, this will throw an error
    
    const testEmail = {
      to: process.env.SMTP_FROM || "test@example.com", // Send to ourselves for testing
      subject: "SMTP Configuration Test",
      html: "<p>This is a test email to validate SMTP configuration.</p>",
    };

    try {
      const result = await sendEmail(testEmail);
      
      // If we get here, SMTP credentials are valid
      expect(result).toBeTruthy();
      console.log("✓ SMTP credentials validated successfully");
    } catch (error: any) {
      // Provide helpful error message based on the error type
      if (error.code === "EAUTH") {
        throw new Error(
          "SMTP Authentication failed. Please check your SMTP_USER and SMTP_PASS credentials. " +
          "For Gmail, ensure you're using an App Password, not your regular password."
        );
      } else if (error.code === "ECONNECTION") {
        throw new Error(
          "Could not connect to SMTP server. Please check SMTP_HOST and SMTP_PORT are correct."
        );
      } else {
        throw new Error(`SMTP validation failed: ${error.message}`);
      }
    }
  }, 30000); // 30 second timeout for email sending
});
