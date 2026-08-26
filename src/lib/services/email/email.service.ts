import "server-only";
import nodemailer from "nodemailer";
import { db } from "@/lib/db";
import { getSettings } from "@/lib/services/settings.service";
import { renderTemplate, EMAIL_TEMPLATE_DEFAULTS } from "@/lib/services/email/templates";

/**
 * Email notification service.
 * Provider is configured entirely through environment variables:
 *   EMAIL_SERVER — SMTP connection string (smtp://user:pass@host:port)
 *   EMAIL_FROM   — From address
 * When EMAIL_SERVER is not configured, emails are logged to the console
 * instead of being sent (safe for development).
 */

function getTransport() {
  const server = process.env.EMAIL_SERVER;
  if (!server) return null;
  return nodemailer.createTransport(server);
}

async function sendEmail(to: string, subject: string, text: string): Promise<void> {
  const transport = getTransport();
  const from = process.env.EMAIL_FROM || "no-reply@example.com";

  if (!transport) {
    console.info(`[email:dev] To: ${to} | Subject: ${subject}\n${text}`);
    return;
  }

  try {
    await transport.sendMail({ from, to, subject, text });
  } catch (error) {
    // Email failures must never break the order flow.
    console.error(`[email] Failed to send "${subject}" to ${to}:`, error);
  }
}

/**
 * Send a templated notification email. Template content is loaded from the
 * database (admin-editable) and falls back to shipped defaults.
 */
export async function sendTemplatedEmail(
  templateKey: string,
  to: string,
  variables: Record<string, string>
): Promise<void> {
  const [dbTemplate, settings] = await Promise.all([
    db.emailTemplate.findUnique({ where: { key: templateKey } }),
    getSettings(),
  ]);

  const fallback = EMAIL_TEMPLATE_DEFAULTS.find((t) => t.key === templateKey);
  const template = dbTemplate ?? (fallback ? { ...fallback, enabled: true } : null);
  if (!template || !template.enabled) return;

  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  const allVariables: Record<string, string> = {
    site_name: settings.site_name,
    contact_email: settings.contact_email,
    dashboard_url: `${appUrl}/dashboard`,
    ...variables,
  };

  await sendEmail(
    to,
    renderTemplate(template.subject, allVariables),
    renderTemplate(template.body, allVariables)
  );
}

/** Create an in-app notification for a user. */
export async function createNotification(
  userId: string,
  type: string,
  title: string,
  body: string,
  link?: string
): Promise<void> {
  await db.notification.create({ data: { userId, type, title, body, link } });
}
