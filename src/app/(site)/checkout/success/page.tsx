import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2, Clock4, ArrowRight, PackageCheck } from "lucide-react";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth/guards";
import { formatMoney } from "@/lib/money";
import { OrderStatusBadge, PaymentStatusBadge } from "@/components/ui/badge";
import { PaymentStatusPoller } from "@/components/checkout/payment-status-poller";
import { ButtonLink } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Order Confirmation",
  robots: { index: false },
};

export default async function OrderSuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ order?: string }>;
}) {
  const user = await requireUser();
  const { order: orderId } = await searchParams;
  if (!orderId) notFound();

  const order = await db.order.findFirst({
    where: { id: orderId, userId: user.id },
    include: { items: true },
  });
  if (!order) notFound();

  const isPaid = order.paymentStatus === "COMPLETED";

  return (
    <div className="mx-auto max-w-2xl px-4 py-16 sm:px-6">
      <PaymentStatusPoller isPending={!isPaid} />

      <div className="text-center">
        {isPaid ? (
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100">
            <CheckCircle2 className="h-8 w-8 text-emerald-600" />
          </span>
        ) : (
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-amber-100">
            <Clock4 className="h-8 w-8 text-amber-600" />
          </span>
        )}
        <h1 className="mt-6 text-3xl font-bold tracking-tight text-slate-900">
          {isPaid ? "Payment confirmed — thank you!" : "Order received!"}
        </h1>
        <p className="mx-auto mt-3 max-w-md text-slate-500">
          {isPaid
            ? "Your payment has been verified and our team is starting on your campaign."
            : "Your order has been created and is awaiting payment confirmation. This page will update automatically once your payment is verified."}
        </p>
      </div>

      <div className="mt-10 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs uppercase tracking-wide text-slate-400">Order number</p>
            <p className="mt-0.5 font-mono text-lg font-bold text-slate-900">{order.orderNumber}</p>
          </div>
          <div className="flex gap-2">
            <PaymentStatusBadge status={order.paymentStatus} />
            <OrderStatusBadge status={order.status} />
          </div>
        </div>

        <ul className="mt-6 divide-y divide-slate-100 border-t border-slate-100">
          {order.items.map((item) => (
            <li key={item.id} className="flex justify-between gap-3 py-3 text-sm">
              <span className="text-slate-600">
                {item.productName} <span className="text-slate-400">× {item.quantity}</span>
              </span>
              <span className="font-semibold text-slate-900">
                {formatMoney(item.lineTotal, order.currency)}
              </span>
            </li>
          ))}
        </ul>

        <dl className="mt-4 space-y-1.5 border-t border-slate-100 pt-4 text-sm">
          {order.discount > 0 && (
            <div className="flex justify-between text-emerald-600">
              <dt>Discount {order.couponCode && `(${order.couponCode})`}</dt>
              <dd>−{formatMoney(order.discount, order.currency)}</dd>
            </div>
          )}
          {order.tax > 0 && (
            <div className="flex justify-between text-slate-500">
              <dt>Tax</dt>
              <dd>{formatMoney(order.tax, order.currency)}</dd>
            </div>
          )}
          <div className="flex justify-between text-base font-bold text-slate-900">
            <dt>Total</dt>
            <dd>{formatMoney(order.total, order.currency)}</dd>
          </div>
        </dl>
      </div>

      <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
        <ButtonLink href={`/dashboard/orders/${order.id}`}>
          <PackageCheck className="h-4 w-4" /> Track this order
        </ButtonLink>
        <ButtonLink href="/services" variant="outline">
          Continue shopping <ArrowRight className="h-4 w-4" />
        </ButtonLink>
      </div>

      <p className="mt-8 text-center text-xs text-slate-400">
        A confirmation email has been sent to {order.billingEmail}. Questions?{" "}
        <Link href="/contact" className="font-medium text-brand-600 hover:underline">
          Contact support
        </Link>
        .
      </p>
    </div>
  );
}
