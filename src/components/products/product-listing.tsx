import Link from "next/link";
import { PackageSearch } from "lucide-react";
import { searchProducts, type ProductFilters as Filters, type ProductSort } from "@/lib/services/product.service";
import { ProductCard } from "@/components/products/product-card";
import { ProductFilters, SortSelect } from "@/components/products/filters";
import { EmptyState } from "@/components/ui/empty-state";
import { ButtonLink } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export type ListingSearchParams = { [key: string]: string | string[] | undefined };

function firstParam(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

function numParam(value: string | string[] | undefined): number | undefined {
  const str = firstParam(value);
  if (!str) return undefined;
  const num = Number(str);
  return Number.isFinite(num) && num >= 0 ? num : undefined;
}

export function parseListingParams(
  searchParams: ListingSearchParams,
  fixedCategory?: string
): Filters {
  const sortRaw = firstParam(searchParams.sort);
  const validSorts: ProductSort[] = ["price_asc", "price_desc", "popular", "newest", "best_selling"];
  const dofollowRaw = firstParam(searchParams.dofollow);
  const minPrice = numParam(searchParams.minPrice);
  const maxPrice = numParam(searchParams.maxPrice);

  return {
    q: firstParam(searchParams.q)?.slice(0, 100),
    categorySlug: fixedCategory ?? firstParam(searchParams.category),
    minPrice: minPrice !== undefined ? minPrice * 100 : undefined,
    maxPrice: maxPrice !== undefined ? maxPrice * 100 : undefined,
    minDa: numParam(searchParams.minDa),
    minDr: numParam(searchParams.minDr),
    minTraffic: numParam(searchParams.minTraffic),
    linkType: firstParam(searchParams.linkType) || undefined,
    maxDeliveryDays: numParam(searchParams.maxDelivery),
    dofollow: dofollowRaw === "true" ? true : dofollowRaw === "false" ? false : undefined,
    sort: validSorts.includes(sortRaw as ProductSort) ? (sortRaw as ProductSort) : "popular",
    page: Math.max(1, numParam(searchParams.page) ?? 1),
  };
}

export async function ProductListing({
  filters,
  basePath,
  searchParams,
  showCategoryFilter,
  categories,
}: {
  filters: Filters;
  basePath: string;
  searchParams: ListingSearchParams;
  showCategoryFilter?: boolean;
  categories?: { slug: string; name: string }[];
}) {
  const { products, total, page, totalPages } = await searchProducts(filters);

  function pageHref(target: number): string {
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(searchParams)) {
      const str = firstParam(value);
      if (str) params.set(key, str);
    }
    params.set("page", String(target));
    return `${basePath}?${params.toString()}`;
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[280px_1fr]">
      <aside>
        <ProductFilters showCategory={showCategoryFilter} categories={categories} />
      </aside>

      <div>
        <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <p className="text-sm text-slate-500" role="status">
            {total} {total === 1 ? "service" : "services"} found
          </p>
          <SortSelect />
        </div>

        {products.length === 0 ? (
          <EmptyState
            icon={PackageSearch}
            title="No services match your filters"
            description="Try broadening your price range or removing some filters."
            action={
              <ButtonLink href={basePath} variant="outline" size="sm">
                Clear all filters
              </ButtonLink>
            }
          />
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}

        {totalPages > 1 && (
          <nav className="mt-10 flex items-center justify-center gap-2" aria-label="Pagination">
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
              <Link
                key={p}
                href={pageHref(p)}
                aria-current={p === page ? "page" : undefined}
                className={cn(
                  "flex h-9 w-9 items-center justify-center rounded-lg text-sm font-semibold transition-colors",
                  p === page
                    ? "bg-brand-600 text-white"
                    : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                )}
              >
                {p}
              </Link>
            ))}
          </nav>
        )}
      </div>
    </div>
  );
}
