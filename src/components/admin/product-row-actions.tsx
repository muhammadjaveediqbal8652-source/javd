"use client";

import { useTransition } from "react";
import Link from "next/link";
import { Pencil, Power, Trash2 } from "lucide-react";
import { toggleProductStatusAction, deleteProductAction } from "@/actions/admin/products";
import { Spinner } from "@/components/ui/spinner";
import { useToast } from "@/components/ui/toast";

export function ProductRowActions({
  productId,
  isActive,
}: {
  productId: string;
  isActive: boolean;
}) {
  const [isPending, startTransition] = useTransition();
  const { toast } = useToast();

  return (
    <div className="flex items-center justify-end gap-1">
      {isPending && <Spinner className="h-4 w-4 text-brand-600" />}
      <Link
        href={`/admin/products/${productId}/edit`}
        className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
        aria-label="Edit product"
      >
        <Pencil className="h-4 w-4" />
      </Link>
      <button
        onClick={() =>
          startTransition(async () => {
            await toggleProductStatusAction(productId);
            toast("success", isActive ? "Product disabled." : "Product enabled.");
          })
        }
        disabled={isPending}
        className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
        aria-label={isActive ? "Disable product" : "Enable product"}
        title={isActive ? "Disable" : "Enable"}
      >
        <Power className="h-4 w-4" />
      </button>
      <button
        onClick={() => {
          if (!confirm("Delete this product? Products with order history will be archived instead.")) return;
          startTransition(async () => {
            const result = await deleteProductAction(productId);
            if (result.error) toast("info", result.error);
            else toast("success", "Product deleted.");
          });
        }}
        disabled={isPending}
        className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600"
        aria-label="Delete product"
      >
        <Trash2 className="h-4 w-4" />
      </button>
    </div>
  );
}
