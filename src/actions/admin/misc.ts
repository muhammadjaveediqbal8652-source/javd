"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth/guards";
import { setSettings } from "@/lib/services/settings.service";
import type { AdminFormState } from "@/actions/admin/products";
import type { ReviewStatus } from "@prisma/client";

// --- Reviews moderation ---

export async function moderateReviewAction(
  reviewId: string,
  status: "APPROVED" | "REJECTED"
): Promise<void> {
  await requireAdmin();
  await db.review.update({ where: { id: reviewId }, data: { status: status as ReviewStatus } });
  revalidatePath("/admin/reviews");
}

export async function deleteReviewAction(reviewId: string): Promise<void> {
  await requireAdmin();
  await db.review.delete({ where: { id: reviewId } });
  revalidatePath("/admin/reviews");
}

// --- Settings ---

const SETTINGS_KEYS = [
  "site_name",
  "site_tagline",
  "logo_url",
  "favicon_url",
  "contact_email",
  "currency",
  "tax_enabled",
  "tax_rate_percent",
  "tax_label",
  "social_twitter",
  "social_facebook",
  "social_linkedin",
  "footer_text",
] as const;

export async function updateSettingsAction(
  _prev: AdminFormState,
  formData: FormData
): Promise<AdminFormState> {
  await requireAdmin();

  const values: Record<string, string> = {};
  for (const key of SETTINGS_KEYS) {
    const raw = formData.get(key);
    if (raw !== null) values[key] = String(raw).trim().slice(0, 1000);
  }

  values.tax_enabled = formData.get("tax_enabled") === "on" ? "true" : "false";

  if (values.tax_rate_percent) {
    const rate = Number(values.tax_rate_percent);
    if (!Number.isFinite(rate) || rate < 0 || rate > 100) {
      return { fieldErrors: { tax_rate_percent: "Tax rate must be between 0 and 100." } };
    }
  }
  if (values.contact_email && !z.string().email().safeParse(values.contact_email).success) {
    return { fieldErrors: { contact_email: "Enter a valid email address." } };
  }

  await setSettings(values);
  revalidatePath("/", "layout");
  return { success: true };
}

// --- Email templates ---

export async function updateEmailTemplateAction(
  templateKey: string,
  _prev: AdminFormState,
  formData: FormData
): Promise<AdminFormState> {
  await requireAdmin();

  const schema = z.object({
    subject: z.string().trim().min(1, "Subject is required").max(300),
    body: z.string().trim().min(1, "Body is required").max(20000),
    enabled: z.boolean(),
  });
  const parsed = schema.safeParse({
    subject: formData.get("subject"),
    body: formData.get("body"),
    enabled: formData.get("enabled") === "on",
  });
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) fieldErrors[String(issue.path[0])] = issue.message;
    return { fieldErrors };
  }

  await db.emailTemplate.update({
    where: { key: templateKey },
    data: parsed.data,
  });
  revalidatePath("/admin/email-templates");
  return { success: true };
}
