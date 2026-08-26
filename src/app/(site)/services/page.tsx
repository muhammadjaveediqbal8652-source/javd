import type { Metadata } from "next";
import { Suspense } from "react";
import { db } from "@/lib/db";
import { canonicalUrl, breadcrumbSchema } from "@/lib/seo";
import {
  ProductListing,
  parseListingParams,
  type ListingSearchParams,
} from "@/components/products/product-listing";
import { JsonLd } from "@/components/seo/json-ld";
import { PageLoader } from "@/components/ui/spinner";

export const metadata: Metadata = {
  title: "SEO Services — Backlinks, Guest Posts & Link Building",
  description:
    "Browse our full catalog of SEO services: guest posts, backlinks, niche edits, link insertions and complete SEO packages. Filter by DA, DR, traffic and price.",
  alternates: { canonical: canonicalUrl("/services") },
};

export default async function ServicesPage({
  searchParams,
}: {
  searchParams: Promise<ListingSearchParams>;
}) {
  const params = await searchParams;
  const filters = parseListingParams(params);
  const categories = await db.category.findMany({
    orderBy: { sortOrder: "asc" },
    select: { slug: true, name: true },
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <JsonLd
        data={breadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "SEO Services", path: "/services" },
        ])}
      />
      <div className="mb-10">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
          SEO Services
        </h1>
        <p className="mt-3 max-w-2xl text-slate-500">
          High-quality link building services from real, manually vetted websites. Filter by
          authority metrics, price and delivery time to find your perfect fit.
        </p>
      </div>
      <Suspense fallback={<PageLoader />}>
        <ProductListing
          filters={filters}
          basePath="/services"
          searchParams={params}
          showCategoryFilter
          categories={categories}
        />
      </Suspense>
    </div>
  );
}
