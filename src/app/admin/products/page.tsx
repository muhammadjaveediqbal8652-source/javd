import type { Metadata } from "next";
import Link from "next/link";
import { Package, Plus } from "lucide-react";
import { db } from "@/lib/db";
import type { Prisma } from "@prisma/client";
import { formatMoney, effectivePrice } from "@/lib/money";
import { ProductStatusBadge, Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { ButtonLink } from "@/components/ui/button";
import { ProductRowActions } from "@/components/admin/product-row-actions";

export const metadata: Metadata = { title: "Products — Admin", robots: { index: false } };

export default async function AdminProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;
  const where: Prisma.ProductWhereInput = q
    ? { name: { contains: q, mode: "insensitive" } }
    : {};

  const products = await db.product.findMany({
    where,
    include: { category: { select: { name: true } } },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Products</h1>
          <p className="mt-1 text-sm text-slate-500">{products.length} products in the catalog.</p>
        </div>
        <ButtonLink href="/admin/products/new">
          <Plus className="h-4 w-4" /> New product
        </ButtonLink>
      </div>

      <form action="/admin/products" method="GET">
        <input
          type="search"
          name="q"
          defaultValue={q}
          placeholder="Search products…"
          className="w-full max-w-md rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm shadow-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
        />
      </form>

      {products.length === 0 ? (
        <EmptyState
          icon={Package}
          title="No products yet"
          description="Create your first SEO service to start selling."
          action={
            <ButtonLink href="/admin/products/new" size="sm">
              <Plus className="h-4 w-4" /> Create product
            </ButtonLink>
          }
        />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-100 bg-slate-50/60 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-5 py-3.5 font-semibold">Product</th>
                  <th className="px-5 py-3.5 font-semibold">Category</th>
                  <th className="px-5 py-3.5 font-semibold">Price</th>
                  <th className="px-5 py-3.5 font-semibold">Sales</th>
                  <th className="px-5 py-3.5 font-semibold">Status</th>
                  <th className="px-5 py-3.5" />
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {products.map((product) => (
                  <tr key={product.id} className="transition-colors hover:bg-slate-50/60">
                    <td className="px-5 py-4">
                      <Link
                        href={`/admin/products/${product.id}/edit`}
                        className="font-semibold text-slate-900 hover:text-brand-700"
                      >
                        {product.name}
                      </Link>
                      <p className="mt-0.5 text-xs text-slate-400">/{product.slug}</p>
                    </td>
                    <td className="px-5 py-4 text-slate-600">{product.category.name}</td>
                    <td className="px-5 py-4">
                      <span className="font-semibold text-slate-900">
                        {formatMoney(effectivePrice(product), product.currency)}
                      </span>
                      {product.salePrice !== null && product.salePrice < product.price && (
                        <span className="ml-1.5 text-xs text-slate-400 line-through">
                          {formatMoney(product.price, product.currency)}
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-4 text-slate-600">{product.salesCount}</td>
                    <td className="px-5 py-4">
                      <div className="flex gap-1.5">
                        <ProductStatusBadge status={product.status} />
                        {product.featured && <Badge tone="amber">Featured</Badge>}
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <ProductRowActions productId={product.id} isActive={product.status === "ACTIVE"} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
