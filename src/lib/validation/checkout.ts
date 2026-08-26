import { z } from "zod";

export const billingInfoSchema = z.object({
  billingName: z.string().trim().min(2, "Full name is required").max(100),
  billingEmail: z.string().trim().toLowerCase().email("Valid email is required").max(255),
  billingCompany: z.string().trim().max(200).optional().or(z.literal("")),
  billingAddress: z.string().trim().max(300).optional().or(z.literal("")),
  billingCity: z.string().trim().max(100).optional().or(z.literal("")),
  billingCountry: z.string().trim().max(100).optional().or(z.literal("")),
  billingPostcode: z.string().trim().max(20).optional().or(z.literal("")),
  billingTaxId: z.string().trim().max(50).optional().or(z.literal("")),
});

export const couponCodeSchema = z
  .string()
  .trim()
  .toUpperCase()
  .min(2, "Enter a coupon code")
  .max(50)
  .regex(/^[A-Z0-9_-]+$/, "Invalid coupon code format");

export const couponSchema = z.object({
  code: couponCodeSchema,
  type: z.enum(["PERCENTAGE", "FIXED"]),
  value: z.coerce.number().positive("Value must be positive"),
  expiresAt: z.string().trim().optional().or(z.literal("")),
  usageLimit: z
    .string()
    .trim()
    .refine((v) => v === "" || (Number.isInteger(Number(v)) && Number(v) > 0), "Must be a positive whole number")
    .transform((v) => (v === "" ? null : Number(v))),
  minOrderAmount: z
    .string()
    .trim()
    .refine((v) => v === "" || (!isNaN(Number(v)) && Number(v) >= 0), "Must be a valid amount")
    .transform((v) => (v === "" ? null : Math.round(Number(v) * 100))),
  productIds: z.array(z.string()).default([]),
  active: z.boolean().default(true),
});

export const reviewSchema = z.object({
  orderId: z.string().min(1),
  productId: z.string().min(1),
  rating: z.coerce.number().int().min(1, "Rating is required").max(5),
  title: z.string().trim().min(3, "Title must be at least 3 characters").max(150),
  content: z.string().trim().min(10, "Review must be at least 10 characters").max(3000),
});

export const contactSchema = z.object({
  name: z.string().trim().min(2, "Name is required").max(100),
  email: z.string().trim().toLowerCase().email("Valid email is required"),
  subject: z.string().trim().min(3, "Subject is required").max(200),
  message: z.string().trim().min(10, "Message must be at least 10 characters").max(5000),
});
