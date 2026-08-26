"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth/guards";
import { updateOrderStatus } from "@/lib/services/order.service";
import type { OrderStatus } from "@prisma/client";

export type AdminOrderActionState = { error?: string; success?: boolean };

const ORDER_STATUSES: OrderStatus[] = [
  "PAYMENT_PENDING",
  "PAID",
  "PROCESSING",
  "IN_REVIEW",
  "COMPLETED",
  "CANCELLED",
  "REFUNDED",
];

export async function changeOrderStatusAction(
  orderId: string,
  status: string
): Promise<AdminOrderActionState> {
  await requireAdmin();
  if (!ORDER_STATUSES.includes(status as OrderStatus)) {
    return { error: "Invalid order status." };
  }
  await updateOrderStatus(orderId, status as OrderStatus);
  revalidatePath(`/admin/orders/${orderId}`);
  revalidatePath("/admin/orders");
  return { success: true };
}

export async function addAdminNoteAction(
  orderId: string,
  _prev: AdminOrderActionState,
  formData: FormData
): Promise<AdminOrderActionState> {
  const admin = await requireAdmin();
  const parsed = z.string().trim().min(1, "Note cannot be empty").max(5000).safeParse(formData.get("content"));
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Invalid note." };

  await db.adminNote.create({
    data: { orderId, authorId: admin.id, content: parsed.data },
  });
  revalidatePath(`/admin/orders/${orderId}`);
  return { success: true };
}

export async function updateDeliveryInfoAction(
  orderId: string,
  _prev: AdminOrderActionState,
  formData: FormData
): Promise<AdminOrderActionState> {
  await requireAdmin();
  const parsed = z.string().trim().max(10000).safeParse(formData.get("deliveryInfo"));
  if (!parsed.success) return { error: "Delivery info is too long." };

  await db.order.update({
    where: { id: orderId },
    data: { deliveryInfo: parsed.data || null },
  });
  revalidatePath(`/admin/orders/${orderId}`);
  return { success: true };
}
