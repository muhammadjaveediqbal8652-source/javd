"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth/guards";
import { couponSchema } from "@/lib/validation/checkout";
import type { AdminFormState } from "@/actions/admin/products";

function parseCouponForm(formData: FormData) {
  return couponSchema.safeParse({
    code: formData.get("code"),
    type: formData.get("type"),
    value: formData.get("value"),
    expiresAt: formData.get("expiresAt") ?? "",
    usageLimit: formData.get("usageLimit") ?? "",
    minOrderAmount: formData.get("minOrderAmount") ?? "",
    productIds: formData.getAll("productIds").map(String).filter(Boolean),
    active: formData.get("active") === "on",
  });
}

export async function createCouponAction(
  _prev: AdminFormState,
  formData: FormData
): Promise<AdminFormState> {
  await requireAdmin();
  const parsed = parseCouponForm(formData);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) fieldErrors[String(issue.path[0])] = issue.message;
    return { fieldErrors };
  }

  const { code, type, value, expiresAt, usageLimit, minOrderAmount, productIds, active } = parsed.data;

  if (type === "PERCENTAGE" && (value < 1 || value > 100)) {
    return { fieldErrors: { value: "Percentage must be between 1 and 100." } };
  }

  const existing = await db.coupon.findUnique({ where: { code } });
  if (existing) return { fieldErrors: { code: "A coupon with this code already exists." } };

  await db.coupon.create({
    data: {
      code,
      type,
      value: type === "FIXED" ? Math.round(value * 100) : Math.round(value),
      expiresAt: expiresAt ? new Date(expiresAt) : null,
      usageLimit,
      minOrderAmount,
      productIds,
      active,
    },
  });
  revalidatePath("/admin/coupons");
  return { success: true };
}

export async function toggleCouponAction(couponId: string): Promise<void> {
  await requireAdmin();
  const coupon = await db.coupon.findUniqueOrThrow({ where: { id: couponId } });
  await db.coupon.update({ where: { id: couponId }, data: { active: !coupon.active } });
  revalidatePath("/admin/coupons");
}

export async function deleteCouponAction(couponId: string): Promise<AdminFormState> {
  await requireAdmin();
  const usedInOrders = await db.order.count({ where: { couponId } });
  if (usedInOrders > 0) {
    await db.coupon.update({ where: { id: couponId }, data: { active: false } });
    return { error: "Coupon was used in orders, so it was deactivated instead of deleted." };
  }
  await db.coupon.delete({ where: { id: couponId } });
  revalidatePath("/admin/coupons");
  return { success: true };
}
