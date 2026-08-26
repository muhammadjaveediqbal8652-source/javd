"use client";

import { useActionState, useEffect, useRef, useTransition } from "react";
import {
  changeOrderStatusAction,
  addAdminNoteAction,
  updateDeliveryInfoAction,
  type AdminOrderActionState,
} from "@/actions/admin/orders";
import { ORDER_STATUS_LABELS } from "@/components/ui/badge";
import { Textarea, Select, Label } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { useToast } from "@/components/ui/toast";
import type { OrderStatus } from "@prisma/client";

export function OrderStatusControl({ orderId, status }: { orderId: string; status: OrderStatus }) {
  const [isPending, startTransition] = useTransition();
  const { toast } = useToast();

  return (
    <div className="flex items-center gap-2">
      <Select
        value={status}
        disabled={isPending}
        aria-label="Change order status"
        onChange={(e) => {
          const next = e.target.value;
          startTransition(async () => {
            const result = await changeOrderStatusAction(orderId, next);
            if (result.error) toast("error", result.error);
            else toast("success", `Order status changed to ${ORDER_STATUS_LABELS[next as OrderStatus]}. Customer notified.`);
          });
        }}
      >
        {(Object.keys(ORDER_STATUS_LABELS) as OrderStatus[]).map((s) => (
          <option key={s} value={s}>
            {ORDER_STATUS_LABELS[s]}
          </option>
        ))}
      </Select>
      {isPending && <Spinner className="h-4 w-4 shrink-0 text-brand-600" />}
    </div>
  );
}

export function AdminNoteForm({ orderId }: { orderId: string }) {
  const boundAction = addAdminNoteAction.bind(null, orderId);
  const [state, formAction, isPending] = useActionState<AdminOrderActionState, FormData>(
    boundAction,
    {}
  );
  const formRef = useRef<HTMLFormElement>(null);
  const { toast } = useToast();

  useEffect(() => {
    if (state.success) {
      toast("success", "Internal note added.");
      formRef.current?.reset();
    }
    if (state.error) toast("error", state.error);
  }, [state, toast]);

  return (
    <form ref={formRef} action={formAction} className="space-y-3">
      <Textarea name="content" rows={3} required placeholder="Add an internal note (not visible to the customer)…" />
      <Button type="submit" size="sm" variant="secondary" disabled={isPending}>
        {isPending && <Spinner className="h-4 w-4" />} Add note
      </Button>
    </form>
  );
}

export function DeliveryInfoForm({ orderId, deliveryInfo }: { orderId: string; deliveryInfo: string }) {
  const boundAction = updateDeliveryInfoAction.bind(null, orderId);
  const [state, formAction, isPending] = useActionState<AdminOrderActionState, FormData>(
    boundAction,
    {}
  );
  const { toast } = useToast();

  useEffect(() => {
    if (state.success) toast("success", "Delivery information saved.");
    if (state.error) toast("error", state.error);
  }, [state, toast]);

  return (
    <form action={formAction} className="space-y-3">
      <div>
        <Label htmlFor="deliveryInfo">Delivery report (visible to the customer)</Label>
        <Textarea
          id="deliveryInfo"
          name="deliveryInfo"
          rows={5}
          defaultValue={deliveryInfo}
          placeholder={"Published links, live URLs, reports…\nExample:\nhttps://example.com/guest-post-1"}
        />
      </div>
      <Button type="submit" size="sm" disabled={isPending}>
        {isPending && <Spinner className="h-4 w-4" />} Save delivery info
      </Button>
    </form>
  );
}
