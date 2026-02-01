import nodemailer from "nodemailer";
import { ENV } from "./_core/env";

/**
 * Email service for sending automated follow-up emails to studios
 * Uses SMTP configuration from environment variables
 */

interface SendEmailParams {
  to: string;
  subject: string;
  html: string;
  text?: string;
}

/**
 * Send an email using configured SMTP transport
 */
export async function sendEmail({ to, subject, html, text }: SendEmailParams): Promise<boolean> {
  try {
    // Create transporter using SMTP configuration
    // In production, configure these via environment variables
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || "smtp.gmail.com",
      port: parseInt(process.env.SMTP_PORT || "587"),
      secure: process.env.SMTP_SECURE === "true",
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });

    // Send email
    await transporter.sendMail({
      from: process.env.SMTP_FROM || `"A7Astream" <noreply@a7astream.com>`,
      to,
      subject,
      text: text || html.replace(/<[^>]*>/g, ""), // Fallback to stripped HTML
      html,
    });

    console.log(`[Email] Successfully sent to ${to}`);
    return true;
  } catch (error) {
    console.error(`[Email] Failed to send to ${to}:`, error);
    return false;
  }
}

/**
 * Generate welcome email HTML for studios after registration and NDA signing
 */
export function generateWelcomeEmail(params: {
  companyName: string;
  contactPerson: string;
}): { subject: string; html: string } {
  const { companyName, contactPerson } = params;

  const subject = `Welcome to A7Astream Beta Program - ${companyName}`;

  const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Welcome to A7Astream Beta</title>
</head>
<body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; background-color: #f5f5f7;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f5f5f7; padding: 40px 20px;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="background-color: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);">
          
          <!-- Header -->
          <tr>
            <td style="background: linear-gradient(135deg, #C8102E 0%, #D91E3E 100%); padding: 40px 30px; text-align: center;">
              <h1 style="margin: 0; color: #ffffff; font-size: 32px; font-weight: 700; letter-spacing: -0.5px;">
                Welcome to A7Astream
              </h1>
              <p style="margin: 10px 0 0 0; color: rgba(255, 255, 255, 0.9); font-size: 16px;">
                Beta Program • Founding Partner
              </p>
            </td>
          </tr>

          <!-- Content -->
          <tr>
            <td style="padding: 40px 30px;">
              <p style="margin: 0 0 20px 0; color: #1f2937; font-size: 16px; line-height: 1.6;">
                Dear ${contactPerson},
              </p>
              
              <p style="margin: 0 0 20px 0; color: #1f2937; font-size: 16px; line-height: 1.6;">
                Thank you for registering <strong>${companyName}</strong> for the A7Astream beta program and signing our NDA. 
                We're excited to have you as a potential founding partner in revolutionizing content streaming for independent studios.
              </p>

              <h2 style="margin: 30px 0 15px 0; color: #1f2937; font-size: 22px; font-weight: 600;">
                What Happens Next
              </h2>

              <div style="background-color: #f9fafb; border-left: 4px solid #C8102E; padding: 20px; margin: 20px 0; border-radius: 4px;">
                <p style="margin: 0 0 15px 0; color: #1f2937; font-size: 15px; line-height: 1.6;">
                  <strong style="color: #C8102E;">Week 1-2:</strong> Our team will review your application and reach out to schedule a discovery call to understand your content distribution needs.
                </p>
                <p style="margin: 0 0 15px 0; color: #1f2937; font-size: 15px; line-height: 1.6;">
                  <strong style="color: #C8102E;">Week 3-4:</strong> Selected partners will receive access to our technical documentation, API specifications, and platform roadmap.
                </p>
                <p style="margin: 0; color: #1f2937; font-size: 15px; line-height: 1.6;">
                  <strong style="color: #C8102E;">Q2 2026:</strong> Beta platform launch with founding partners receiving priority onboarding and dedicated technical support.
                </p>
              </div>

              <h2 style="margin: 30px 0 15px 0; color: #1f2937; font-size: 22px; font-weight: 600;">
                Platform Overview
              </h2>

              <p style="margin: 0 0 20px 0; color: #1f2937; font-size: 16px; line-height: 1.6;">
                A7Astream is building the next-generation streaming infrastructure that empowers independent studios to:
              </p>

              <ul style="margin: 0 0 20px 0; padding-left: 20px; color: #1f2937; font-size: 15px; line-height: 1.8;">
                <li style="margin-bottom: 8px;"><strong>Distribute globally</strong> without prohibitive CDN costs through our optimized edge network</li>
                <li style="margin-bottom: 8px;"><strong>Monetize flexibly</strong> with built-in subscription, pay-per-view, and ad-supported models</li>
                <li style="margin-bottom: 8px;"><strong>Own your audience</strong> with direct viewer relationships and first-party data analytics</li>
                <li style="margin-bottom: 8px;"><strong>Scale effortlessly</strong> from thousands to millions of concurrent viewers with zero infrastructure management</li>
              </ul>

              <h2 style="margin: 30px 0 15px 0; color: #1f2937; font-size: 22px; font-weight: 600;">
                Beta Partner Benefits
              </h2>

              <table width="100%" cellpadding="0" cellspacing="0" style="margin: 20px 0;">
                <tr>
                  <td style="padding: 15px; background-color: #f0fdf4; border-radius: 8px; margin-bottom: 10px;">
                    <p style="margin: 0; color: #166534; font-size: 15px; line-height: 1.6;">
                      <strong>🎯 50% reduced platform fees</strong> for the first 12 months after launch
                    </p>
                  </td>
                </tr>
                <tr><td style="height: 10px;"></td></tr>
                <tr>
                  <td style="padding: 15px; background-color: #eff6ff; border-radius: 8px;">
                    <p style="margin: 0; color: #1e40af; font-size: 15px; line-height: 1.6;">
                      <strong>⚡ Priority feature requests</strong> and direct input into platform roadmap
                    </p>
                  </td>
                </tr>
                <tr><td style="height: 10px;"></td></tr>
                <tr>
                  <td style="padding: 15px; background-color: #fef3c7; border-radius: 8px;">
                    <p style="margin: 0; color: #92400e; font-size: 15px; line-height: 1.6;">
                      <strong>🚀 White-glove onboarding</strong> with dedicated technical support team
                    </p>
                  </td>
                </tr>
                <tr><td style="height: 10px;"></td></tr>
                <tr>
                  <td style="padding: 15px; background-color: #fce7f3; border-radius: 8px;">
                    <p style="margin: 0; color: #831843; font-size: 15px; line-height: 1.6;">
                      <strong>📊 Advanced analytics</strong> and audience insights from day one
                    </p>
                  </td>
                </tr>
              </table>

              <h2 style="margin: 30px 0 15px 0; color: #1f2937; font-size: 22px; font-weight: 600;">
                Questions?
              </h2>

              <p style="margin: 0 0 20px 0; color: #1f2937; font-size: 16px; line-height: 1.6;">
                Our team is here to help. Reply to this email or reach out to us at 
                <a href="mailto:partners@a7astream.com" style="color: #C8102E; text-decoration: none;">partners@a7astream.com</a> 
                with any questions about the platform, beta program, or partnership opportunities.
              </p>

              <div style="text-align: center; margin: 40px 0 20px 0;">
                <a href="https://a7astream.com" style="display: inline-block; background: linear-gradient(135deg, #C8102E 0%, #D91E3E 100%); color: #ffffff; text-decoration: none; padding: 14px 32px; border-radius: 8px; font-size: 16px; font-weight: 600;">
                  Visit A7Astream
                </a>
              </div>

              <p style="margin: 30px 0 0 0; color: #6b7280; font-size: 14px; line-height: 1.6;">
                Best regards,<br>
                <strong>The A7Astream Team</strong>
              </p>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background-color: #f9fafb; padding: 30px; text-align: center; border-top: 1px solid #e5e7eb;">
              <p style="margin: 0 0 10px 0; color: #6b7280; font-size: 13px;">
                © 2026 A7Astream. All rights reserved.
              </p>
              <p style="margin: 0; color: #9ca3af; font-size: 12px;">
                This email was sent because you registered for the A7Astream beta program.
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>
  `.trim();

  return { subject, html };
}
