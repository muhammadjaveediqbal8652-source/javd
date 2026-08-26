import Link from "next/link";
import type { Metadata } from "next";
import {
  ArrowRight,
  BadgeCheck,
  CheckCircle2,
  ClipboardList,
  CreditCard,
  Globe2,
  LineChart,
  Lock,
  PackageCheck,
  Rocket,
  Search,
  ShieldCheck,
  Sparkles,
  Timer,
  UserCheck,
} from "lucide-react";
import { db } from "@/lib/db";
import { getFeaturedProducts, getProductsByCategory } from "@/lib/services/product.service";
import { getSettings } from "@/lib/services/settings.service";
import { canonicalUrl, faqSchema, organizationSchema, websiteSchema } from "@/lib/seo";
import { FAQ_ITEMS } from "@/lib/content/faq";
import { ProductCard } from "@/components/products/product-card";
import { ButtonLink } from "@/components/ui/button";
import { JsonLd } from "@/components/seo/json-ld";
import { Stars } from "@/components/ui/stars";

export const metadata: Metadata = {
  alternates: { canonical: canonicalUrl("/") },
};

const TRUST_INDICATORS = [
  { icon: Globe2, label: "High-quality websites" },
  { icon: BadgeCheck, label: "Real websites only" },
  { icon: UserCheck, label: "Manual link building" },
  { icon: Timer, label: "Fast delivery" },
  { icon: Lock, label: "Secure payments" },
  { icon: PackageCheck, label: "Order tracking" },
];

const HOW_IT_WORKS = [
  {
    icon: Search,
    title: "Choose your service",
    description: "Browse guest posts, backlinks, niche edits and packages. Filter by DA, DR, traffic and budget.",
  },
  {
    icon: ClipboardList,
    title: "Submit campaign details",
    description: "Tell us your target URL, keywords and anchor text at checkout. Upload briefs if you have them.",
  },
  {
    icon: CreditCard,
    title: "Pay securely",
    description: "Check out safely through Paddle. Your order is confirmed the moment payment is verified.",
  },
  {
    icon: Rocket,
    title: "Track & grow",
    description: "Follow every order from your dashboard and receive a full delivery report with live links.",
  },
];

const WHY_CHOOSE_US = [
  {
    icon: BadgeCheck,
    title: "Vetted, real websites",
    description: "Every placement site is manually reviewed for traffic, authority and a clean link profile. No PBNs, ever.",
  },
  {
    icon: LineChart,
    title: "Metrics that matter",
    description: "Transparent DA, DR, organic traffic and spam score on every product — so you know exactly what you're buying.",
  },
  {
    icon: ShieldCheck,
    title: "12-month link warranty",
    description: "If a link is removed or changed within the warranty period, we replace it free of charge.",
  },
  {
    icon: UserCheck,
    title: "100% manual outreach",
    description: "Real editors, real placements. Our team builds every link by hand — no automation, no shortcuts.",
  },
  {
    icon: Timer,
    title: "Fast, reliable delivery",
    description: "Clear delivery windows on every product and proactive status updates from order to completion.",
  },
  {
    icon: Lock,
    title: "Secure checkout",
    description: "Payments are processed by Paddle with bank-level encryption. We never store your card details.",
  },
];

export default async function HomePage() {
  const settings = await getSettings();
  const [featured, guestPosts, backlinks, testimonials] = await Promise.all([
    getFeaturedProducts(6),
    getProductsByCategory("guest-posts", 3),
    getProductsByCategory("backlinks", 3),
    db.review.findMany({
      where: { status: "APPROVED" },
      include: { user: { select: { name: true } }, product: { select: { name: true } } },
      orderBy: { createdAt: "desc" },
      take: 6,
    }),
  ]);

  return (
    <>
      <JsonLd
        data={[
          organizationSchema(settings.site_name, [
            settings.social_twitter,
            settings.social_facebook,
            settings.social_linkedin,
          ]),
          websiteSchema(settings.site_name),
          faqSchema(FAQ_ITEMS.slice(0, 5)),
        ]}
      />

      {/* Hero */}
      <section className="relative overflow-hidden bg-slate-950">
        <div
          className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(99,102,241,0.25),transparent_60%)]"
          aria-hidden="true"
        />
        <div
          className="absolute inset-0 bg-[linear-gradient(to_right,rgba(148,163,184,0.06)_1px,transparent_1px),linear-gradient(to_bottom,rgba(148,163,184,0.06)_1px,transparent_1px)] bg-[size:56px_56px]"
          aria-hidden="true"
        />
        <div className="relative mx-auto max-w-7xl px-4 py-20 text-center sm:px-6 sm:py-28 lg:px-8">
          <span className="inline-flex items-center gap-2 rounded-full border border-brand-400/30 bg-brand-500/10 px-4 py-1.5 text-sm font-medium text-brand-200">
            <Sparkles className="h-4 w-4" /> Trusted by 2,000+ agencies & site owners
          </span>
          <h1 className="mx-auto mt-6 max-w-4xl text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-6xl">
            Get High-Quality Backlinks & Guest Posts That{" "}
            <span className="bg-gradient-to-r from-brand-400 to-violet-400 bg-clip-text text-transparent">
              Grow Your Rankings
            </span>
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg leading-8 text-slate-300">
            Powerful link building solutions designed to improve your website authority, rankings,
            and organic traffic.
          </p>
          <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <ButtonLink href="/services" size="lg" className="w-full sm:w-auto">
              Browse SEO Services <ArrowRight className="h-4 w-4" />
            </ButtonLink>
            <ButtonLink href="/guest-posts" variant="white" size="lg" className="w-full sm:w-auto">
              View Guest Posts
            </ButtonLink>
          </div>

          <div className="mt-16 grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-3 lg:grid-cols-6">
            {TRUST_INDICATORS.map((item) => (
              <div key={item.label} className="flex flex-col items-center gap-2">
                <item.icon className="h-5 w-5 text-brand-400" />
                <span className="text-xs font-medium text-slate-300">{item.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Popular Services */}
      {featured.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h2 className="text-3xl font-bold tracking-tight text-slate-900">Popular Services</h2>
              <p className="mt-2 text-slate-500">
                Our best-selling link building services, hand-picked for maximum impact.
              </p>
            </div>
            <ButtonLink href="/services" variant="outline" size="sm">
              View all services <ArrowRight className="h-4 w-4" />
            </ButtonLink>
          </div>
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      )}

      {/* Guest Post Packages */}
      {guestPosts.length > 0 && (
        <section className="bg-slate-50 py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <h2 className="text-3xl font-bold tracking-tight text-slate-900">
                  Guest Post Packages
                </h2>
                <p className="mt-2 text-slate-500">
                  Editorial placements on real, traffic-rich websites in your niche.
                </p>
              </div>
              <ButtonLink href="/guest-posts" variant="outline" size="sm">
                All guest posts <ArrowRight className="h-4 w-4" />
              </ButtonLink>
            </div>
            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {guestPosts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Backlink Packages */}
      {backlinks.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h2 className="text-3xl font-bold tracking-tight text-slate-900">Backlink Packages</h2>
              <p className="mt-2 text-slate-500">
                High-authority backlink bundles built to move the needle safely.
              </p>
            </div>
            <ButtonLink href="/backlinks" variant="outline" size="sm">
              All backlinks <ArrowRight className="h-4 w-4" />
            </ButtonLink>
          </div>
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {backlinks.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      )}

      {/* How It Works */}
      <section className="bg-slate-950 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="text-3xl font-bold tracking-tight text-white">How It Works</h2>
            <p className="mx-auto mt-2 max-w-xl text-slate-400">
              From order to live links in four simple steps.
            </p>
          </div>
          <div className="mt-14 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {HOW_IT_WORKS.map((step, i) => (
              <div key={step.title} className="relative rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-600/20 text-brand-400">
                    <step.icon className="h-5 w-5" />
                  </span>
                  <span className="text-sm font-bold text-slate-500">Step {i + 1}</span>
                </div>
                <h3 className="mt-4 text-base font-semibold text-white">{step.title}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-400">{step.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="text-center">
          <h2 className="text-3xl font-bold tracking-tight text-slate-900">Why Choose Us</h2>
          <p className="mx-auto mt-2 max-w-xl text-slate-500">
            Link building you can trust — transparent, manual, and backed by warranty.
          </p>
        </div>
        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {WHY_CHOOSE_US.map((item) => (
            <div
              key={item.title}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-shadow hover:shadow-md"
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                <item.icon className="h-5 w-5" />
              </span>
              <h3 className="mt-4 text-base font-semibold text-slate-900">{item.title}</h3>
              <p className="mt-2 text-sm leading-6 text-slate-500">{item.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Customer Reviews */}
      <section className="bg-slate-50 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="text-3xl font-bold tracking-tight text-slate-900">
              What Our Customers Say
            </h2>
            <p className="mx-auto mt-2 max-w-xl text-slate-500">
              Real reviews from verified customers with completed orders.
            </p>
          </div>
          {testimonials.length > 0 ? (
            <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {testimonials.map((review) => (
                <figure
                  key={review.id}
                  className="flex flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
                >
                  <Stars rating={review.rating} />
                  <blockquote className="mt-3 flex-1 text-sm leading-6 text-slate-600">
                    “{review.content}”
                  </blockquote>
                  <figcaption className="mt-4 border-t border-slate-100 pt-4">
                    <p className="text-sm font-semibold text-slate-900">{review.user.name}</p>
                    <p className="text-xs text-slate-500">
                      Verified purchase · {review.product.name}
                    </p>
                  </figcaption>
                </figure>
              ))}
            </div>
          ) : (
            <p className="mt-10 text-center text-sm text-slate-500">
              Reviews from verified customers will appear here.
            </p>
          )}
        </div>
      </section>

      {/* FAQ */}
      <section className="mx-auto max-w-3xl px-4 py-20 sm:px-6 lg:px-8">
        <h2 className="text-center text-3xl font-bold tracking-tight text-slate-900">
          Frequently Asked Questions
        </h2>
        <div className="mt-10 space-y-3">
          {FAQ_ITEMS.slice(0, 5).map((item) => (
            <details
              key={item.question}
              className="group rounded-xl border border-slate-200 bg-white shadow-sm"
            >
              <summary className="flex cursor-pointer items-center justify-between gap-3 px-5 py-4 text-sm font-semibold text-slate-900 [&::-webkit-details-marker]:hidden">
                {item.question}
                <CheckCircle2 className="h-4 w-4 shrink-0 text-slate-300 transition-colors group-open:text-brand-500" />
              </summary>
              <p className="border-t border-slate-100 px-5 py-4 text-sm leading-6 text-slate-600">
                {item.answer}
              </p>
            </details>
          ))}
        </div>
        <p className="mt-6 text-center text-sm text-slate-500">
          More questions?{" "}
          <Link href="/faq" className="font-semibold text-brand-600 hover:text-brand-700">
            Visit the full FAQ →
          </Link>
        </p>
      </section>

      {/* Final CTA */}
      <section className="relative overflow-hidden bg-gradient-to-br from-brand-700 via-brand-600 to-violet-700">
        <div className="relative mx-auto max-w-4xl px-4 py-20 text-center sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Ready to climb the rankings?
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-lg text-brand-100">
            Join thousands of marketers building authority with high-quality, manual link building.
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <ButtonLink href="/services" variant="white" size="lg" className="w-full sm:w-auto">
              Browse SEO Services <ArrowRight className="h-4 w-4" />
            </ButtonLink>
            <ButtonLink
              href="/register"
              variant="outline"
              size="lg"
              className="w-full border-white/30 bg-transparent text-white hover:bg-white/10 hover:border-white/50 sm:w-auto"
            >
              Create Free Account
            </ButtonLink>
          </div>
        </div>
      </section>
    </>
  );
}
