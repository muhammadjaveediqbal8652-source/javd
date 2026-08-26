import type { Metadata } from "next";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth/guards";
import { OrderTable } from "@/components/dashboard/order-table";

export const metadata: Metadata = { title: "Completed Orders", robots: { index: false } };

export default async function CompletedOrdersPage() {
  const user = await requireUser("/dashboard/completed");
  const orders = await db.order.findMany({
    where: { userId: user.id, status: "COMPLETED" },
    include: { items: true },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Completed Orders</h1>
        <p className="mt-1 text-sm text-slate-500">
          Delivered orders — leave a review to help other customers.
        </p>
      </div>
      <OrderTable
        orders={orders}
        emptyTitle="No completed orders yet"
        emptyDescription="Completed orders with delivery reports will appear here."
      />
    </div>
  );
}
