"use client";

import { useTransition } from "react";
import { Check, Trash2, X } from "lucide-react";
import { moderateReviewAction, deleteReviewAction } from "@/actions/admin/misc";
import { Spinner } from "@/components/ui/spinner";
import { useToast } from "@/components/ui/toast";

export function ReviewActions({ reviewId, status }: { reviewId: string; status: string }) {
  const [isPending, startTransition] = useTransition();
  const { toast } = useToast();

  return (
    <div className="flex items-center gap-1.5">
      {isPending && <Spinner className="h-4 w-4 text-brand-600" />}
      {status !== "APPROVED" && (
        <button
          onClick={() =>
            startTransition(async () => {
              await moderateReviewAction(reviewId, "APPROVED");
              toast("success", "Review approved and published.");
            })
          }
          disabled={isPending}
          className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-100"
        >
          <Check className="h-3.5 w-3.5" /> Approve
        </button>
      )}
      {status !== "REJECTED" && (
        <button
          onClick={() =>
            startTransition(async () => {
              await moderateReviewAction(reviewId, "REJECTED");
              toast("info", "Review rejected.");
            })
          }
          disabled={isPending}
          className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-200"
        >
          <X className="h-3.5 w-3.5" /> Reject
        </button>
      )}
      <button
        onClick={() => {
          if (!confirm("Permanently delete this review?")) return;
          startTransition(async () => {
            await deleteReviewAction(reviewId);
            toast("success", "Review deleted.");
          });
        }}
        disabled={isPending}
        className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
        aria-label="Delete review"
      >
        <Trash2 className="h-4 w-4" />
      </button>
    </div>
  );
}
