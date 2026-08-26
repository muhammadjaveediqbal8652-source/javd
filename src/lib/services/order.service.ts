import "server-only";
import { db } from "@/lib/db";
import { formatMoney } from "@/lib/money";
import { generateOrderNumber } from "@/lib/utils";
import { sendTemplatedEmail, createNotification } from "@/lib/services/email/email.service";
import type { OrderStatus } from "@prisma/client";
import type { CartItemDetailed } from "@/lib/cart";

export type CreateOrderInput = {
  userId: string;
  items: CartItemDetailed[];
  campaignData: Record<string, Record<string, string>>; // productId -> answers
  fileIds: Record<string, string[]>; // productId -> uploaded file ids
  billing: {
    billingName: string;
    billingEmail: string;
    billingCompany?: string;
    billingAddress?: string;
    billingCity?: string;
    billingCountry?: string;
    billingPostcode?: string;
    billingTaxId?: string;
  };
  subtotal: number;
  discount: number;
  tax: number;
  total: number;
  currency: string;
  couponId?: string;
  couponCode?: string;
};

export async function createOrder(input: CreateOrderInput) {
  const order = await db.$transaction(async (tx) => {
    const created = await tx.order.create({
      data: {
        orderNumber: generateOrderNumber(),
        userId: input.userId,
        subtotal: input.subtotal,
        discount: input.discount,
        tax: input.tax,
        total: input.total,
        currency: input.currency,
        couponId: input.couponId,
        couponCode: input.couponCode,
        paymentStatus: "PENDING",
        status: "PAYMENT_PENDING",
        ...input.billing,
      },
    });

    for (const item of input.items) {
      const orderItem = await tx.orderItem.create({
        data: {
          orderId: created.id,
          productId: item.productId,
          productName: item.name,
          productSlug: item.slug,
          unitPrice: item.unitPrice,
          quantity: item.quantity,
          lineTotal: item.lineTotal,
        },
      });

      const campaignDetails = await tx.campaignDetails.create({
        data: {
          orderItemId: orderItem.id,
          data: input.campaignData[item.productId] ?? {},
        },
      });

      const fileIds = input.fileIds[item.productId] ?? [];
      if (fileIds.length > 0) {
        await tx.uploadedFile.updateMany({
          where: { id: { in: fileIds }, userId: input.userId, campaignDetailsId: null },
          data: { campaignDetailsId: campaignDetails.id },
        });
      }
    }

    if (input.couponId) {
      await tx.coupon.update({
        where: { id: input.couponId },
        data: { usedCount: { increment: 1 } },
      });
    }

    return created;
  });

  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  await Promise.all([
    sendTemplatedEmail("order_placed", order.billingEmail, {
      name: order.billingName,
      order_number: order.orderNumber,
      total: formatMoney(order.total, order.currency),
      order_url: `${appUrl}/dashboard/orders/${order.id}`,
    }),
    createNotification(
      input.userId,
      "order_placed",
      "Order received",
      `Order ${order.orderNumber} has been created and is awaiting payment.`,
      `/dashboard/orders/${order.id}`
    ),
  ]);

  return order;
}

/** Admin: transition an order's status with side effects (emails, timestamps). */
export async function updateOrderStatus(orderId: string, status: OrderStatus): Promise<void> {
  const order = await db.order.findUniqueOrThrow({ where: { id: orderId } });

  const data: Record<string, unknown> = { status };
  if (status === "COMPLETED") data.completedAt = new Date();
  if (status === "REFUNDED") data.paymentStatus = "REFUNDED";
  if (status === "PAID" && !order.paidAt) {
    data.paidAt = new Date();
    data.paymentStatus = "COMPLETED";
  }

  await db.order.update({ where: { id: orderId }, data });

  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  const vars = {
    name: order.billingName,
    order_number: order.orderNumber,
    total: formatMoney(order.total, order.currency),
    order_url: `${appUrl}/dashboard/orders/${order.id}`,
    delivery_info: order.deliveryInfo ?? "",
  };

  const emailByStatus: Partial<Record<OrderStatus, string>> = {
    PROCESSING: "order_processing",
    COMPLETED: "order_completed",
    CANCELLED: "order_cancelled",
    REFUNDED: "refund_processed",
  };
  const templateKey = emailByStatus[status];
  if (templateKey) {
    await sendTemplatedEmail(templateKey, order.billingEmail, vars);
  }

  const statusLabels: Record<OrderStatus, string> = {
    PAYMENT_PENDING: "awaiting payment",
    PAID: "paid",
    PROCESSING: "processing",
    IN_REVIEW: "in review",
    COMPLETED: "completed",
    CANCELLED: "cancelled",
    REFUNDED: "refunded",
  };
  await createNotification(
    order.userId,
    `order_${status.toLowerCase()}`,
    "Order status updated",
    `Order ${order.orderNumber} is now ${statusLabels[status]}.`,
    `/dashboard/orders/${order.id}`
  );
}

export async function getCustomerStats(userId: string) {
  const [totalOrders, pendingOrders, completedOrders, spentAgg] = await Promise.all([
    db.order.count({ where: { userId } }),
    db.order.count({
      where: { userId, status: { in: ["PAYMENT_PENDING", "PAID", "PROCESSING", "IN_REVIEW"] } },
    }),
    db.order.count({ where: { userId, status: "COMPLETED" } }),
    db.order.aggregate({
      _sum: { total: true },
      where: { userId, paymentStatus: "COMPLETED" },
    }),
  ]);
  return {
    totalOrders,
    pendingOrders,
    completedOrders,
    totalSpent: spentAgg._sum.total ?? 0,
  };
}
