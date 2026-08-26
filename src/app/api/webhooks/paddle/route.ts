import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import {
  verifyPaddleWebhookSignature,
  parsePaddleWebhookEvent,
} from "@/lib/services/payment/paddle.service";
import {
  claimWebhookEvent,
  handlePaymentCompleted,
  handlePaymentFailed,
  handlePaymentCancelled,
  handleRefund,
} from "@/lib/services/payment/payment.service";
import { rateLimit, RATE_LIMITS } from "@/lib/rate-limit";

/**
 * Paddle webhook endpoint — the ONLY source of truth for payment confirmation.
 *
 * Security:
 *  - HMAC-SHA256 signature verification (Paddle-Signature header) with
 *    timing-safe comparison and replay protection.
 *  - Idempotency via the WebhookEvent table (duplicate deliveries are ignored).
 *  - The frontend is never trusted for payment status.
 */
export async function POST(request: NextRequest) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (!rateLimit(`webhook:${ip}`, RATE_LIMITS.webhook).ok) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  }

  const rawBody = await request.text();
  const signature = request.headers.get("paddle-signature");

  if (!verifyPaddleWebhookSignature(rawBody, signature)) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
  }

  const event = parsePaddleWebhookEvent(rawBody);
  if (!event) {
    return NextResponse.json({ error: "Malformed event" }, { status: 400 });
  }

  // Idempotency: skip events we've already processed.
  const isNew = await claimWebhookEvent(event.event_id, event.event_type);
  if (!isNew) {
    return NextResponse.json({ received: true, duplicate: true });
  }

  try {
    switch (event.event_type) {
      case "transaction.completed":
      case "transaction.paid":
        await handlePaymentCompleted(event);
        break;
      case "transaction.payment_failed":
        await handlePaymentFailed(event);
        break;
      case "transaction.canceled":
        await handlePaymentCancelled(event);
        break;
      case "adjustment.created":
      case "transaction.refunded":
        await handleRefund(event);
        break;
      default:
        // Acknowledge unhandled event types so Paddle stops retrying.
        break;
    }
  } catch (error) {
    console.error(`[paddle webhook] Failed to process ${event.event_type}:`, error);
    // Release the idempotency claim so Paddle's retry can be processed.
    await db.webhookEvent.deleteMany({ where: { eventId: event.event_id } });
    return NextResponse.json({ error: "Processing failed" }, { status: 500 });
  }

  return NextResponse.json({ received: true });
}
