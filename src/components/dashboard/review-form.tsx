"use client";

import { useActionState, useEffect, useState } from "react";
import { Star } from "lucide-react";
import { submitReviewAction, type ReviewFormState } from "@/actions/reviews";
import { Input, Textarea, Label, FieldError } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { useToast } from "@/components/ui/toast";
import { cn } from "@/lib/utils";

export function ReviewForm({
  orderId,
  productId,
  productName,
}: {
  orderId: string;
  productId: string;
  productName: string;
}) {
  const [state, formAction, isPending] = useActionState<ReviewFormState, FormData>(
    submitReviewAction,
    {}
  );
  const [rating, setRating] = useState(5);
  const { toast } = useToast();

  useEffect(() => {
    if (state.success) toast("success", "Review submitted! It will appear after moderation.");
    if (state.error) toast("error", state.error);
  }, [state, toast]);

  if (state.success) {
    return (
      <p className="rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
        Thanks for your review of {productName}! It will be published after moderation.
      </p>
    );
  }

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="orderId" value={orderId} />
      <input type="hidden" name="productId" value={productId} />
      <input type="hidden" name="rating" value={rating} />

      <div>
        <Label>Your rating</Label>
        <div className="flex gap-1">
          {[1, 2, 3, 4, 5].map((value) => (
            <button
              key={value}
              type="button"
              onClick={() => setRating(value)}
              aria-label={`${value} stars`}
              className="p-0.5"
            >
              <Star
                className={cn(
                  "h-6 w-6 transition-colors",
                  value <= rating ? "fill-amber-400 text-amber-400" : "fill-slate-200 text-slate-200"
                )}
              />
            </button>
          ))}
        </div>
      </div>
      <div>
        <Label htmlFor={`review-title-${productId}`}>Title</Label>
        <Input id={`review-title-${productId}`} name="title" required placeholder="Great results!" />
        <FieldError message={state.fieldErrors?.title} />
      </div>
      <div>
        <Label htmlFor={`review-content-${productId}`}>Your review</Label>
        <Textarea
          id={`review-content-${productId}`}
          name="content"
          required
          rows={3}
          placeholder="How was the quality, communication and delivery?"
        />
        <FieldError message={state.fieldErrors?.content} />
      </div>
      <Button type="submit" size="sm" disabled={isPending}>
        {isPending && <Spinner className="h-4 w-4" />} Submit review
      </Button>
    </form>
  );
}
