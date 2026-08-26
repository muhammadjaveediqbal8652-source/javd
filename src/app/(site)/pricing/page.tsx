import type { Metadata } from "next";
import { CheckCircle2, ArrowRight } from "lucide-react";
import { db } from "@/lib/db";
import { canonicalUrl } from "@/lib/seo";
import { formatMoney, effectivePrice, discountPercent } from "@/lib/money";
import { deliveryLabel } from "@/lib/utils";
import { ButtonLink } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export const metadata: Metadata = {
  title: "Pricing — Transparent Link Building Prices",
  description:
    "Simple, transparent pricing for guest posts, backlinks, niche edits and SEO packages. No hidden fees, no subscriptions — pay per order.",
  alternates: { canonical: canonicalUrl("/pricing") },
};

export default async function PricingPage() {
  const categories = await db.category.findMany({
    orderBy: { sortOrder: "asc" },
    include: {
      products: {
        where: { status: "ACTIVE" },
        orderBy: { price: "asc" },
        include: { category: { select: { slug: true } } },
      },
    },
  });

  const nonEmpty = categories.filter((c) => c.products.length > 0);

  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-2xl text-center">
        <h1 className="text-4xl font-bold tracking-tight text-slate-900">
          Simple, transparent pricing
        </h1>
        <p className="mt-4 text-lg text-slate-500">
          Pay per order — no subscriptions, no hidden fees. Every service shows exactly what you
          get before you buy.
        </p>
      </div>

      {nonEmpty.map((category) => (
        <section key={category.id} className="mt-16">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold text-slate-900">{category.name}</h2>
              {category.description && (
                <p className="mt-1 max-w-xl text-sm text-slate-500">{category.description}</p>
              )}
            </div>
            <ButtonLink href={`/${category.slug}`} variant="ghost" size="sm">
              View all <ArrowRight className="h-4 w-4" />
            </ButtonLink>
          </div>

          <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {category.products.slice(0, 3).map((product) => {
              const price = effectivePrice(product);
              const discount = discountPercent(product);
              return (
                <div
                  key={product.id}
                  className={`relative flex flex-col rounded-2xl border bg-white p-7 shadow-sm transition-shadow hover:shadow-lg ${
                    product.featured ? "border-brand-300 ring-2 ring-brand-500/20" : "border-slate-200"
                  }`}
                >
                  {product.featured && (
                    <span className="absolute -top-3 left-1/2 -translate-x-1/2">
                      <Badge tone="brand">Most popular</Badge>
                    </span>
                  )}
                  <h3 className="text-base font-semibold text-slate-900">{product.name}</h3>
                  <div className="mt-3 flex items-baseline gap-2">
                    <span className="text-4xl font-bold text-slate-900">
                      {formatMoney(price, product.currency)}
                    </span>
                    {discount !== null && (
                      <span className="text-sm text-slate-400 line-through">
                        {formatMoney(product.price, product.currency)}
                      </span>
                    )}
                  </div>
                  <p className="mt-3 text-sm text-slate-500">{product.shortDescription}</p>
                  <ul className="mt-5 flex-1 space-y-2.5">
                    {product.whatsIncluded.slice(0, 5).map((item) => (
                      <li key={item} className="flex items-start gap-2 text-sm text-slate-600">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                        {item}
                      </li>
                    ))}
                    <li className="flex items-start gap-2 text-sm text-slate-600">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                      {deliveryLabel(product.deliveryDaysMin, product.deliveryDaysMax)} delivery
                    </li>
                  </ul>
                  <ButtonLink
                    href={`/${category.slug}/${product.slug}`}
                    variant={product.featured ? "primary" : "outline"}
                    className="mt-7 w-full"
                  >
                    Get started
                  </ButtonLink>
                </div>
              );
            })}
          </div>
        </section>
      ))}

      <div className="mt-20 rounded-2xl bg-slate-50 p-10 text-center ring-1 ring-slate-200">
        <h2 className="text-xl font-bold text-slate-900">Need something custom?</h2>
        <p className="mx-auto mt-2 max-w-md text-sm text-slate-500">
          Agencies and high-volume buyers get custom pricing, white-label reports and a dedicated
          manager.
        </p>
        <ButtonLink href="/contact" className="mt-6">
          Contact sales <ArrowRight className="h-4 w-4" />
        </ButtonLink>
      </div>
    </div>
  );
}
