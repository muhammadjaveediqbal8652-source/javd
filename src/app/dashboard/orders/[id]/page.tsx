import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Download, FileText, PackageCheck, Receipt } from "lucide-react";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth/guards";
import { formatMoney } from "@/lib/money";
import { formatDateTime } from "@/lib/utils";
import { parseCampaignFields } from "@/lib/campaign-fields";
import { OrderStatusBadge, PaymentStatusBadge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ReviewForm } from "@/components/dashboard/review-form";

export const metadata: Metadata = { title: "Order Details", robots: { index: false } };

export default async function CustomerOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requireUser();
  const { id } = await params;

  const order = await db.order.findFirst({
    where: { id, userId: user.id },
    include: {
      items: {
        include: {
          product: { select: { campaignFields: true, category: { select: { slug: true } }, slug: true } },
          campaignDetails: { include: { files: true } },
        },
      },
      payments: { orderBy: { createdAt: "desc" } },
      reviews: true,
    },
  });
  if (!order) notFound();

  const reviewedProductIds = new Set(order.reviews.map((r) => r.productId));

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/dashboard/orders"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-brand-700"
        >
          <ArrowLeft className="h-4 w-4" /> Back to orders
        </Link>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <h1 className="font-mono text-2xl font-bold tracking-tight text-slate-900">
            {order.orderNumber}
          </h1>
          <div className="flex gap-2">
            <PaymentStatusBadge status={order.paymentStatus} />
            <OrderStatusBadge status={order.status} />
          </div>
        </div>
        <p className="mt-1 text-sm text-slate-500">Placed {formatDateTime(order.createdAt)}</p>
      </div>

      {order.deliveryInfo && (
        <Card className="border-emerald-200 bg-emerald-50/40">
          <CardHeader className="border-emerald-100">
            <CardTitle className="flex items-center gap-2 text-emerald-800">
              <PackageCheck className="h-4 w-4" /> Delivery Report
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="whitespace-pre-line text-sm leading-6 text-emerald-900">{order.deliveryInfo}</p>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className="space-y-6">
          {order.items.map((item) => {
            const fields = parseCampaignFields(item.product?.campaignFields ?? []);
            const answers = (item.campaignDetails?.data ?? {}) as Record<string, string>;
            const files = item.campaignDetails?.files ?? [];

            return (
              <Card key={item.id}>
                <CardHeader className="flex flex-wrap items-center justify-between gap-2">
                  <CardTitle>
                    {item.productName} <span className="font-normal text-slate-400">× {item.quantity}</span>
                  </CardTitle>
                  <span className="text-sm font-bold text-slate-900">
                    {formatMoney(item.lineTotal, order.currency)}
                  </span>
                </CardHeader>
                <CardContent>
                  {Object.keys(answers).length > 0 || files.length > 0 ? (
                    <dl className="space-y-3">
                      {fields
                        .filter((f) => f.type !== "file" && answers[f.key])
                        .map((field) => (
                          <div key={field.key}>
                            <dt className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                              {field.label}
                            </dt>
                            <dd className="mt-0.5 whitespace-pre-line break-words text-sm text-slate-700">
                              {answers[field.key]}
                            </dd>
                          </div>
                        ))}
                      {files.length > 0 && (
                        <div>
                          <dt className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                            Uploaded files
                          </dt>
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
                    <p className="text-sm text-slate-500">No campaign details submitted for this item.</p>
                  )}

                  {order.status === "COMPLETED" && !reviewedProductIds.has(item.productId) && (
                    <div className="mt-6 border-t border-slate-100 pt-5">
                      <h3 className="mb-3 text-sm font-semibold text-slate-900">
                        Review this service
                      </h3>
                      <ReviewForm
                        orderId={order.id}
                        productId={item.productId}
                        productName={item.productName}
                      />
                    </div>
                  )}
                  {reviewedProductIds.has(item.productId) && (
                    <p className="mt-5 border-t border-slate-100 pt-4 text-sm text-slate-500">
                      ✓ You reviewed this service — thank you!
                    </p>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Receipt className="h-4 w-4 text-slate-400" /> Summary
              </CardTitle>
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
              <CardTitle>Billing details</CardTitle>
            </CardHeader>
            <CardContent>
              <address className="space-y-0.5 text-sm not-italic text-slate-600">
                <p className="font-semibold text-slate-900">{order.billingName}</p>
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

          {order.payments.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Payments</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-3">
                  {order.payments.map((payment) => (
                    <li key={payment.id} className="text-sm">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-slate-900">
                          {formatMoney(payment.amount, payment.currency)}
                        </span>
                        <PaymentStatusBadge status={payment.status} />
                      </div>
                      <p className="mt-0.5 text-xs text-slate-400">
                        {formatDateTime(payment.createdAt)}
                        {payment.paddleTransactionId && (
                          <> · Ref: {payment.paddleTransactionId.slice(0, 18)}…</>
                        )}
                      </p>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
