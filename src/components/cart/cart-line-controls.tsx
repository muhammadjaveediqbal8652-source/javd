"use client";

import { useTransition } from "react";
import { Minus, Plus, Trash2 } from "lucide-react";
import { updateCartQuantityAction, removeFromCartAction } from "@/actions/cart";
import { Spinner } from "@/components/ui/spinner";
import { useToast } from "@/components/ui/toast";

export function CartLineControls({ productId, quantity }: { productId: string; quantity: number }) {
  const [isPending, startTransition] = useTransition();
  const { toast } = useToast();

  function setQuantity(next: number) {
    startTransition(async () => {
      const result = await updateCartQuantityAction(productId, next);
      if (result.error) toast("error", result.error);
    });
  }

  function remove() {
    startTransition(async () => {
      const result = await removeFromCartAction(productId);
      if (result.error) toast("error", result.error);
      else toast("info", "Item removed from cart.");
    });
  }

  return (
    <div className="flex items-center gap-3">
      <div className="flex items-center rounded-lg border border-slate-300 bg-white">
        <button
          onClick={() => setQuantity(quantity - 1)}
          disabled={isPending || quantity <= 1}
          className="p-2 text-slate-500 hover:text-slate-900 disabled:opacity-40"
          aria-label="Decrease quantity"
        >
          <Minus className="h-3.5 w-3.5" />
        </button>
        <span className="w-8 text-center text-sm font-semibold">
          {isPending ? <Spinner className="mx-auto h-3.5 w-3.5" /> : quantity}
        </span>
        <button
          onClick={() => setQuantity(quantity + 1)}
          disabled={isPending || quantity >= 100}
          className="p-2 text-slate-500 hover:text-slate-900 disabled:opacity-40"
          aria-label="Increase quantity"
        >
          <Plus className="h-3.5 w-3.5" />
        </button>
      </div>
      <button
        onClick={remove}
        disabled={isPending}
        className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600"
        aria-label="Remove item"
      >
        <Trash2 className="h-4 w-4" />
      </button>
    </div>
  );
}
