"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { readCart, writeCart } from "@/lib/cart";

export type CartActionState = { error?: string; success?: boolean };

const MAX_QTY = 100;

export async function addToCartAction(
  productId: string,
  quantity: number,
  buyNow = false
): Promise<CartActionState> {
  if (!Number.isInteger(quantity) || quantity < 1) return { error: "Invalid quantity." };
  const qty = Math.min(quantity, MAX_QTY);

  const product = await db.product.findFirst({
    where: { id: productId, status: "ACTIVE" },
    select: { id: true },
  });
  if (!product) return { error: "This product is no longer available." };

  const cart = await readCart();
  const existing = cart.find((line) => line.productId === productId);
  if (existing) {
    existing.quantity = Math.min(existing.quantity + qty, MAX_QTY);
  } else {
    cart.push({ productId, quantity: qty });
  }
  await writeCart(cart);
  revalidatePath("/cart");

  if (buyNow) redirect("/checkout");
  return { success: true };
}

export async function updateCartQuantityAction(
  productId: string,
  quantity: number
): Promise<CartActionState> {
  if (!Number.isInteger(quantity) || quantity < 0) return { error: "Invalid quantity." };

  const cart = await readCart();
  const next =
    quantity === 0
      ? cart.filter((line) => line.productId !== productId)
      : cart.map((line) =>
          line.productId === productId ? { ...line, quantity: Math.min(quantity, MAX_QTY) } : line
        );
  await writeCart(next);
  revalidatePath("/cart");
  return { success: true };
}

export async function removeFromCartAction(productId: string): Promise<CartActionState> {
  const cart = await readCart();
  await writeCart(cart.filter((line) => line.productId !== productId));
  revalidatePath("/cart");
  return { success: true };
}
