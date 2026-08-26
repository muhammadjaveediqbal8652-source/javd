import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Download, FileText, StickyNote, User } from "lucide-react";
import { db } from "@/lib/db";
import { formatMoney } from "@/lib/money";
import { formatDateTime } from "@/lib/utils";
import { parseCampaignFields } from "@/lib/campaign-fields";
import { OrderStatusBadge, PaymentStatusBadge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  OrderStatusControl,
  AdminNoteForm,
  DeliveryInfoForm,
} from "@/components/admin/order-controls";

export const metadata: Metadata = { title: "Order Details — Admin", robots: { index: false } };

export default async function AdminOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const order = await db.order.findUnique({
    where: { id },
    include: {
      user: true,
      items: {
        include: {
          product: { select: { campaignFields: true } },
          campaignDetails: { include: { files: true } },
        },
      },
      payments: { orderBy: { createdAt: "desc" } },
      adminNotes: {
        include: { author: { select: { name: true } } },
        orderBy: { createdAt: "desc" },
      },
    },
  });
  if (!order) notFound();

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/admin/orders"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-brand-700"
        >
          <ArrowLeft className="h-4 w-4" /> Back to orders
        </Link>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <h1 className="font-mono text-2xl font-bold tracking-tight text-slate-900">
            {order.orderNumber}
          </h1>
          <div className="flex items-center gap-2">
            <PaymentStatusBadge status={order.paymentStatus} />
            <OrderStatusBadge status={order.status} />
          </div>
        </div>
        <p className="mt-1 text-sm text-slate-500">
          Placed {formatDateTime(order.createdAt)} · Last updated {formatDateTime(order.updatedAt)}
        </p>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1fr_380px]">
        <div className="space-y-6">
          {/* Items + campaign details */}
          {order.items.map((item) => {
            const fields = parseCampaignFields(item.product?.campaignFields ?? []);
            const answers = (item.campaignDetails?.data ?? {}) as Record<string, string>;
            const files = item.campaignDetails?.files ?? [];
            return (
              <Card key={item.id}>
                <CardHeader className="flex flex-wrap items-center justify-between gap-2">
                  <CardTitle>
                    {item.productName}{" "}
                    <span className="font-normal text-slate-400">× {item.quantity}</span>
                  </CardTitle>
                  <span className="text-sm font-bold text-slate-900">
                    {formatMoney(item.lineTotal, order.currency)}
                  </span>
                </CardHeader>
                <CardContent>
                  <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                    SEO campaign details
                  </h3>
                  {Object.keys(answers).length > 0 || files.length > 0 ? (
                    <dl className="mt-3 space-y-3">
                      {fields
                        .filter((f) => f.type !== "file" && answers[f.key])
                        .map((field) => (
                          <div key={field.key}>
                            <dt className="text-xs font-medium text-slate-500">{field.label}</dt>
                            <dd className="mt-0.5 whitespace-pre-line break-words rounded-lg bg-slate-50 px-3 py-2 text-sm text-slate-800">
                              {answers[field.key]}
                            </dd>
                          </div>
                        ))}
                      {files.length > 0 && (
                        <div>
                          <dt className="text-xs font-medium text-slate-500">Customer files</dt>
                          <dd className="mt-1.5 flex flex-wrap gap-2">
                            {files.map((file) => (
                              <a
                                key={file.id}
                                href={`/api/files/${file.id}`}
                                className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-200"
                              >
                                <FileText className="h-3.5 w-3.5" /> {file.originalName}
                                <Download className="h-3 w-3 text-slate-400" />
                              </a>
                            ))}
                          </dd>
                        </div>
                      )}
                    </dl>
                  ) : (
                    <p className="mt-2 text-sm text-slate-500">No campaign details submitted.</p>
                  )}
                </CardContent>
              </Card>
            );
          })}

          {/* Delivery info */}
          <Card>
            <CardHeader>
              <CardTitle>Delivery information</CardTitle>
            </CardHeader>
            <CardContent>
              <DeliveryInfoForm orderId={order.id} deliveryInfo={order.deliveryInfo ?? ""} />
            </CardContent>
          </Card>

          {/* Internal notes */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <StickyNote className="h-4 w-4 text-slate-400" /> Internal notes
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-5">
              <AdminNoteForm orderId={order.id} />
              {order.adminNotes.length > 0 && (
                <ul className="space-y-3 border-t border-slate-100 pt-4">
                  {order.adminNotes.map((note) => (
                    <li key={note.id} className="rounded-xl bg-amber-50/60 px-4 py-3 ring-1 ring-amber-100">
                      <p className="whitespace-pre-line text-sm text-slate-700">{note.content}</p>
                      <p className="mt-1.5 text-xs text-slate-400">
                        {note.author.name} · {formatDateTime(note.createdAt)}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Order status</CardTitle>
            </CardHeader>
            <CardContent>
              <OrderStatusControl orderId={order.id} status={order.status} />
              <p className="mt-3 text-xs text-slate-500">
                Changing the status notifies the customer by email and in-app notification. Use
                “Refunded” after processing the refund in Paddle.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="h-4 w-4 text-slate-400" /> Customer
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Link
                href={`/admin/customers/${order.user.id}`}
                className="text-sm font-semibold text-brand-700 hover:underline"
              >
                {order.user.name}
              </Link>
              <p className="text-sm text-slate-500">{order.user.email}</p>
              <address className="mt-3 space-y-0.5 border-t border-slate-100 pt-3 text-sm not-italic text-slate-600">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                  Billing snapshot
                </p>
                <p>{order.billingName}</p>
                <p>{order.billingEmail}</p>
                {order.billingCompany && <p>{order.billingCompany}</p>}
                {order.billingAddress && <p>{order.billingAddress}</p>}
                {(order.billingCity || order.billingPostcode) && (
                  <p>
                    {order.billingCity} {order.billingPostcode}
                  </p>
                )}
                {order.billingCountry && <p>{order.billingCountry}</p>}
                {order.billingTaxId && <p>Tax ID: {order.billingTaxId}</p>}
              </address>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Totals</CardTitle>
            </CardHeader>
            <CardContent>
              <dl className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <dt className="text-slate-500">Subtotal</dt>
                  <dd className="font-semibold">{formatMoney(order.subtotal, order.currency)}</dd>
                </div>
                {order.discount > 0 && (
                  <div className="flex justify-between text-emerald-600">
                    <dt>Discount {order.couponCode && `(${order.couponCode})`}</dt>
                    <dd className="font-semibold">−{formatMoney(order.discount, order.currency)}</dd>
                  </div>
                )}
                {order.tax > 0 && (
                  <div className="flex justify-between">
                    <dt className="text-slate-500">Tax</dt>
                    <dd className="font-semibold">{formatMoney(order.tax, order.currency)}</dd>
                  </div>
                )}
                <div className="flex justify-between border-t border-slate-100 pt-2 text-base font-bold text-slate-900">
                  <dt>Total</dt>
                  <dd>{formatMoney(order.total, order.currency)}</dd>
                </div>
              </dl>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Payments (Paddle)</CardTitle>
            </CardHeader>
            <CardContent>
              {order.payments.length === 0 ? (
                <p className="text-sm text-slate-500">No payment attempts recorded.</p>
              ) : (
                <ul className="space-y-4">
                  {order.payments.map((payment) => (
                    <li key={payment.id} className="text-sm">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-slate-900">
                          {formatMoney(payment.amount, payment.currency)}
                        </span>
                        <PaymentStatusBadge status={payment.status} />
                      </div>
                      <dl className="mt-1.5 space-y-0.5 text-xs text-slate-500">
                        <div>
                          <dt className="inline font-medium">Transaction ID: </dt>
                          <dd className="inline break-all font-mono">
                            {payment.paddleTransactionId ?? "—"}
                          </dd>
                        </div>
                        {payment.paddleCustomerId && (
                          <div>
                            <dt className="inline font-medium">Paddle customer: </dt>
                            <dd className="inline font-mono">{payment.paddleCustomerId}</dd>
                          </div>
                        )}
                        {payment.failureReason && (
                          <div className="text-red-500">
                            <dt className="inline font-medium">Failure: </dt>
                            <dd className="inline">{payment.failureReason}</dd>
                          </div>
                        )}
                        <div>
                          <dt className="inline font-medium">Created: </dt>
                          <dd className="inline">{formatDateTime(payment.createdAt)}</dd>
                        </div>
                      </dl>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
