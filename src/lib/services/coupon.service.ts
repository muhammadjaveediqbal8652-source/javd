import "server-only";
import { db } from "@/lib/db";
import type { CartItemDetailed } from "@/lib/cart";

export type CouponValidationResult =
  | { valid: true; couponId: string; code: string; discount: number }
  | { valid: false; error: string };

/**
 * Validate a coupon against the current cart and compute the discount in cents.
 * Product-specific coupons only discount matching line items.
 */
export async function validateCoupon(
  code: string,
  items: CartItemDetailed[],
  subtotal: number
): Promise<CouponValidationResult> {
  const coupon = await db.coupon.findUnique({ where: { code: code.toUpperCase() } });

  if (!coupon || !coupon.active) {
    return { valid: false, error: "This coupon code is not valid." };
  }
  if (coupon.expiresAt && coupon.expiresAt < new Date()) {
    return { valid: false, error: "This coupon has expired." };
  }
  if (coupon.usageLimit !== null && coupon.usedCount >= coupon.usageLimit) {
    return { valid: false, error: "This coupon has reached its usage limit." };
  }
  if (coupon.minOrderAmount !== null && subtotal < coupon.minOrderAmount) {
    return {
      valid: false,
      error: `This coupon requires a minimum order of $${(coupon.minOrderAmount / 100).toFixed(2)}.`,
    };
  }

  // Determine the eligible amount (all items, or only specified products).
  const eligibleAmount =
    coupon.productIds.length === 0
      ? subtotal
      : items
          .filter((item) => coupon.productIds.includes(item.productId))
          .reduce((sum, item) => sum + item.lineTotal, 0);

  if (eligibleAmount === 0) {
    return { valid: false, error: "This coupon doesn't apply to any items in your cart." };
  }

  const discount =
    coupon.type === "PERCENTAGE"
      ? Math.min(Math.round((eligibleAmount * coupon.value) / 100), eligibleAmount)
      : Math.min(coupon.value, eligibleAmount);

  return { valid: true, couponId: coupon.id, code: coupon.code, discount };
}
