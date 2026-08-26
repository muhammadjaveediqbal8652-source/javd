import type { Metadata } from "next";
import Link from "next/link";
import { Star } from "lucide-react";
import { db } from "@/lib/db";
import type { ReviewStatus } from "@prisma/client";
import { formatDateTime, cn } from "@/lib/utils";
import { Stars } from "@/components/ui/stars";
import { ReviewStatusBadge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { ReviewActions } from "@/components/admin/review-actions";

export const metadata: Metadata = { title: "Reviews — Admin", robots: { index: false } };

const TABS: { label: string; value: string }[] = [
  { label: "Pending", value: "PENDING" },
  { label: "Approved", value: "APPROVED" },
  { label: "Rejected", value: "REJECTED" },
  { label: "All", value: "" },
];

export default async function AdminReviewsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const { status = "PENDING" } = await searchParams;
  const validStatus = ["PENDING", "APPROVED", "REJECTED"].includes(status) ? status : "";

  const reviews = await db.review.findMany({
    where: validStatus ? { status: validStatus as ReviewStatus } : {},
    include: {
      user: { select: { name: true, email: true } },
      product: { select: { name: true } },
      order: { select: { orderNumber: true, id: true } },
    },
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Reviews</h1>
        <p className="mt-1 text-sm text-slate-500">
          Only verified customers with completed orders can submit reviews. Approve to publish.
        </p>
      </div>

      <div className="flex gap-1 rounded-xl bg-slate-100 p-1">
        {TABS.map((tab) => (
          <Link
            key={tab.value}
            href={tab.value ? `/admin/reviews?status=${tab.value}` : "/admin/reviews?status=ALL"}
            className={cn(
              "flex-1 rounded-lg px-3 py-2 text-center text-sm font-semibold transition-colors",
              validStatus === tab.value || (!validStatus && tab.value === "")
                ? "bg-white text-slate-900 shadow-sm"
                : "text-slate-500 hover:text-slate-800"
            )}
          >
            {tab.label}
          </Link>
        ))}
      </div>

      {reviews.length === 0 ? (
        <EmptyState
          icon={Star}
          title="No reviews here"
          description="Reviews submitted by verified customers will appear in this list."
        />
      ) : (
        <div className="space-y-4">
          {reviews.map((review) => (
            <article key={review.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <Stars rating={review.rating} />
                  <ReviewStatusBadge status={review.status} />
                </div>
                <ReviewActions reviewId={review.id} status={review.status} />
              </div>
              <h3 className="mt-3 text-sm font-semibold text-slate-900">{review.title}</h3>
              <p className="mt-1 text-sm leading-6 text-slate-600">{review.content}</p>
              <p className="mt-3 text-xs text-slate-400">
                {review.user.name} ({review.user.email}) · {review.product.name} · Order{" "}
                <Link href={`/admin/orders/${review.order.id}`} className="font-mono text-brand-600 hover:underline">
                  {review.order.orderNumber}
                </Link>{" "}
                · {formatDateTime(review.createdAt)}
              </p>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
