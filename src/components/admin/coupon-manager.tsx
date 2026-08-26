"use client";

import { useActionState, useEffect, useRef, useTransition } from "react";
import { Plus, Power, Trash2 } from "lucide-react";
import {
  createCouponAction,
  toggleCouponAction,
  deleteCouponAction,
} from "@/actions/admin/coupons";
import type { AdminFormState } from "@/actions/admin/products";
import { formatMoney } from "@/lib/money";
import { formatDate } from "@/lib/utils";
import { Input, Select, Label, FieldError, HelpText } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/components/ui/toast";

export type CouponRow = {
  id: string;
  code: string;
  type: "PERCENTAGE" | "FIXED";
  value: number;
  expiresAt: string | null;
  usageLimit: number | null;
  usedCount: number;
  minOrderAmount: number | null;
  productCount: number;
  active: boolean;
};

export function CouponManager({
  coupons,
  products,
}: {
  coupons: CouponRow[];
  products: { id: string; name: string }[];
}) {
  const [state, formAction, isCreating] = useActionState<AdminFormState, FormData>(
    createCouponAction,
    {}
  );
  const [isPending, startTransition] = useTransition();
  const formRef = useRef<HTMLFormElement>(null);
  const { toast } = useToast();

  useEffect(() => {
    if (state.success) {
      toast("success", "Coupon created.");
      formRef.current?.reset();
    }
    if (state.error) toast("error", state.error);
  }, [state, toast]);

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="mb-4 text-base font-semibold text-slate-900">Create a coupon</h2>
        <form ref={formRef} action={formAction} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <Label>Code *</Label>
              <Input name="code" required placeholder="WELCOME10" className="uppercase" />
              <FieldError message={state.fieldErrors?.code} />
            </div>
            <div>
              <Label>Type *</Label>
              <Select name="type" defaultValue="PERCENTAGE">
                <option value="PERCENTAGE">Percentage (%)</option>
                <option value="FIXED">Fixed amount ($)</option>
              </Select>
            </div>
            <div>
              <Label>Value *</Label>
              <Input name="value" type="number" step="0.01" min="0.01" required placeholder="10" />
              <FieldError message={state.fieldErrors?.value} />
              <HelpText>Percent (1–100) or dollar amount depending on type.</HelpText>
            </div>
            <div>
              <Label>Expires at</Label>
              <Input name="expiresAt" type="datetime-local" />
            </div>
            <div>
              <Label>Usage limit</Label>
              <Input name="usageLimit" type="number" min="1" placeholder="Unlimited" />
            </div>
            <div>
              <Label>Minimum order ($)</Label>
              <Input name="minOrderAmount" type="number" step="0.01" min="0" placeholder="None" />
            </div>
          </div>
          <div>
            <Label>Limit to specific products (optional)</Label>
            <select
              name="productIds"
              multiple
              size={4}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm shadow-sm focus:border-brand-500 focus:outline-none"
            >
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
            <HelpText>Hold Ctrl/Cmd to select multiple. Leave empty to apply to all products.</HelpText>
          </div>
          <label className="flex items-center gap-2.5 text-sm font-medium text-slate-700">
            <input
              type="checkbox"
              name="active"
              defaultChecked
              className="h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
            />
            Active
          </label>
          <Button type="submit" disabled={isCreating}>
            {isCreating ? <Spinner className="h-4 w-4" /> : <Plus className="h-4 w-4" />} Create coupon
          </Button>
        </form>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        {coupons.length === 0 ? (
          <p className="px-6 py-10 text-center text-sm text-slate-500">
            No coupons yet — create your first discount above.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-100 bg-slate-50/60 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-5 py-3.5 font-semibold">Code</th>
                  <th className="px-5 py-3.5 font-semibold">Discount</th>
                  <th className="px-5 py-3.5 font-semibold">Usage</th>
                  <th className="px-5 py-3.5 font-semibold">Min order</th>
                  <th className="px-5 py-3.5 font-semibold">Expires</th>
                  <th className="px-5 py-3.5 font-semibold">Status</th>
                  <th className="px-5 py-3.5" />
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {coupons.map((coupon) => (
                  <tr key={coupon.id} className="transition-colors hover:bg-slate-50/60">
                    <td className="px-5 py-4 font-mono text-sm font-bold text-slate-900">{coupon.code}</td>
                    <td className="px-5 py-4 text-slate-700">
                      {coupon.type === "PERCENTAGE" ? `${coupon.value}%` : formatMoney(coupon.value)}
                      {coupon.productCount > 0 && (
                        <span className="ml-1.5 text-xs text-slate-400">
                          ({coupon.productCount} products)
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-4 text-slate-600">
                      {coupon.usedCount}
                      {coupon.usageLimit !== null && ` / ${coupon.usageLimit}`}
                    </td>
                    <td className="px-5 py-4 text-slate-600">
                      {coupon.minOrderAmount !== null ? formatMoney(coupon.minOrderAmount) : "—"}
                    </td>
                    <td className="px-5 py-4 text-slate-600">
                      {coupon.expiresAt ? formatDate(coupon.expiresAt) : "Never"}
                    </td>
                    <td className="px-5 py-4">
                      <Badge tone={coupon.active ? "green" : "slate"}>
                        {coupon.active ? "Active" : "Inactive"}
                      </Badge>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() =>
                            startTransition(async () => {
                              await toggleCouponAction(coupon.id);
                              toast("success", coupon.active ? "Coupon deactivated." : "Coupon activated.");
                            })
                          }
                          disabled={isPending}
                          className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                          aria-label="Toggle coupon"
                        >
                          <Power className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => {
                            if (!confirm(`Delete coupon ${coupon.code}?`)) return;
                            startTransition(async () => {
                              const result = await deleteCouponAction(coupon.id);
                              if (result.error) toast("info", result.error);
                              else toast("success", "Coupon deleted.");
                            });
                          }}
                          disabled={isPending}
                          className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600"
                          aria-label="Delete coupon"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
