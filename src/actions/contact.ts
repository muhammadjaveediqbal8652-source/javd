"use server";

import { headers } from "next/headers";
import { contactSchema } from "@/lib/validation/checkout";
import { rateLimit, RATE_LIMITS } from "@/lib/rate-limit";
import { getSettings } from "@/lib/services/settings.service";
import nodemailer from "nodemailer";

export type ContactFormState = {
  error?: string;
  fieldErrors?: Record<string, string>;
  success?: boolean;
};

export async function submitContactAction(
  _prev: ContactFormState,
  formData: FormData
): Promise<ContactFormState> {
  const headerStore = await headers();
  const ip = headerStore.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const limited = rateLimit(`contact:${ip}`, RATE_LIMITS.contact);
  if (!limited.ok) return { error: "Too many messages. Please try again later." };

  const parsed = contactSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    subject: formData.get("subject"),
    message: formData.get("message"),
  });
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      fieldErrors[String(issue.path[0])] = issue.message;
    }
    return { fieldErrors };
  }

  const settings = await getSettings();
  const text = `From: ${parsed.data.name} <${parsed.data.email}>\n\n${parsed.data.message}`;

  const server = process.env.EMAIL_SERVER;
  if (server) {
    try {
      const transport = nodemailer.createTransport(server);
      await transport.sendMail({
        from: process.env.EMAIL_FROM || "no-reply@example.com",
        to: settings.contact_email,
        replyTo: parsed.data.email,
        subject: `[Contact] ${parsed.data.subject}`,
        text,
      });
    } catch (error) {
      console.error("[contact] Failed to send:", error);
      return { error: "Something went wrong sending your message. Please try again." };
    }
  } else {
    console.info(`[contact:dev] ${text}`);
  }

  return { success: true };
}
