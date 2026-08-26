import "server-only";
import { cookies } from "next/headers";
import { db } from "@/lib/db";
import { effectivePrice } from "@/lib/money";

const CART_COOKIE = "sm_cart";
const MAX_ITEMS = 50;
const MAX_QTY = 100;

export type CartLine = { productId: string; quantity: number };

export async function readCart(): Promise<CartLine[]> {
  const cookieStore = await cookies();
  const raw = cookieStore.get(CART_COOKIE)?.value;
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (line): line is CartLine =>
          typeof line === "object" &&
          line !== null &&
          typeof line.productId === "string" &&
          Number.isInteger(line.quantity) &&
          line.quantity > 0
      )
      .slice(0, MAX_ITEMS)
      .map((line) => ({ productId: line.productId, quantity: Math.min(line.quantity, MAX_QTY) }));
  } catch {
    return [];
  }
}

export async function writeCart(lines: CartLine[]): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(CART_COOKIE, JSON.stringify(lines.slice(0, MAX_ITEMS)), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
}

export async function clearCart(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(CART_COOKIE);
}

export type CartItemDetailed = {
  productId: string;
  quantity: number;
  name: string;
  slug: string;
  categorySlug: string;
  featuredImage: string | null;
  unitPrice: number;
  originalPrice: number;
  lineTotal: number;
  currency: string;
  campaignFields: unknown;
};

export type CartSummary = {
  items: CartItemDetailed[];
  subtotal: number;
  itemCount: number;
};

/** Resolve cart cookie lines against live product data (drops missing/inactive products). */
export async function getCartSummary(): Promise<CartSummary> {
  const lines = await readCart();
  if (lines.length === 0) return { items: [], subtotal: 0, itemCount: 0 };

  const products = await db.product.findMany({
    where: { id: { in: lines.map((l) => l.productId) }, status: "ACTIVE" },
    include: { category: { select: { slug: true } } },
  });
  const byId = new Map(products.map((p) => [p.id, p]));

  const items: CartItemDetailed[] = [];
  for (const line of lines) {
    const product = byId.get(line.productId);
    if (!product) continue;
    const unitPrice = effectivePrice(product);
    items.push({
      productId: product.id,
      quantity: line.quantity,
      name: product.name,
      slug: product.slug,
      categorySlug: product.category.slug,
      featuredImage: product.featuredImage,
      unitPrice,
      originalPrice: product.price,
      lineTotal: unitPrice * line.quantity,
      currency: product.currency,
      campaignFields: product.campaignFields,
    });
  }

  return {
    items,
    subtotal: items.reduce((sum, item) => sum + item.lineTotal, 0),
    itemCount: items.reduce((sum, item) => sum + item.quantity, 0),
  };
}
