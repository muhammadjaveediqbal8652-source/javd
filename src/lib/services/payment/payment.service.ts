import "server-only";
import { db } from "@/lib/db";
import { formatMoney } from "@/lib/money";
import { sendTemplatedEmail, createNotification } from "@/lib/services/email/email.service";
import type { PaddleWebhookEvent } from "@/lib/services/payment/paddle.service";

/**
 * Payment orchestration layer.
 *
 * Order lifecycle (payment confirmation ONLY via verified webhook):
 *   PAYMENT_PENDING → (webhook: transaction.completed) → PAID → PROCESSING
 *   PAYMENT_PENDING → (webhook: transaction.payment_failed) → stays pending, payment FAILED
 *   PAYMENT_PENDING → (webhook: transaction.canceled)  → CANCELLED
 */

function appUrl(): string {
  return process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
}

/**
 * Idempotency guard: records the webhook event ID. Returns false when the
 * event was already processed (duplicate delivery).
 */
export async function claimWebhookEvent(eventId: string, eventType: string): Promise<boolean> {
  try {
    await db.webhookEvent.create({ data: { provider: "paddle", eventId, eventType } });
    return true;
  } catch {
    return false; // unique constraint hit — already processed
  }
}

async function findOrderForEvent(event: PaddleWebhookEvent) {
  const orderId = event.data.custom_data?.order_id;
  const transactionId = event.data.id;

  // Prefer the order ID from custom_data; fall back to the stored transaction.
  if (orderId) {
    const order = await db.order.findUnique({ where: { id: orderId }, include: { user: true } });
    if (order) return order;
  }
  const payment = await db.payment.findUnique({
    where: { paddleTransactionId: transactionId },
    select: { orderId: true },
  });
  if (payment) {
    return db.order.findUnique({ where: { id: payment.orderId }, include: { user: true } });
  }
  return null;
}

export async function handlePaymentCompleted(event: PaddleWebhookEvent): Promise<void> {
  const order = await findOrderForEvent(event);
  if (!order) {
    console.error(`[paddle] transaction.completed for unknown order (txn ${event.data.id})`);
    return;
  }

  // Prevent double processing: if the order is already paid, do nothing.
  if (order.paymentStatus === "COMPLETED") return;

  const transactionId = event.data.id;
  const paddleCustomerId = event.data.customer_id ?? null;

  await db.$transaction(async (tx) => {
    await tx.payment.upsert({
      where: { paddleTransactionId: transactionId },
      update: {
        status: "COMPLETED",
        paddleCustomerId,
        rawPayload: JSON.parse(JSON.stringify(event)),
      },
      create: {
        orderId: order.id,
        provider: "paddle",
        paddleTransactionId: transactionId,
        paddleCustomerId,
        amount: order.total,
        currency: order.currency,
        status: "COMPLETED",
        rawPayload: JSON.parse(JSON.stringify(event)),
      },
    });

    await tx.order.update({
      where: { id: order.id },
      data: { paymentStatus: "COMPLETED", status: "PROCESSING", paidAt: new Date() },
    });

    // Increment product sales counters exactly once per order.
    const items = await tx.orderItem.findMany({ where: { orderId: order.id } });
    for (const item of items) {
      await tx.product.update({
        where: { id: item.productId },
        data: { salesCount: { increment: item.quantity } },
      });
    }

    // Persist the Paddle customer ID on the user for future checkouts.
    if (paddleCustomerId) {
      await tx.user.updateMany({
        where: { id: order.userId, paddleCustomerId: null },
        data: { paddleCustomerId },
      });
    }
  });

  const orderUrl = `${appUrl()}/dashboard/orders/${order.id}`;
  await Promise.all([
    sendTemplatedEmail("payment_successful", order.billingEmail, {
      name: order.billingName,
      order_number: order.orderNumber,
      total: formatMoney(order.total, order.currency),
      order_url: orderUrl,
    }),
    sendTemplatedEmail("order_processing", order.billingEmail, {
      name: order.billingName,
      order_number: order.orderNumber,
      order_url: orderUrl,
    }),
    createNotification(
      order.userId,
      "payment_successful",
      "Payment confirmed",
      `Payment for order ${order.orderNumber} was confirmed. We're on it!`,
      `/dashboard/orders/${order.id}`
    ),
  ]);
}

export async function handlePaymentFailed(event: PaddleWebhookEvent): Promise<void> {
  const order = await findOrderForEvent(event);
  if (!order) return;
  if (order.paymentStatus === "COMPLETED") return; // never downgrade a completed payment

  const failureReason =
    event.data.payments?.find((p) => p.error_code)?.error_code ?? "payment_failed";

  await db.payment.upsert({
    where: { paddleTransactionId: event.data.id },
    update: { status: "FAILED", failureReason, rawPayload: JSON.parse(JSON.stringify(event)) },
    create: {
      orderId: order.id,
      provider: "paddle",
      paddleTransactionId: event.data.id,
      amount: order.total,
      currency: order.currency,
      status: "FAILED",
      failureReason,
      rawPayload: JSON.parse(JSON.stringify(event)),
    },
  });

  await db.order.update({
    where: { id: order.id },
    data: { paymentStatus: "FAILED" },
  });

  await createNotification(
    order.userId,
    "payment_failed",
    "Payment failed",
    `Payment for order ${order.orderNumber} failed. You can retry from the order page.`,
    `/dashboard/orders/${order.id}`
  );
}

export async function handlePaymentCancelled(event: PaddleWebhookEvent): Promise<void> {
  const order = await findOrderForEvent(event);
  if (!order) return;
  if (order.paymentStatus === "COMPLETED") return;

  await db.payment.upsert({
    where: { paddleTransactionId: event.data.id },
    update: { status: "CANCELLED", rawPayload: JSON.parse(JSON.stringify(event)) },
    create: {
      orderId: order.id,
      provider: "paddle",
      paddleTransactionId: event.data.id,
      amount: order.total,
      currency: order.currency,
      status: "CANCELLED",
      rawPayload: JSON.parse(JSON.stringify(event)),
    },
  });

  await db.order.update({
    where: { id: order.id },
    data: { paymentStatus: "CANCELLED", status: "CANCELLED" },
  });

  await sendTemplatedEmail("order_cancelled", order.billingEmail, {
    name: order.billingName,
    order_number: order.orderNumber,
  });
}

export async function handleRefund(event: PaddleWebhookEvent): Promise<void> {
  const order = await findOrderForEvent(event);
  if (!order) return;

  await db.$transaction([
    db.payment.updateMany({
      where: { orderId: order.id, status: "COMPLETED" },
      data: { status: "REFUNDED" },
    }),
    db.order.update({
      where: { id: order.id },
      data: { paymentStatus: "REFUNDED", status: "REFUNDED" },
    }),
  ]);

  await sendTemplatedEmail("refund_processed", order.billingEmail, {
    name: order.billingName,
    order_number: order.orderNumber,
    total: formatMoney(order.total, order.currency),
  });
}
