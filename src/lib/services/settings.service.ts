import "server-only";
import { db } from "@/lib/db";

/**
 * Key-value site settings with sensible defaults.
 * Admin-editable via /admin/settings.
 */

export const SETTING_DEFAULTS: Record<string, string> = {
  site_name: "RankForge",
  site_tagline: "Premium Backlinks & Guest Posts Marketplace",
  logo_url: "",
  favicon_url: "",
  contact_email: "support@example.com",
  currency: "USD",
  tax_enabled: "false",
  tax_rate_percent: "0",
  tax_label: "VAT",
  social_twitter: "https://twitter.com/example",
  social_facebook: "https://facebook.com/example",
  social_linkedin: "https://linkedin.com/company/example",
  footer_text: "Premium link building services trusted by agencies and site owners worldwide.",
};

export async function getSettings(): Promise<Record<string, string>> {
  const rows = await db.siteSettings.findMany();
  const settings = { ...SETTING_DEFAULTS };
  for (const row of rows) settings[row.key] = row.value;
  return settings;
}

export async function getSetting(key: string): Promise<string> {
  const row = await db.siteSettings.findUnique({ where: { key } });
  return row?.value ?? SETTING_DEFAULTS[key] ?? "";
}

export async function setSettings(values: Record<string, string>): Promise<void> {
  await db.$transaction(
    Object.entries(values).map(([key, value]) =>
      db.siteSettings.upsert({
        where: { key },
        update: { value },
        create: { key, value },
      })
    )
  );
}
