# Email Configuration Guide

The A7Astream website includes automated email follow-ups that send welcome emails to studios immediately after they complete registration and sign the NDA.

## How It Works

When a studio completes the registration process:
1. Studio information is saved to the database
2. NDA signature is recorded
3. Owner receives a notification
4. **Studio automatically receives a welcome email** with:
   - Platform overview and key features
   - Beta program timeline and next steps
   - Partner benefits and perks
   - Contact information for questions

## SMTP Configuration

To enable email delivery, you need to configure SMTP credentials. The system uses environment variables for configuration.

### Required Environment Variables

Add these to your project's environment variables (via Manus Settings → Secrets):

```
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
SMTP_FROM="A7Astream" <noreply@a7astream.com>
```

### Option 1: Gmail SMTP (Recommended for Testing)

1. **Enable 2-Factor Authentication** on your Google account
2. **Generate an App Password**:
   - Go to Google Account → Security
   - Under "2-Step Verification", find "App passwords"
   - Generate a new app password for "Mail"
   - Use this password (not your regular Gmail password)

3. **Configure environment variables**:
   ```
   SMTP_HOST=smtp.gmail.com
   SMTP_PORT=587
   SMTP_SECURE=false
   SMTP_USER=your-email@gmail.com
   SMTP_PASS=your-16-character-app-password
   SMTP_FROM="A7Astream" <your-email@gmail.com>
   ```

### Option 2: SendGrid (Recommended for Production)

1. **Sign up** at https://sendgrid.com (free tier: 100 emails/day)
2. **Create an API Key** in Settings → API Keys
3. **Configure environment variables**:
   ```
   SMTP_HOST=smtp.sendgrid.net
   SMTP_PORT=587
   SMTP_SECURE=false
   SMTP_USER=apikey
   SMTP_PASS=your-sendgrid-api-key
   SMTP_FROM="A7Astream" <noreply@yourdomain.com>
   ```

### Option 3: Resend (Modern Alternative)

1. **Sign up** at https://resend.com (free tier: 100 emails/day)
2. **Get your API Key** from the dashboard
3. **Configure environment variables**:
   ```
   SMTP_HOST=smtp.resend.com
   SMTP_PORT=587
   SMTP_SECURE=false
   SMTP_USER=resend
   SMTP_PASS=your-resend-api-key
   SMTP_FROM="A7Astream" <noreply@yourdomain.com>
   ```

### Option 4: Custom SMTP Server

If you have your own SMTP server or email provider:

```
SMTP_HOST=smtp.yourdomain.com
SMTP_PORT=587 (or 465 for SSL)
SMTP_SECURE=true (if using port 465)
SMTP_USER=your-smtp-username
SMTP_PASS=your-smtp-password
SMTP_FROM="A7Astream" <noreply@yourdomain.com>
```

## Testing Email Delivery

### Without SMTP Configuration

If SMTP credentials are not configured, the system will:
- Still save studio registrations and NDAs to the database
- Still send owner notifications via Manus
- Log email sending attempts to console
- **Not send actual emails to studios**

This allows you to test the registration flow without email setup.

### With SMTP Configuration

Once SMTP is configured:
1. Complete a test registration on the website
2. Check the server logs for email delivery confirmation
3. Verify the welcome email arrives in the studio's inbox
4. Check spam folder if email doesn't appear

## Email Template Customization

The welcome email template is defined in `server/email.ts` in the `generateWelcomeEmail()` function.

You can customize:
- Email subject line
- Company branding and colors
- Platform benefits and features
- Timeline and next steps
- Contact information
- Footer text

## Troubleshooting

### Emails not sending

1. **Check SMTP credentials** are correctly set in environment variables
2. **Check server logs** for error messages
3. **Verify SMTP host and port** are correct for your provider
4. **Check spam folder** - first emails often go to spam
5. **Test with a different email address** to rule out recipient issues

### Gmail "Less secure app" error

- Gmail no longer supports "less secure apps"
- You **must** use an App Password (see Option 1 above)
- Regular Gmail password will not work

### SendGrid/Resend not working

- Verify your API key is correct
- Check you haven't exceeded free tier limits
- Ensure sender email is verified in your account

## Production Recommendations

For production use:

1. **Use a dedicated email service** (SendGrid, Resend, AWS SES)
2. **Verify your sending domain** to improve deliverability
3. **Set up SPF and DKIM records** for your domain
4. **Monitor email delivery rates** and bounce rates
5. **Add unsubscribe links** if sending marketing emails
6. **Consider email templates** with your actual branding

## Support

If you need help with email configuration, reach out to the Manus team or check your email provider's SMTP documentation.
