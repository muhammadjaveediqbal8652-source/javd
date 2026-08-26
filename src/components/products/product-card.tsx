import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, Clock, Link2, TrendingUp } from "lucide-react";
import { formatMoney, effectivePrice, discountPercent } from "@/lib/money";
import { deliveryLabel } from "@/lib/utils";
import { averageRating } from "@/lib/services/product.service";
import { Stars } from "@/components/ui/stars";
import { Badge } from "@/components/ui/badge";

export type ProductCardData = {
  id: string;
  name: string;
  slug: string;
  shortDescription: string;
  price: number;
  salePrice: number | null;
  currency: string;
  featuredImage: string | null;
  deliveryDaysMin: number;
  deliveryDaysMax: number;
  domainAuthority: number | null;
  domainRating: number | null;
  organicTraffic: number | null;
  dofollow: boolean;
  featured: boolean;
  category: { name: string; slug: string };
  reviews: { rating: number }[];
};

export function ProductCard({ product }: { product: ProductCardData }) {
  const price = effectivePrice(product);
  const discount = discountPercent(product);
  const rating = averageRating(product.reviews);
  const href = `/${product.category.slug}/${product.slug}`;

  return (
    <Link
      href={href}
      className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-all hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-lg hover:shadow-brand-600/5"
    >
      <div className="relative flex h-40 items-center justify-center overflow-hidden bg-gradient-to-br from-brand-50 via-white to-slate-50">
        {product.featuredImage ? (
          <Image
            src={product.featuredImage}
            alt={product.name}
            fill
            className="object-cover"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          />
        ) : (
          <Link2 className="h-10 w-10 text-brand-200" />
        )}
        <div className="absolute left-3 top-3 flex gap-1.5">
          <Badge tone="brand">{product.category.name}</Badge>
          {discount !== null && <Badge tone="red">-{discount}%</Badge>}
        </div>
        {product.featured && (
          <div className="absolute right-3 top-3">
            <Badge tone="amber">Popular</Badge>
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <h3 className="text-base font-semibold text-slate-900 group-hover:text-brand-700">
          {product.name}
        </h3>
        <p className="mt-1.5 line-clamp-2 text-sm leading-5 text-slate-500">
          {product.shortDescription}
        </p>

        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-slate-500">
          {product.domainAuthority !== null && (
            <span className="flex items-center gap-1">
              <TrendingUp className="h-3.5 w-3.5 text-brand-500" /> DA {product.domainAuthority}+
            </span>
          )}
          {product.domainRating !== null && (
            <span className="flex items-center gap-1">
              <TrendingUp className="h-3.5 w-3.5 text-emerald-500" /> DR {product.domainRating}+
            </span>
          )}
          <span className="flex items-center gap-1">
            <Clock className="h-3.5 w-3.5 text-slate-400" />
            {deliveryLabel(product.deliveryDaysMin, product.deliveryDaysMax)}
          </span>
        </div>

        {rating !== null && (
          <div className="mt-2.5 flex items-center gap-1.5">
            <Stars rating={rating} />
            <span className="text-xs text-slate-500">
              {rating} ({product.reviews.length})
            </span>
          </div>
        )}

        <div className="mt-auto flex items-end justify-between pt-4">
          <div>
            {discount !== null && (
              <span className="mr-2 text-sm text-slate-400 line-through">
                {formatMoney(product.price, product.currency)}
              </span>
            )}
            <span className="text-xl font-bold text-slate-900">
              {formatMoney(price, product.currency)}
            </span>
          </div>
          <span className="flex items-center gap-1 text-sm font-semibold text-brand-600 group-hover:gap-1.5 transition-all">
            View <ArrowUpRight className="h-4 w-4" />
          </span>
        </div>
      </div>
    </Link>
  );
}
