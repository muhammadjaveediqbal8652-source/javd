"use server";

import { headers } from "next/headers";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth/session";
import { getCartSummary, clearCart } from "@/lib/cart";
import { validateCoupon } from "@/lib/services/coupon.service";
import { createOrder } from "@/lib/services/order.service";
import { getSettings } from "@/lib/services/settings.service";
import { billingInfoSchema, couponCodeSchema } from "@/lib/validation/checkout";
import { parseCampaignFields, validateCampaignAnswers } from "@/lib/campaign-fields";
import { rateLimit, RATE_LIMITS } from "@/lib/rate-limit";
import {
  createPaddleTransaction,
  ensurePaddleCustomer,
} from "@/lib/services/payment/paddle.service";
import {
  isPaddleConfigured,
  getPaddleClientToken,
  getPaddleEnvironment,
} from "@/lib/services/payment/paddle.config";

export type CouponState = {
  code?: string;
  discount?: number;
  error?: string;
};

export async function applyCouponAction(_prev: CouponState, formData: FormData): Promise<CouponState> {
  const parsed = couponCodeSchema.safeParse(formData.get("code"));
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Invalid coupon code." };

  const cart = await getCartSummary();
  if (cart.items.length === 0) return { error: "Your cart is empty." };

  const result = await validateCoupon(parsed.data, cart.items, cart.subtotal);
  if (!result.valid) return { error: result.error };
  return { code: result.code, discount: result.discount };
}

export type PlaceOrderResult =
  | { ok: true; orderId: string; orderNumber: string; payment: PaymentInitResult }
  | { ok: false; error?: string; fieldErrors?: Record<string, string> };

export type PaymentInitResult =
  | {
      mode: "paddle";
      transactionId: string;
      clientToken: string;
      environment: "sandbox" | "production";
      customerEmail: string;
    }
  | { mode: "unconfigured" };

export async function placeOrderAction(formData: FormData): Promise<PlaceOrderResult> {
  const user = await getCurrentUser();
  if (!user) return { ok: false, error: "Please log in to complete your order." };

  const headerStore = await headers();
  const ip = headerStore.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const limited = rateLimit(`checkout:${user.id}:${ip}`, RATE_LIMITS.checkout);
  if (!limited.ok) return { ok: false, error: "Too many attempts. Please wait a minute." };

  if (formData.get("acceptTerms") !== "on") {
    return { ok: false, fieldErrors: { acceptTerms: "You must accept the Terms & Conditions." } };
  }

  const cart = await getCartSummary();
  if (cart.items.length === 0) return { ok: false, error: "Your cart is empty." };

  // --- Billing ---
  const billingParsed = billingInfoSchema.safeParse({
    billingName: formData.get("billingName"),
    billingEmail: formData.get("billingEmail"),
    billingCompany: formData.get("billingCompany"),
    billingAddress: formData.get("billingAddress"),
    billingCity: formData.get("billingCity"),
    billingCountry: formData.get("billingCountry"),
    billingPostcode: formData.get("billingPostcode"),
    billingTaxId: formData.get("billingTaxId"),
  });
  if (!billingParsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of billingParsed.error.issues) {
      fieldErrors[String(issue.path[0])] = issue.message;
    }
    return { ok: false, fieldErrors };
  }

  // --- Dynamic campaign details (validated against each product's config) ---
  const campaignData: Record<string, Record<string, string>> = {};
  const fileIds: Record<string, string[]> = {};
  const fieldErrors: Record<string, string> = {};

  for (const item of cart.items) {
    const fields = parseCampaignFields(item.campaignFields);
    const answers: Record<string, unknown> = {};
    for (const field of fields) {
      answers[field.key] = formData.get(`campaign_${item.productId}_${field.key}`);
    }
    const { data, errors } = validateCampaignAnswers(fields, answers);
    for (const [key, message] of Object.entries(errors)) {
      fieldErrors[`campaign_${item.productId}_${key}`] = message;
    }
    campaignData[item.productId] = data;

    // Collect uploaded file IDs (comma-separated, validated for ownership in createOrder).
    const ids: string[] = [];
    for (const field of fields.filter((f) => f.type === "file")) {
      const value = data[field.key];
      if (value) ids.push(...value.split(",").map((s) => s.trim()).filter(Boolean));
    }
    fileIds[item.productId] = ids;
  }

  if (Object.keys(fieldErrors).length > 0) return { ok: false, fieldErrors };

  // --- Totals (always recomputed server-side; never trust the client) ---
  let discount = 0;
  let couponId: string | undefined;
  let couponCode: string | undefined;

  const rawCoupon = formData.get("couponCode");
  if (typeof rawCoupon === "string" && rawCoupon.trim()) {
    const parsedCode = couponCodeSchema.safeParse(rawCoupon);
    if (parsedCode.success) {
      const result = await validateCoupon(parsedCode.data, cart.items, cart.subtotal);
      if (result.valid) {
        discount = result.discount;
        couponId = result.couponId;
        couponCode = result.code;
      }
    }
  }

  const settings = await getSettings();
  const taxRate = settings.tax_enabled === "true" ? Number(settings.tax_rate_percent) || 0 : 0;
  const taxable = Math.max(0, cart.subtotal - discount);
  const tax = Math.round((taxable * taxRate) / 100);
  const total = taxable + tax;
  const currency = cart.items[0]?.currency ?? settings.currency ?? "USD";

  // --- Create the order (status: PAYMENT_PENDING) ---
  const order = await createOrder({
    userId: user.id,
    items: cart.items,
    campaignData,
    fileIds,
    billing: {
      billingName: billingParsed.data.billingName,
      billingEmail: billingParsed.data.billingEmail,
      billingCompany: billingParsed.data.billingCompany || undefined,
      billingAddress: billingParsed.data.billingAddress || undefined,
      billingCity: billingParsed.data.billingCity || undefined,
      billingCountry: billingParsed.data.billingCountry || undefined,
      billingPostcode: billingParsed.data.billingPostcode || undefined,
      billingTaxId: billingParsed.data.billingTaxId || undefined,
    },
    subtotal: cart.subtotal,
    discount,
    tax,
    total,
    currency,
    couponId,
    couponCode,
  });

  // --- Initialize Paddle payment ---
  let payment: PaymentInitResult = { mode: "unconfigured" };

  if (isPaddleConfigured()) {
    try {
      const paddleCustomerId = await ensurePaddleCustomer(
        billingParsed.data.billingEmail,
        billingParsed.data.billingName,
        user.paddleCustomerId
      );

      const txn = await createPaddleTransaction({
        orderId: order.id,
        orderNumber: order.orderNumber,
        customerEmail: billingParsed.data.billingEmail,
        customerName: billingParsed.data.billingName,
        paddleCustomerId,
        currency,
        discountCents: discount,
        items: cart.items.map((item) => ({
          name: item.name,
          description: item.name,
          quantity: item.quantity,
          unitAmountCents: item.unitPrice,
          currency: item.currency,
        })),
      });

      await db.payment.create({
        data: {
          orderId: order.id,
          provider: "paddle",
          paddleTransactionId: txn.transactionId,
          paddleCustomerId: txn.paddleCustomerId,
          amount: total,
          currency,
          status: "PENDING",
        },
      });

      const clientToken = getPaddleClientToken();
      if (clientToken) {
        payment = {
          mode: "paddle",
          transactionId: txn.transactionId,
          clientToken,
          environment: getPaddleEnvironment(),
          customerEmail: billingParsed.data.billingEmail,
        };
      }
    } catch (error) {
      // Order stays PAYMENT_PENDING; customer can retry payment later.
      console.error("[checkout] Paddle transaction creation failed:", error);
      await db.payment.create({
        data: {
          orderId: order.id,
          provider: "paddle",
          amount: total,
          currency,
          status: "PENDING",
          failureReason: "transaction_creation_failed",
        },
      });
    }
  } else {
    await db.payment.create({
      data: {
        orderId: order.id,
        provider: "paddle",
        amount: total,
        currency,
        status: "PENDING",
        failureReason: null,
      },
    });
  }

  await clearCart();

  return { ok: true, orderId: order.id, orderNumber: order.orderNumber, payment };
}
