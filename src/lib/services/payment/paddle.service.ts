import "server-only";
import { createHmac, timingSafeEqual } from "crypto";
import {
  getPaddleApiBaseUrl,
  getPaddleApiKey,
  getPaddleWebhookSecret,
} from "@/lib/services/payment/paddle.config";

/**
 * Low-level Paddle Billing API client.
 * Docs: https://developer.paddle.com/api-reference/overview
 */

export type PaddleTransactionItem = {
  name: string;
  description: string;
  quantity: number;
  unitAmountCents: number;
  currency: string;
};

export type CreatePaddleTransactionInput = {
  orderId: string;
  orderNumber: string;
  customerEmail: string;
  customerName: string;
  paddleCustomerId?: string | null;
  items: PaddleTransactionItem[];
  /** Order-level discount in cents, applied proportionally. */
  discountCents?: number;
  currency: string;
};

export type PaddleTransactionResult = {
  transactionId: string;
  paddleCustomerId: string | null;
  status: string;
};

async function paddleFetch(path: string, init: RequestInit): Promise<Response> {
  const apiKey = getPaddleApiKey();
  if (!apiKey) throw new Error("Paddle API key is not configured");
  return fetch(`${getPaddleApiBaseUrl()}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
      ...init.headers,
    },
  });
}

/** Find or create a Paddle customer for the given email. */
export async function ensurePaddleCustomer(
  email: string,
  name: string,
  existingId?: string | null
): Promise<string | null> {
  if (existingId) return existingId;
  try {
    const createRes = await paddleFetch("/customers", {
      method: "POST",
      body: JSON.stringify({ email, name }),
    });
    if (createRes.ok) {
      const json = await createRes.json();
      return json?.data?.id ?? null;
    }
    // 409 = customer already exists; look it up by email.
    const searchRes = await paddleFetch(`/customers?email=${encodeURIComponent(email)}`, {
      method: "GET",
    });
    if (searchRes.ok) {
      const json = await searchRes.json();
      return json?.data?.[0]?.id ?? null;
    }
    return null;
  } catch (error) {
    console.error("[paddle] Failed to ensure customer:", error);
    return null;
  }
}

/**
 * Create a Paddle transaction for an order. The returned transaction ID is
 * passed to Paddle.js on the client to open the hosted checkout overlay.
 * Uses non-catalog (custom) prices so admin products don't need to be
 * mirrored in the Paddle dashboard.
 */
export async function createPaddleTransaction(
  input: CreatePaddleTransactionInput
): Promise<PaddleTransactionResult> {
  // Apply order-level discount proportionally across line items, since
  // Paddle expects per-item pricing.
  const subtotal = input.items.reduce((sum, i) => sum + i.unitAmountCents * i.quantity, 0);
  const discount = Math.min(input.discountCents ?? 0, subtotal);

  const items = input.items.map((item) => {
    const lineTotal = item.unitAmountCents * item.quantity;
    const lineDiscount = subtotal > 0 ? Math.round((lineTotal / subtotal) * discount) : 0;
    const discountedUnit = Math.max(
      0,
      Math.round((lineTotal - lineDiscount) / item.quantity)
    );
    return {
      quantity: item.quantity,
      price: {
        description: item.description.slice(0, 200) || item.name.slice(0, 200),
        name: item.name.slice(0, 150),
        unit_price: {
          amount: String(discountedUnit),
          currency_code: item.currency,
        },
        tax_mode: "account_setting",
        product: {
          name: item.name.slice(0, 150),
          tax_category: "standard",
        },
      },
    };
  });

  const body: Record<string, unknown> = {
    items,
    currency_code: input.currency,
    custom_data: {
      order_id: input.orderId,
      order_number: input.orderNumber,
    },
    collection_mode: "automatic",
  };
  if (input.paddleCustomerId) body.customer_id = input.paddleCustomerId;

  const res = await paddleFetch("/transactions", { method: "POST", body: JSON.stringify(body) });
  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Paddle transaction creation failed (${res.status}): ${errText.slice(0, 500)}`);
  }
  const json = await res.json();
  return {
    transactionId: json.data.id,
    paddleCustomerId: json.data.customer_id ?? null,
    status: json.data.status,
  };
}

// ------------------------------------------------------------
// Webhook signature verification
// ------------------------------------------------------------

/**
 * Verify a Paddle webhook signature.
 * Header format: "ts=1671552777;h1=abc123..."
 * Signed payload: "{ts}:{rawBody}" — HMAC-SHA256 with the webhook secret.
 * https://developer.paddle.com/webhooks/signature-verification
 */
export function verifyPaddleWebhookSignature(rawBody: string, signatureHeader: string | null): boolean {
  const secret = getPaddleWebhookSecret();
  if (!secret || !signatureHeader) return false;

  const parts = new Map<string, string>();
  for (const segment of signatureHeader.split(";")) {
    const [key, value] = segment.split("=", 2);
    if (key && value) parts.set(key.trim(), value.trim());
  }

  const ts = parts.get("ts");
  const h1 = parts.get("h1");
  if (!ts || !h1) return false;

  // Reject stale events (older than 15 minutes) to prevent replay attacks.
  const tsNum = Number(ts);
  if (!Number.isFinite(tsNum) || Math.abs(Date.now() / 1000 - tsNum) > 900) return false;

  const expected = createHmac("sha256", secret).update(`${ts}:${rawBody}`).digest("hex");

  const expectedBuf = Buffer.from(expected, "utf8");
  const actualBuf = Buffer.from(h1, "utf8");
  if (expectedBuf.length !== actualBuf.length) return false;
  return timingSafeEqual(expectedBuf, actualBuf);
}

export type PaddleWebhookEvent = {
  event_id: string;
  event_type: string;
  occurred_at: string;
  data: {
    id: string;
    status?: string;
    customer_id?: string | null;
    custom_data?: { order_id?: string; order_number?: string } | null;
    details?: {
      totals?: { total?: string; currency_code?: string };
    };
    payments?: Array<{ error_code?: string | null; status?: string }>;
  };
};

export function parsePaddleWebhookEvent(rawBody: string): PaddleWebhookEvent | null {
  try {
    const parsed = JSON.parse(rawBody);
    if (typeof parsed?.event_id !== "string" || typeof parsed?.event_type !== "string") return null;
    return parsed as PaddleWebhookEvent;
  } catch {
    return null;
  }
}
