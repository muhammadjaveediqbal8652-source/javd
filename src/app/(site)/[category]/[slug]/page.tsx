import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import {
  BarChart3,
  CheckCircle2,
  ChevronRight,
  Clock,
  ExternalLink,
  Link2,
  ShieldCheck,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import { getProductBySlug, averageRating } from "@/lib/services/product.service";
import { formatMoney, effectivePrice, discountPercent } from "@/lib/money";
import { deliveryLabel, formatDate } from "@/lib/utils";
import { canonicalUrl, productSchema, breadcrumbSchema } from "@/lib/seo";
import { parseCampaignFields } from "@/lib/campaign-fields";
import { AddToCart } from "@/components/products/add-to-cart";
import { JsonLd } from "@/components/seo/json-ld";
import { Badge } from "@/components/ui/badge";
import { Stars } from "@/components/ui/stars";

type Props = { params: Promise<{ category: string; slug: string }> };

const LINK_TYPE_LABELS: Record<string, string> = {
  GUEST_POST: "Guest Post",
  NICHE_EDIT: "Niche Edit",
  LINK_INSERTION: "Link Insertion",
  DIRECTORY: "Directory",
  EDITORIAL: "Editorial",
  MIXED: "Mixed",
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product || product.status !== "ACTIVE") return {};

  const title = product.seoTitle || `${product.name} — ${formatMoney(effectivePrice(product), product.currency)}`;
  const description = product.seoDescription || product.shortDescription;
  const url = canonicalUrl(`/${product.category.slug}/${product.slug}`);

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      url,
      type: "website",
      ...(product.featuredImage ? { images: [product.featuredImage] } : {}),
    },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default async function ProductPage({ params }: Props) {
  const { category: categorySlug, slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product || product.status !== "ACTIVE" || product.category.slug !== categorySlug) {
    notFound();
  }

  const price = effectivePrice(product);
  const discount = discountPercent(product);
  const rating = averageRating(product.reviews);
  const campaignFields = parseCampaignFields(product.campaignFields);

  const metrics = [
    product.domainAuthority !== null && { label: "Domain Authority", value: `${product.domainAuthority}+`, icon: TrendingUp },
    product.domainRating !== null && { label: "Domain Rating", value: `${product.domainRating}+`, icon: BarChart3 },
    product.organicTraffic !== null && { label: "Organic Traffic", value: `${product.organicTraffic.toLocaleString("en-US")}+/mo`, icon: TrendingUp },
    product.spamScore !== null && { label: "Spam Score", value: `< ${product.spamScore}%`, icon: ShieldCheck },
  ].filter(Boolean) as { label: string; value: string; icon: typeof TrendingUp }[];

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <JsonLd
        data={[
          productSchema({
            name: product.name,
            description: product.shortDescription,
            slug: product.slug,
            categorySlug: product.category.slug,
            image: product.featuredImage,
            priceCents: price,
            currency: product.currency,
            ratingValue: rating,
            reviewCount: product.reviews.length,
          }),
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: product.category.name, path: `/${product.category.slug}` },
            { name: product.name, path: `/${product.category.slug}/${product.slug}` },
          ]),
        ]}
      />

      {/* Breadcrumbs */}
      <nav className="mb-8 flex items-center gap-1.5 text-sm text-slate-500" aria-label="Breadcrumb">
        <Link href="/" className="hover:text-brand-600">Home</Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link href={`/${product.category.slug}`} className="hover:text-brand-600">
          {product.category.name}
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="truncate font-medium text-slate-900">{product.name}</span>
      </nav>

      <div className="grid gap-10 lg:grid-cols-2">
        {/* Left: image + description */}
        <div>
          <div className="relative flex h-72 items-center justify-center overflow-hidden rounded-2xl border border-slate-200 bg-gradient-to-br from-brand-50 via-white to-slate-50 sm:h-96">
            {product.featuredImage ? (
              <Image
                src={product.featuredImage}
                alt={product.name}
                fill
                className="object-cover"
                sizes="(max-width: 1024px) 100vw, 50vw"
                priority
              />
            ) : (
              <Link2 className="h-16 w-16 text-brand-200" />
            )}
            <div className="absolute left-4 top-4 flex gap-2">
              <Badge tone="brand">{product.category.name}</Badge>
              {discount !== null && <Badge tone="red">Save {discount}%</Badge>}
            </div>
          </div>

          {product.galleryImages.length > 0 && (
            <div className="mt-4 grid grid-cols-4 gap-3">
              {product.galleryImages.slice(0, 4).map((img, i) => (
                <div key={i} className="relative h-20 overflow-hidden rounded-xl border border-slate-200">
                  <Image src={img} alt={`${product.name} gallery image ${i + 1}`} fill className="object-cover" sizes="120px" />
                </div>
              ))}
            </div>
          )}

          <section className="mt-10">
            <h2 className="text-lg font-semibold text-slate-900">About this service</h2>
            <div className="prose-sm mt-4 max-w-none whitespace-pre-line leading-7 text-slate-600">
              {product.description}
            </div>
          </section>

          {product.requirements && (
            <section className="mt-8 rounded-2xl border border-amber-200 bg-amber-50/60 p-5">
              <h2 className="text-sm font-semibold text-amber-900">Requirements</h2>
              <p className="mt-2 whitespace-pre-line text-sm leading-6 text-amber-800">
                {product.requirements}
              </p>
            </section>
          )}

          {campaignFields.length > 0 && (
            <section className="mt-8">
              <h2 className="text-lg font-semibold text-slate-900">
                What we&apos;ll need from you
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                You&apos;ll provide these campaign details during checkout:
              </p>
              <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                {campaignFields.map((field) => (
                  <li key={field.key} className="flex items-center gap-2 text-sm text-slate-600">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-brand-500" />
                    {field.label}
                    {field.required && <span className="text-xs text-slate-400">(required)</span>}
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>

        {/* Right: buy box */}
        <div>
          <div className="lg:sticky lg:top-24">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
              <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                {product.name}
              </h1>

              {rating !== null && (
                <div className="mt-3 flex items-center gap-2">
                  <Stars rating={rating} />
                  <span className="text-sm text-slate-500">
                    {rating} · {product.reviews.length} verified {product.reviews.length === 1 ? "review" : "reviews"}
                  </span>
                </div>
              )}

              <p className="mt-3 text-slate-600">{product.shortDescription}</p>

              <div className="mt-5 flex items-baseline gap-3">
                <span className="text-4xl font-bold text-slate-900">
                  {formatMoney(price, product.currency)}
                </span>
                {discount !== null && (
                  <>
                    <span className="text-lg text-slate-400 line-through">
                      {formatMoney(product.price, product.currency)}
                    </span>
                    <Badge tone="red">-{discount}%</Badge>
                  </>
                )}
              </div>

              <dl className="mt-6 grid grid-cols-2 gap-3 border-t border-slate-100 pt-6 text-sm">
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-brand-500" />
                  <div>
                    <dt className="text-xs text-slate-500">Delivery</dt>
                    <dd className="font-semibold text-slate-900">
                      {deliveryLabel(product.deliveryDaysMin, product.deliveryDaysMax)}
                    </dd>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Link2 className="h-4 w-4 text-brand-500" />
                  <div>
                    <dt className="text-xs text-slate-500">Link type</dt>
                    <dd className="font-semibold text-slate-900">
                      {LINK_TYPE_LABELS[product.linkType]} · {product.dofollow ? "DoFollow" : "NoFollow"}
                    </dd>
                  </div>
                </div>
                {product.warrantyMonths > 0 && (
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="h-4 w-4 text-brand-500" />
                    <div>
                      <dt className="text-xs text-slate-500">Warranty</dt>
                      <dd className="font-semibold text-slate-900">
                        {product.warrantyMonths}-month link warranty
                      </dd>
                    </div>
                  </div>
                )}
                {(product.backlinksCount > 0 || product.guestPostsCount > 0) && (
                  <div className="flex items-center gap-2">
                    <Sparkles className="h-4 w-4 text-brand-500" />
                    <div>
                      <dt className="text-xs text-slate-500">Includes</dt>
                      <dd className="font-semibold text-slate-900">
                        {product.backlinksCount > 0 && `${product.backlinksCount} backlinks`}
                        {product.backlinksCount > 0 && product.guestPostsCount > 0 && " · "}
                        {product.guestPostsCount > 0 && `${product.guestPostsCount} guest posts`}
                      </dd>
                    </div>
                  </div>
                )}
              </dl>

              {metrics.length > 0 && (
                <div className="mt-6 grid grid-cols-2 gap-3">
                  {metrics.map((metric) => (
                    <div key={metric.label} className="rounded-xl bg-slate-50 p-3 text-center">
                      <metric.icon className="mx-auto h-4 w-4 text-brand-500" />
                      <p className="mt-1 text-lg font-bold text-slate-900">{metric.value}</p>
                      <p className="text-xs text-slate-500">{metric.label}</p>
                    </div>
                  ))}
                </div>
              )}

              <div className="mt-8">
                <AddToCart productId={product.id} productName={product.name} />
              </div>

              <p className="mt-4 flex items-center justify-center gap-1.5 text-xs text-slate-400">
                <ShieldCheck className="h-3.5 w-3.5" /> Secure checkout powered by Paddle
              </p>
            </div>

            {product.whatsIncluded.length > 0 && (
              <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <h2 className="text-base font-semibold text-slate-900">What&apos;s included</h2>
                <ul className="mt-4 space-y-2.5">
                  {product.whatsIncluded.map((item) => (
                    <li key={item} className="flex items-start gap-2.5 text-sm text-slate-600">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Reviews */}
      <section className="mt-16 border-t border-slate-200 pt-12">
        <h2 className="text-xl font-bold text-slate-900">Customer Reviews</h2>
        {product.reviews.length === 0 ? (
          <p className="mt-4 text-sm text-slate-500">
            No reviews yet. Reviews can be left by verified customers after order completion.
          </p>
        ) : (
          <div className="mt-6 grid gap-5 md:grid-cols-2">
            {product.reviews.map((review) => (
              <article key={review.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="flex items-center justify-between">
                  <Stars rating={review.rating} />
                  <Badge tone="green">
                    <CheckCircle2 className="h-3 w-3" /> Verified purchase
                  </Badge>
                </div>
                <h3 className="mt-3 text-sm font-semibold text-slate-900">{review.title}</h3>
                <p className="mt-1.5 text-sm leading-6 text-slate-600">{review.content}</p>
                <p className="mt-3 text-xs text-slate-400">
                  {review.user.name} · {formatDate(review.createdAt)}
                </p>
              </article>
            ))}
          </div>
        )}
      </section>

      <div className="mt-12 rounded-2xl bg-slate-950 p-8 text-center sm:p-10">
        <h2 className="text-xl font-bold text-white">Not sure if this fits your campaign?</h2>
        <p className="mx-auto mt-2 max-w-md text-sm text-slate-400">
          Our team is happy to recommend the right service for your niche and goals.
        </p>
        <Link
          href="/contact"
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm font-semibold text-slate-900 hover:bg-slate-100"
        >
          Talk to us <ExternalLink className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}
