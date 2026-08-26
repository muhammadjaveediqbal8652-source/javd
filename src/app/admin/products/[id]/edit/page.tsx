import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { db } from "@/lib/db";
import { parseCampaignFields } from "@/lib/campaign-fields";
import { ProductForm, type ProductFormDefaults } from "@/components/admin/product-form";

export const metadata: Metadata = { title: "Edit Product — Admin", robots: { index: false } };

export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [product, categories] = await Promise.all([
    db.product.findUnique({ where: { id }, include: { category: true } }),
    db.category.findMany({ orderBy: { sortOrder: "asc" }, select: { id: true, name: true } }),
  ]);
  if (!product) notFound();

  const defaults: ProductFormDefaults = {
    name: product.name,
    slug: product.slug,
    description: product.description,
    shortDescription: product.shortDescription,
    price: (product.price / 100).toFixed(2),
    salePrice: product.salePrice !== null ? (product.salePrice / 100).toFixed(2) : "",
    currency: product.currency,
    categoryId: product.categoryId,
    featuredImage: product.featuredImage ?? "",
    galleryImages: product.galleryImages.join("\n"),
    deliveryDaysMin: product.deliveryDaysMin,
    deliveryDaysMax: product.deliveryDaysMax,
    linkType: product.linkType,
    domainAuthority: product.domainAuthority?.toString() ?? "",
    domainRating: product.domainRating?.toString() ?? "",
    organicTraffic: product.organicTraffic?.toString() ?? "",
    spamScore: product.spamScore?.toString() ?? "",
    dofollow: product.dofollow,
    warrantyMonths: product.warrantyMonths,
    backlinksCount: product.backlinksCount,
    guestPostsCount: product.guestPostsCount,
    status: product.status,
    featured: product.featured,
    seoTitle: product.seoTitle ?? "",
    seoDescription: product.seoDescription ?? "",
    whatsIncluded: product.whatsIncluded.join("\n"),
    requirements: product.requirements ?? "",
    campaignFields: parseCampaignFields(product.campaignFields),
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <Link
          href="/admin/products"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-brand-700"
        >
          <ArrowLeft className="h-4 w-4" /> Back to products
        </Link>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Edit Product</h1>
          {product.status === "ACTIVE" && (
            <Link
              href={`/${product.category.slug}/${product.slug}`}
              target="_blank"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-600 hover:text-brand-700"
            >
              View in store <ExternalLink className="h-4 w-4" />
            </Link>
          )}
        </div>
      </div>
      <ProductForm mode="edit" productId={product.id} defaults={defaults} categories={categories} />
    </div>
  );
}
