import type { Metadata } from "next";
import Link from "next/link";
import { CreditCard } from "lucide-react";
import { db } from "@/lib/db";
import { formatMoney } from "@/lib/money";
import { formatDateTime } from "@/lib/utils";
import { PaymentStatusBadge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { isPaddleConfigured, getPaddleEnvironment } from "@/lib/services/payment/paddle.config";

export const metadata: Metadata = { title: "Payments — Admin", robots: { index: false } };

export default async function AdminPaymentsPage() {
  const payments = await db.payment.findMany({
    include: { order: { select: { id: true, orderNumber: true, billingEmail: true } } },
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  const configured = isPaddleConfigured();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Payments</h1>
        <p className="mt-1 text-sm text-slate-500">
          Payment attempts processed through Paddle. Status changes are driven exclusively by
          verified webhooks.
        </p>
      </div>

      <div
        className={`rounded-2xl border p-4 text-sm ${
          configured
            ? "border-emerald-200 bg-emerald-50 text-emerald-800"
            : "border-amber-200 bg-amber-50 text-amber-800"
        }`}
      >
        {configured ? (
          <>
            Paddle is configured (<strong>{getPaddleEnvironment()}</strong> environment). Webhook
            endpoint: <code className="rounded bg-white/60 px-1.5 py-0.5">/api/webhooks/paddle</code>
          </>
        ) : (
          <>
            Paddle is <strong>not configured</strong>. Set <code>PADDLE_API_KEY</code>,{" "}
            <code>PADDLE_CLIENT_TOKEN</code>, <code>PADDLE_WEBHOOK_SECRET</code> and{" "}
            <code>PADDLE_ENVIRONMENT</code> in your environment variables to accept payments.
            Orders placed meanwhile stay in “Payment Pending”.
          </>
        )}
      </div>

      {payments.length === 0 ? (
        <EmptyState
          icon={CreditCard}
          title="No payments yet"
          description="Payment records will appear here when customers check out."
        />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-100 bg-slate-50/60 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-5 py-3.5 font-semibold">Order</th>
                  <th className="px-5 py-3.5 font-semibold">Customer</th>
                  <th className="px-5 py-3.5 font-semibold">Amount</th>
                  <th className="px-5 py-3.5 font-semibold">Transaction ID</th>
                  <th className="px-5 py-3.5 font-semibold">Status</th>
                  <th className="px-5 py-3.5 font-semibold">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {payments.map((payment) => (
                  <tr key={payment.id} className="transition-colors hover:bg-slate-50/60">
                    <td className="px-5 py-4">
                      <Link
                        href={`/admin/orders/${payment.order.id}`}
                        className="font-mono text-xs font-semibold text-brand-700 hover:underline"
                      >
                        {payment.order.orderNumber}
                      </Link>
                    </td>
                    <td className="px-5 py-4 text-slate-600">{payment.order.billingEmail}</td>
                    <td className="px-5 py-4 font-semibold text-slate-900">
                      {formatMoney(payment.amount, payment.currency)}
                    </td>
                    <td className="max-w-48 truncate px-5 py-4 font-mono text-xs text-slate-500">
                      {payment.paddleTransactionId ?? "—"}
                    </td>
                    <td className="px-5 py-4">
                      <PaymentStatusBadge status={payment.status} />
                    </td>
                    <td className="whitespace-nowrap px-5 py-4 text-slate-500">
                      {formatDateTime(payment.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
