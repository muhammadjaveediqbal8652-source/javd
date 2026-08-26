import { z } from "zod";

/**
 * Dynamic campaign field system.
 * Admins configure which fields each product requires — no code changes needed.
 */

export const CAMPAIGN_FIELD_TYPES = ["text", "url", "textarea", "file"] as const;
export type CampaignFieldType = (typeof CAMPAIGN_FIELD_TYPES)[number];

export const campaignFieldSchema = z.object({
  key: z
    .string()
    .min(1)
    .max(50)
    .regex(/^[a-z0-9_]+$/, "Key must be lowercase letters, numbers and underscores"),
  label: z.string().min(1).max(100),
  type: z.enum(CAMPAIGN_FIELD_TYPES),
  required: z.boolean(),
  placeholder: z.string().max(200).optional(),
  helpText: z.string().max(300).optional(),
});

export type CampaignField = z.infer<typeof campaignFieldSchema>;

export const campaignFieldsSchema = z.array(campaignFieldSchema).max(20);

/** Parse a product's stored campaignFields JSON safely. */
export function parseCampaignFields(json: unknown): CampaignField[] {
  const result = campaignFieldsSchema.safeParse(json);
  return result.success ? result.data : [];
}

/** Standard field presets shown in the admin product editor. */
export const CAMPAIGN_FIELD_PRESETS: CampaignField[] = [
  { key: "target_website_url", label: "Target Website URL", type: "url", required: true, placeholder: "https://yourwebsite.com" },
  { key: "target_page_url", label: "Target Page URL", type: "url", required: false, placeholder: "https://yourwebsite.com/page" },
  { key: "primary_keyword", label: "Primary Keyword", type: "text", required: true, placeholder: "e.g. best running shoes" },
  { key: "secondary_keywords", label: "Secondary Keywords", type: "textarea", required: false, placeholder: "One keyword per line" },
  { key: "anchor_text", label: "Anchor Text", type: "text", required: true, placeholder: "Exact anchor text for your link" },
  { key: "destination_url", label: "Destination URL", type: "url", required: false, placeholder: "Where the link should point" },
  { key: "preferred_topic", label: "Preferred Topic", type: "text", required: false, placeholder: "Topic for the article" },
  { key: "business_description", label: "Website / Business Description", type: "textarea", required: false, placeholder: "Tell us about your website and business" },
  { key: "special_instructions", label: "Special Instructions", type: "textarea", required: false, placeholder: "Anything else we should know" },
  { key: "content_brief", label: "Content Brief / Files", type: "file", required: false, helpText: "Upload a brief, keyword list, or other documents" },
];

/**
 * Validate submitted answers against a product's field configuration.
 * Returns cleaned data or a map of field errors.
 */
export function validateCampaignAnswers(
  fields: CampaignField[],
  answers: Record<string, unknown>
): { data: Record<string, string>; errors: Record<string, string> } {
  const data: Record<string, string> = {};
  const errors: Record<string, string> = {};

  for (const field of fields) {
    const raw = answers[field.key];
    const value = typeof raw === "string" ? raw.trim() : "";

    if (field.type === "file") {
      // File fields are validated separately via the upload endpoint;
      // the answer holds uploaded file IDs (comma-separated).
      if (field.required && !value) {
        errors[field.key] = `${field.label} is required`;
      } else if (value) {
        data[field.key] = value.slice(0, 2000);
      }
      continue;
    }

    if (field.required && !value) {
      errors[field.key] = `${field.label} is required`;
      continue;
    }
    if (!value) continue;

    if (field.type === "url") {
      const urlCheck = z.string().url().safeParse(value);
      if (!urlCheck.success) {
        errors[field.key] = `${field.label} must be a valid URL (include https://)`;
        continue;
      }
    }

    const maxLen = field.type === "textarea" ? 5000 : 500;
    data[field.key] = value.slice(0, maxLen);
  }

  return { data, errors };
}
