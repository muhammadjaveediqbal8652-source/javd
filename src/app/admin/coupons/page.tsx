import type { Metadata } from "next";
import { db } from "@/lib/db";
import { CouponManager } from "@/components/admin/coupon-manager";

export const metadata: Metadata = { title: "Coupons — Admin", robots: { index: false } };

export default async function AdminCouponsPage() {
  const [coupons, products] = await Promise.all([
    db.coupon.findMany({ orderBy: { createdAt: "desc" } }),
    db.product.findMany({
      where: { status: "ACTIVE" },
      select: { id: true, name: true },
      orderBy: { name: "asc" },
    }),
  ]);

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Coupons</h1>
        <p className="mt-1 text-sm text-slate-500">
          Percentage or fixed discounts with expiry dates, usage limits and product restrictions.
        </p>
      </div>
      <CouponManager
        coupons={coupons.map((c) => ({
          id: c.id,
          code: c.code,
          type: c.type,
          value: c.value,
          expiresAt: c.expiresAt?.toISOString() ?? null,
          usageLimit: c.usageLimit,
          usedCount: c.usedCount,
          minOrderAmount: c.minOrderAmount,
          productCount: c.productIds.length,
          active: c.active,
        }))}
        products={products}
      />
    </div>
  );
}
