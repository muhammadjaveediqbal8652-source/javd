import Link from "next/link";
import { Package, ArrowRight } from "lucide-react";
import { formatMoney } from "@/lib/money";
import { formatDate } from "@/lib/utils";
import { OrderStatusBadge, PaymentStatusBadge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { ButtonLink } from "@/components/ui/button";
import type { Order, OrderItem } from "@prisma/client";

export function OrderTable({
  orders,
  emptyTitle = "No orders yet",
  emptyDescription = "When you place an order, it will show up here with live status tracking.",
}: {
  orders: (Order & { items: OrderItem[] })[];
  emptyTitle?: string;
  emptyDescription?: string;
}) {
  if (orders.length === 0) {
    return (
      <EmptyState
        icon={Package}
        title={emptyTitle}
        description={emptyDescription}
        action={
          <ButtonLink href="/services" size="sm">
            Browse services <ArrowRight className="h-4 w-4" />
          </ButtonLink>
        }
      />
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-100 bg-slate-50/60 text-xs uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-5 py-3.5 font-semibold">Order</th>
              <th className="px-5 py-3.5 font-semibold">Items</th>
              <th className="px-5 py-3.5 font-semibold">Total</th>
              <th className="px-5 py-3.5 font-semibold">Payment</th>
              <th className="px-5 py-3.5 font-semibold">Status</th>
              <th className="px-5 py-3.5 font-semibold">Date</th>
              <th className="px-5 py-3.5" />
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {orders.map((order) => (
              <tr key={order.id} className="transition-colors hover:bg-slate-50/60">
                <td className="px-5 py-4 font-mono text-xs font-semibold text-slate-900">
                  {order.orderNumber}
                </td>
                <td className="max-w-52 truncate px-5 py-4 text-slate-600">
                  {order.items.map((i) => i.productName).join(", ")}
                </td>
                <td className="px-5 py-4 font-semibold text-slate-900">
                  {formatMoney(order.total, order.currency)}
                </td>
                <td className="px-5 py-4">
                  <PaymentStatusBadge status={order.paymentStatus} />
                </td>
                <td className="px-5 py-4">
                  <OrderStatusBadge status={order.status} />
                </td>
                <td className="px-5 py-4 whitespace-nowrap text-slate-500">{formatDate(order.createdAt)}</td>
                <td className="px-5 py-4 text-right">
                  <Link
                    href={`/dashboard/orders/${order.id}`}
                    className="text-sm font-semibold text-brand-600 hover:text-brand-700"
                  >
                    View
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
