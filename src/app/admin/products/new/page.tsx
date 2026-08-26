import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { db } from "@/lib/db";
import { ProductForm, EMPTY_PRODUCT } from "@/components/admin/product-form";

export const metadata: Metadata = { title: "New Product — Admin", robots: { index: false } };

export default async function NewProductPage() {
  const categories = await db.category.findMany({
    orderBy: { sortOrder: "asc" },
    select: { id: true, name: true },
  });

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <Link
          href="/admin/products"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-brand-700"
        >
          <ArrowLeft className="h-4 w-4" /> Back to products
        </Link>
        <h1 className="mt-3 text-2xl font-bold tracking-tight text-slate-900">New Product</h1>
      </div>
      <ProductForm mode="create" defaults={EMPTY_PRODUCT} categories={categories} />
    </div>
  );
}
