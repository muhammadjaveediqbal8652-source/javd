import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Link2, ShoppingCart } from "lucide-react";
import { getCartSummary } from "@/lib/cart";
import { formatMoney } from "@/lib/money";
import { CartLineControls } from "@/components/cart/cart-line-controls";
import { EmptyState } from "@/components/ui/empty-state";
import { ButtonLink } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Your Cart",
  robots: { index: false },
};

export default async function CartPage() {
  const cart = await getCartSummary();

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold tracking-tight text-slate-900">Your Cart</h1>

      {cart.items.length === 0 ? (
        <div className="mt-10">
          <EmptyState
            icon={ShoppingCart}
            title="Your cart is empty"
            description="Browse our SEO services and add something powerful to your campaign."
            action={
              <ButtonLink href="/services">
                Browse SEO Services <ArrowRight className="h-4 w-4" />
              </ButtonLink>
            }
          />
        </div>
      ) : (
        <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_360px]">
          <div className="space-y-4">
            {cart.items.map((item) => (
              <div
                key={item.productId}
                className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center"
              >
                <div className="relative flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br from-brand-50 to-slate-50 ring-1 ring-slate-200">
                  {item.featuredImage ? (
                    <Image src={item.featuredImage} alt={item.name} fill className="object-cover" sizes="64px" />
                  ) : (
                    <Link2 className="h-6 w-6 text-brand-300" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <Link
                    href={`/${item.categorySlug}/${item.slug}`}
                    className="text-sm font-semibold text-slate-900 hover:text-brand-700"
                  >
                    {item.name}
                  </Link>
                  <p className="mt-0.5 text-sm text-slate-500">
                    {formatMoney(item.unitPrice, item.currency)} each
                    {item.unitPrice < item.originalPrice && (
                      <span className="ml-2 text-xs text-slate-400 line-through">
                        {formatMoney(item.originalPrice, item.currency)}
                      </span>
                    )}
                  </p>
                </div>
                <div className="flex items-center justify-between gap-4 sm:justify-end">
                  <CartLineControls productId={item.productId} quantity={item.quantity} />
                  <span className="w-20 text-right text-sm font-bold text-slate-900">
                    {formatMoney(item.lineTotal, item.currency)}
                  </span>
                </div>
              </div>
            ))}
          </div>

          <aside className="h-fit rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:sticky lg:top-24">
            <h2 className="text-base font-semibold text-slate-900">Order Summary</h2>
            <dl className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between">
                <dt className="text-slate-500">
                  Subtotal ({cart.itemCount} {cart.itemCount === 1 ? "item" : "items"})
                </dt>
                <dd className="font-semibold text-slate-900">{formatMoney(cart.subtotal)}</dd>
              </div>
              <div className="flex justify-between border-t border-slate-100 pt-3 text-base">
                <dt className="font-semibold text-slate-900">Total</dt>
                <dd className="font-bold text-slate-900">{formatMoney(cart.subtotal)}</dd>
              </div>
            </dl>
            <p className="mt-2 text-xs text-slate-400">
              Coupons and taxes are applied at checkout.
            </p>
            <ButtonLink href="/checkout" size="lg" className="mt-6 w-full">
              Proceed to Checkout <ArrowRight className="h-4 w-4" />
            </ButtonLink>
            <ButtonLink href="/services" variant="ghost" size="sm" className="mt-3 w-full">
              Continue shopping
            </ButtonLink>
          </aside>
        </div>
      )}
    </div>
  );
}
