import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Package, Wallet, CheckCircle2, Clock4 } from "lucide-react";
import { db } from "@/lib/db";
import { getCustomerStats } from "@/lib/services/order.service";
import { formatMoney } from "@/lib/money";
import { formatDate } from "@/lib/utils";
import { StatCard } from "@/components/dashboard/stat-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { OrderStatusBadge, PaymentStatusBadge } from "@/components/ui/badge";

export const metadata: Metadata = { title: "Customer Details — Admin", robots: { index: false } };

export default async function AdminCustomerDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const customer = await db.user.findUnique({
    where: { id },
    include: {
      orders: { include: { items: true }, orderBy: { createdAt: "desc" } },
    },
  });
  if (!customer) notFound();

  const stats = await getCustomerStats(customer.id);

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/admin/customers"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-brand-700"
        >
          <ArrowLeft className="h-4 w-4" /> Back to customers
        </Link>
        <h1 className="mt-3 text-2xl font-bold tracking-tight text-slate-900">{customer.name}</h1>
        <p className="mt-1 text-sm text-slate-500">
          {customer.email} · Member since {formatDate(customer.createdAt)}
          {customer.paddleCustomerId && (
            <> · Paddle: <span className="font-mono text-xs">{customer.paddleCustomerId}</span></>
          )}
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total Orders" value={String(stats.totalOrders)} icon={Package} accent="brand" />
        <StatCard label="Pending" value={String(stats.pendingOrders)} icon={Clock4} accent="amber" />
        <StatCard label="Completed" value={String(stats.completedOrders)} icon={CheckCircle2} accent="green" />
        <StatCard label="Total Spent" value={formatMoney(stats.totalSpent)} icon={Wallet} accent="violet" />
      </div>

      <div className="grid gap-6 xl:grid-cols-[1fr_320px]">
        <Card>
          <CardHeader>
            <CardTitle>Orders</CardTitle>
          </CardHeader>
          <CardContent className="px-0 py-0">
            {customer.orders.length === 0 ? (
              <p className="px-6 py-8 text-center text-sm text-slate-500">No orders yet.</p>
            ) : (
              <ul className="divide-y divide-slate-100">
                {customer.orders.map((order) => (
                  <li key={order.id} className="flex flex-wrap items-center gap-3 px-6 py-4">
                    <div className="min-w-0 flex-1">
                      <Link
                        href={`/admin/orders/${order.id}`}
                        className="font-mono text-xs font-semibold text-brand-700 hover:underline"
                      >
                        {order.orderNumber}
                      </Link>
                      <p className="truncate text-xs text-slate-500">
                        {order.items.map((i) => i.productName).join(", ")} · {formatDate(order.createdAt)}
                      </p>
                    </div>
                    <span className="text-sm font-semibold text-slate-900">
                      {formatMoney(order.total, order.currency)}
                    </span>
                    <PaymentStatusBadge status={order.paymentStatus} />
                    <OrderStatusBadge status={order.status} />
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card className="h-fit">
          <CardHeader>
            <CardTitle>Billing information</CardTitle>
          </CardHeader>
          <CardContent>
            {customer.billingAddress || customer.billingCompany ? (
              <address className="space-y-0.5 text-sm not-italic text-slate-600">
                {customer.billingCompany && <p className="font-semibold text-slate-900">{customer.billingCompany}</p>}
                {customer.billingAddress && <p>{customer.billingAddress}</p>}
                {(customer.billingCity || customer.billingPostcode) && (
                  <p>
                    {customer.billingCity} {customer.billingPostcode}
                  </p>
                )}
                {customer.billingCountry && <p>{customer.billingCountry}</p>}
                {customer.billingTaxId && <p>Tax ID: {customer.billingTaxId}</p>}
              </address>
            ) : (
              <p className="text-sm text-slate-500">No billing information saved.</p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
