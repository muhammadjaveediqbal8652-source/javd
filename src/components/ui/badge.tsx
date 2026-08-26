import { cn } from "@/lib/utils";
import type { OrderStatus, PaymentStatus, ReviewStatus, ProductStatus } from "@prisma/client";

type Tone = "slate" | "green" | "amber" | "red" | "blue" | "violet" | "brand";

const toneClasses: Record<Tone, string> = {
  slate: "bg-slate-100 text-slate-700",
  green: "bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-600/20",
  amber: "bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-600/20",
  red: "bg-red-50 text-red-700 ring-1 ring-inset ring-red-600/20",
  blue: "bg-sky-50 text-sky-700 ring-1 ring-inset ring-sky-600/20",
  violet: "bg-violet-50 text-violet-700 ring-1 ring-inset ring-violet-600/20",
  brand: "bg-brand-50 text-brand-700 ring-1 ring-inset ring-brand-600/20",
};

export function Badge({
  tone = "slate",
  className,
  children,
}: {
  tone?: Tone;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap",
        toneClasses[tone],
        className
      )}
    >
      {children}
    </span>
  );
}

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  PAYMENT_PENDING: "Payment Pending",
  PAID: "Paid",
  PROCESSING: "Processing",
  IN_REVIEW: "In Review",
  COMPLETED: "Completed",
  CANCELLED: "Cancelled",
  REFUNDED: "Refunded",
};

const ORDER_STATUS_TONES: Record<OrderStatus, Tone> = {
  PAYMENT_PENDING: "amber",
  PAID: "blue",
  PROCESSING: "violet",
  IN_REVIEW: "blue",
  COMPLETED: "green",
  CANCELLED: "slate",
  REFUNDED: "red",
};

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  return <Badge tone={ORDER_STATUS_TONES[status]}>{ORDER_STATUS_LABELS[status]}</Badge>;
}

export const PAYMENT_STATUS_LABELS: Record<PaymentStatus, string> = {
  PENDING: "Pending",
  COMPLETED: "Completed",
  FAILED: "Failed",
  CANCELLED: "Cancelled",
  REFUNDED: "Refunded",
};

const PAYMENT_STATUS_TONES: Record<PaymentStatus, Tone> = {
  PENDING: "amber",
  COMPLETED: "green",
  FAILED: "red",
  CANCELLED: "slate",
  REFUNDED: "red",
};

export function PaymentStatusBadge({ status }: { status: PaymentStatus }) {
  return <Badge tone={PAYMENT_STATUS_TONES[status]}>{PAYMENT_STATUS_LABELS[status]}</Badge>;
}

export function ReviewStatusBadge({ status }: { status: ReviewStatus }) {
  const tones: Record<ReviewStatus, Tone> = { PENDING: "amber", APPROVED: "green", REJECTED: "red" };
  return <Badge tone={tones[status]}>{status.charAt(0) + status.slice(1).toLowerCase()}</Badge>;
}

export function ProductStatusBadge({ status }: { status: ProductStatus }) {
  const tones: Record<ProductStatus, Tone> = { ACTIVE: "green", DRAFT: "amber", ARCHIVED: "slate" };
  return <Badge tone={tones[status]}>{status.charAt(0) + status.slice(1).toLowerCase()}</Badge>;
}
