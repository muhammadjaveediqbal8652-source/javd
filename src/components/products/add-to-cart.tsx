"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Minus, Plus, ShoppingCart, Zap } from "lucide-react";
import { addToCartAction } from "@/actions/cart";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { useToast } from "@/components/ui/toast";

export function AddToCart({ productId, productName }: { productId: string; productName: string }) {
  const [quantity, setQuantity] = useState(1);
  const [isPending, startTransition] = useTransition();
  const [pendingAction, setPendingAction] = useState<"cart" | "buy" | null>(null);
  const router = useRouter();
  const { toast } = useToast();

  function handleAdd(buyNow: boolean) {
    setPendingAction(buyNow ? "buy" : "cart");
    startTransition(async () => {
      const result = await addToCartAction(productId, quantity, buyNow);
      if (result?.error) {
        toast("error", result.error);
      } else if (!buyNow) {
        toast("success", `${productName} added to your cart.`);
        router.refresh();
      }
      setPendingAction(null);
    });
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-4">
        <span className="text-sm font-medium text-slate-700">Quantity</span>
        <div className="flex items-center rounded-xl border border-slate-300 bg-white shadow-sm">
          <button
            type="button"
            onClick={() => setQuantity((q) => Math.max(1, q - 1))}
            className="p-2.5 text-slate-500 hover:text-slate-900 disabled:opacity-40"
            disabled={quantity <= 1}
            aria-label="Decrease quantity"
          >
            <Minus className="h-4 w-4" />
          </button>
          <span className="w-10 text-center text-sm font-semibold text-slate-900" aria-live="polite">
            {quantity}
          </span>
          <button
            type="button"
            onClick={() => setQuantity((q) => Math.min(100, q + 1))}
            className="p-2.5 text-slate-500 hover:text-slate-900 disabled:opacity-40"
            disabled={quantity >= 100}
            aria-label="Increase quantity"
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <Button
          size="lg"
          variant="outline"
          className="flex-1"
          onClick={() => handleAdd(false)}
          disabled={isPending}
        >
          {isPending && pendingAction === "cart" ? (
            <Spinner className="h-4 w-4" />
          ) : (
            <ShoppingCart className="h-4 w-4" />
          )}
          Add to Cart
        </Button>
        <Button size="lg" className="flex-1" onClick={() => handleAdd(true)} disabled={isPending}>
          {isPending && pendingAction === "buy" ? (
            <Spinner className="h-4 w-4" />
          ) : (
            <Zap className="h-4 w-4" />
          )}
          Buy Now
        </Button>
      </div>
    </div>
  );
}
