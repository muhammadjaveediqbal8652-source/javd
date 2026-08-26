import type { Metadata } from "next";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth/guards";
import { OrderTable } from "@/components/dashboard/order-table";

export const metadata: Metadata = { title: "Pending Orders", robots: { index: false } };

export default async function PendingOrdersPage() {
  const user = await requireUser("/dashboard/pending");
  const orders = await db.order.findMany({
    where: {
      userId: user.id,
      status: { in: ["PAYMENT_PENDING", "PAID", "PROCESSING", "IN_REVIEW"] },
    },
    include: { items: true },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Pending Orders</h1>
        <p className="mt-1 text-sm text-slate-500">
          Orders awaiting payment or currently being worked on.
        </p>
      </div>
      <OrderTable
        orders={orders}
        emptyTitle="No pending orders"
        emptyDescription="You have no orders in progress right now."
      />
    </div>
  );
}
