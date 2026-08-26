/**
 * End-to-end test of the Paddle webhook architecture.
 * 1. Creates a pending order + payment directly in the DB.
 * 2. Sends a correctly signed transaction.completed webhook.
 * 3. Verifies the order transitioned to PAID/PROCESSING.
 * 4. Verifies duplicate events are ignored and bad signatures rejected.
 */
import { createHmac } from "crypto";
import { PrismaClient } from "@prisma/client";

const db = new PrismaClient();
const SECRET = "whsec_test_secret_for_dev_12345";
const BASE = "http://localhost:3000";

function sign(body) {
  const ts = Math.floor(Date.now() / 1000);
  const h1 = createHmac("sha256", SECRET).update(`${ts}:${body}`).digest("hex");
  return `ts=${ts};h1=${h1}`;
}

async function main() {
  const customer = await db.user.findUniqueOrThrow({ where: { email: "customer@example.com" } });
  const product = await db.product.findUniqueOrThrow({ where: { slug: "premium-guest-post" } });
  const salesBefore = product.salesCount;

  // 1. Create a pending order (as checkout would)
  const order = await db.order.create({
    data: {
      orderNumber: `SM-WHTEST-${Date.now()}`,
      userId: customer.id,
      subtotal: 9900,
      total: 9900,
      currency: "USD",
      paymentStatus: "PENDING",
      status: "PAYMENT_PENDING",
      billingName: customer.name,
      billingEmail: customer.email,
      items: {
        create: {
          productId: product.id,
          productName: product.name,
          productSlug: product.slug,
          unitPrice: 9900,
          quantity: 1,
          lineTotal: 9900,
        },
      },
    },
  });
  const txnId = `txn_test_${Date.now()}`;
  await db.payment.create({
    data: {
      orderId: order.id,
      paddleTransactionId: txnId,
      amount: 9900,
      currency: "USD",
      status: "PENDING",
    },
  });
  console.log(`Created test order ${order.orderNumber} (${order.id})`);

  const eventId = `evt_test_${Date.now()}`;
  const body = JSON.stringify({
    event_id: eventId,
    event_type: "transaction.completed",
    occurred_at: new Date().toISOString(),
    data: {
      id: txnId,
      status: "completed",
      customer_id: "ctm_test_001",
      custom_data: { order_id: order.id, order_number: order.orderNumber },
      details: { totals: { total: "9900", currency_code: "USD" } },
    },
  });

  // 2. Bad signature must be rejected
  const bad = await fetch(`${BASE}/api/webhooks/paddle`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "Paddle-Signature": "ts=123;h1=deadbeef" },
    body,
  });
  console.log(`Bad signature → ${bad.status} ${bad.status === 401 ? "✓ rejected" : "✗ EXPECTED 401"}`);

  // 3. No signature must be rejected
  const none = await fetch(`${BASE}/api/webhooks/paddle`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body,
  });
  console.log(`No signature  → ${none.status} ${none.status === 401 ? "✓ rejected" : "✗ EXPECTED 401"}`);

  // 4. Valid signature must process
  const ok = await fetch(`${BASE}/api/webhooks/paddle`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "Paddle-Signature": sign(body) },
    body,
  });
  const okJson = await ok.json();
  console.log(`Valid event   → ${ok.status} ${JSON.stringify(okJson)}`);

  // 5. Duplicate delivery must be idempotent
  const dup = await fetch(`${BASE}/api/webhooks/paddle`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "Paddle-Signature": sign(body) },
    body,
  });
  const dupJson = await dup.json();
  console.log(
    `Duplicate     → ${dup.status} ${JSON.stringify(dupJson)} ${dupJson.duplicate ? "✓ ignored" : "✗ EXPECTED duplicate"}`
  );

  // 6. Verify DB state
  const updated = await db.order.findUniqueOrThrow({
    where: { id: order.id },
    include: { payments: true },
  });
  const productAfter = await db.product.findUniqueOrThrow({ where: { id: product.id } });
  console.log(`Order status: ${updated.status} (expected PROCESSING) ${updated.status === "PROCESSING" ? "✓" : "✗"}`);
  console.log(`Payment status: ${updated.paymentStatus} (expected COMPLETED) ${updated.paymentStatus === "COMPLETED" ? "✓" : "✗"}`);
  console.log(`paidAt set: ${updated.paidAt ? "✓" : "✗"}`);
  const payment = updated.payments.find((p) => p.paddleTransactionId === txnId);
  console.log(`Payment record: ${payment?.status} · paddleCustomerId=${payment?.paddleCustomerId} ${payment?.status === "COMPLETED" ? "✓" : "✗"}`);
  console.log(`salesCount: ${salesBefore} → ${productAfter.salesCount} ${productAfter.salesCount === salesBefore + 1 ? "✓" : "✗"}`);

  // 7. Failed-payment event on another order must not downgrade a completed payment
  const failBody = JSON.stringify({
    event_id: `evt_fail_${Date.now()}`,
    event_type: "transaction.payment_failed",
    occurred_at: new Date().toISOString(),
    data: { id: txnId, status: "failed", custom_data: { order_id: order.id }, payments: [{ error_code: "declined" }] },
  });
  await fetch(`${BASE}/api/webhooks/paddle`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "Paddle-Signature": sign(failBody) },
    body: failBody,
  });
  const after = await db.order.findUniqueOrThrow({ where: { id: order.id } });
  console.log(
    `Post-fail event payment status: ${after.paymentStatus} (must stay COMPLETED) ${after.paymentStatus === "COMPLETED" ? "✓" : "✗"}`
  );

  // Cleanup test order
  await db.payment.deleteMany({ where: { orderId: order.id } });
  await db.notification.deleteMany({ where: { userId: customer.id } });
  await db.order.delete({ where: { id: order.id } });
  await db.product.update({ where: { id: product.id }, data: { salesCount: salesBefore } });
  await db.user.update({ where: { id: customer.id }, data: { paddleCustomerId: null } });
  console.log("Cleaned up test order.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
