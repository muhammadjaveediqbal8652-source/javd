import { z } from "zod";
import { campaignFieldsSchema } from "@/lib/campaign-fields";

const moneyToCents = z
  .string()
  .trim()
  .refine((v) => v === "" || (!isNaN(Number(v)) && Number(v) >= 0), "Must be a valid amount")
  .transform((v) => (v === "" ? null : Math.round(Number(v) * 100)));

const optionalInt = z
  .string()
  .trim()
  .refine((v) => v === "" || (Number.isInteger(Number(v)) && Number(v) >= 0), "Must be a whole number")
  .transform((v) => (v === "" ? null : Number(v)));

export const productSchema = z.object({
  name: z.string().trim().min(3, "Name must be at least 3 characters").max(200),
  slug: z
    .string()
    .trim()
    .min(3)
    .max(200)
    .regex(/^[a-z0-9-]+$/, "Slug must be lowercase letters, numbers and hyphens"),
  description: z.string().trim().min(10, "Description is required").max(20000),
  shortDescription: z.string().trim().min(10, "Short description is required").max(500),
  price: z
    .string()
    .trim()
    .refine((v) => !isNaN(Number(v)) && Number(v) > 0, "Price must be greater than 0")
    .transform((v) => Math.round(Number(v) * 100)),
  salePrice: moneyToCents,
  currency: z.string().trim().length(3).toUpperCase().default("USD"),
  categoryId: z.string().min(1, "Category is required"),
  featuredImage: z.string().trim().max(500).optional().or(z.literal("")),
  galleryImages: z.array(z.string().trim().max(500)).max(10).default([]),
  deliveryDaysMin: z.coerce.number().int().min(1).max(365),
  deliveryDaysMax: z.coerce.number().int().min(1).max(365),
  linkType: z.enum(["GUEST_POST", "NICHE_EDIT", "LINK_INSERTION", "DIRECTORY", "EDITORIAL", "MIXED"]),
  domainAuthority: optionalInt,
  domainRating: optionalInt,
  organicTraffic: optionalInt,
  spamScore: optionalInt,
  dofollow: z.boolean().default(true),
  warrantyMonths: z.coerce.number().int().min(0).max(120),
  backlinksCount: z.coerce.number().int().min(0).max(100000),
  guestPostsCount: z.coerce.number().int().min(0).max(100000),
  status: z.enum(["ACTIVE", "DRAFT", "ARCHIVED"]),
  featured: z.boolean().default(false),
  seoTitle: z.string().trim().max(200).optional().or(z.literal("")),
  seoDescription: z.string().trim().max(500).optional().or(z.literal("")),
  whatsIncluded: z.array(z.string().trim().min(1).max(300)).max(30).default([]),
  requirements: z.string().trim().max(5000).optional().or(z.literal("")),
  campaignFields: campaignFieldsSchema,
});

export type ProductInput = z.infer<typeof productSchema>;

export const categorySchema = z.object({
  name: z.string().trim().min(2).max(100),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(100)
    .regex(/^[a-z0-9-]+$/, "Slug must be lowercase letters, numbers and hyphens"),
  description: z.string().trim().max(1000).optional().or(z.literal("")),
  sortOrder: z.coerce.number().int().min(0).max(1000).default(0),
});
