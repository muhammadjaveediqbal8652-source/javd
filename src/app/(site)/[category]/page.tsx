import type { Metadata } from "next";
import { notFound } from "next/navigation";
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

type Props = {
  params: Promise<{ category: string }>;
  searchParams: Promise<ListingSearchParams>;
};

export async function generateStaticParams() {
  const categories = await db.category.findMany({ select: { slug: true } });
  return categories.map((c) => ({ category: c.slug }));
}

export const dynamicParams = true;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { category: slug } = await params;
  const category = await db.category.findUnique({ where: { slug } });
  if (!category) return {};
  return {
    title: `${category.name} — Buy ${category.name} Services`,
    description:
      category.description ??
      `Browse our ${category.name.toLowerCase()} services. Real websites, transparent metrics, fast delivery.`,
    alternates: { canonical: canonicalUrl(`/${category.slug}`) },
  };
}

export default async function CategoryPage({ params, searchParams }: Props) {
  const { category: slug } = await params;
  const category = await db.category.findUnique({ where: { slug } });
  if (!category) notFound();

  const resolvedParams = await searchParams;
  const filters = parseListingParams(resolvedParams, category.slug);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <JsonLd
        data={breadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "SEO Services", path: "/services" },
          { name: category.name, path: `/${category.slug}` },
        ])}
      />
      <div className="mb-10">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
          {category.name}
        </h1>
        {category.description && (
          <p className="mt-3 max-w-2xl text-slate-500">{category.description}</p>
        )}
      </div>
      <Suspense fallback={<PageLoader />}>
        <ProductListing
          filters={filters}
          basePath={`/${category.slug}`}
          searchParams={resolvedParams}
        />
      </Suspense>
    </div>
  );
}
