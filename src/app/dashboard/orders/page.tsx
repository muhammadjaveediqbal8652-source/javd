import type { Metadata } from "next";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth/guards";
import { OrderTable } from "@/components/dashboard/order-table";

export const metadata: Metadata = { title: "My Orders", robots: { index: false } };

export default async function MyOrdersPage() {
  const user = await requireUser("/dashboard/orders");
  const orders = await db.order.findMany({
    where: { userId: user.id },
    include: { items: true },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">My Orders</h1>
        <p className="mt-1 text-sm text-slate-500">All your orders, newest first.</p>
      </div>
      <OrderTable orders={orders} />
    </div>
  );
}
