import type { Metadata } from "next";
import { BadgeCheck, Globe2, LineChart, Users, ArrowRight } from "lucide-react";
import { canonicalUrl } from "@/lib/seo";
import { getSetting } from "@/lib/services/settings.service";
import { ButtonLink } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "About Us — Manual Link Building Experts",
  description:
    "We're a team of SEO specialists building high-quality backlinks and guest posts through 100% manual outreach on real, vetted websites.",
  alternates: { canonical: canonicalUrl("/about") },
};

const STATS = [
  { label: "Links delivered", value: "48,000+" },
  { label: "Happy customers", value: "2,000+" },
  { label: "Vetted websites", value: "12,500+" },
  { label: "Avg. delivery time", value: "7 days" },
];

const VALUES = [
  {
    icon: BadgeCheck,
    title: "Quality over quantity",
    description:
      "We would rather deliver one link that moves rankings than ten that don't. Every site in our inventory passes a strict manual review of traffic, authority and editorial standards.",
  },
  {
    icon: Globe2,
    title: "Real websites only",
    description:
      "No PBNs, no link farms, no expired-domain trickery. We only place links on genuine websites with real audiences and organic search traffic.",
  },
  {
    icon: LineChart,
    title: "Transparent metrics",
    description:
      "DA, DR, traffic and spam score are shown up front on every product. What you see is what you get — verified before every placement.",
  },
  {
    icon: Users,
    title: "Built for agencies",
    description:
      "From white-label reporting to bulk ordering, our platform is designed to slot straight into your agency workflow.",
  },
];

export default async function AboutPage() {
  const siteName = await getSetting("site_name");

  return (
    <div>
      <section className="bg-slate-950 py-20">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6">
          <h1 className="text-4xl font-bold tracking-tight text-white sm:text-5xl">
            Link building, done the right way
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg leading-8 text-slate-300">
            {siteName} was founded with one belief: sustainable rankings come from real links on
            real websites. We combine manual outreach, strict quality control and transparent
            metrics to deliver link building you can actually trust.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-8 lg:grid-cols-4">
          {STATS.map((stat) => (
            <div key={stat.label} className="rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm">
              <p className="text-3xl font-bold text-brand-600">{stat.value}</p>
              <p className="mt-1 text-sm text-slate-500">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <h2 className="text-center text-3xl font-bold tracking-tight text-slate-900">
          What we stand for
        </h2>
        <div className="mt-12 grid gap-6 md:grid-cols-2">
          {VALUES.map((value) => (
            <div key={value.title} className="flex gap-5 rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                <value.icon className="h-6 w-6" />
              </span>
              <div>
                <h3 className="text-base font-semibold text-slate-900">{value.title}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-500">{value.description}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-16 rounded-2xl bg-gradient-to-br from-brand-700 to-violet-700 p-10 text-center">
          <h2 className="text-2xl font-bold text-white">Let&apos;s grow your rankings together</h2>
          <p className="mx-auto mt-2 max-w-md text-brand-100">
            Browse our services or talk to the team about a custom campaign.
          </p>
          <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <ButtonLink href="/services" variant="white">
              Browse SEO Services <ArrowRight className="h-4 w-4" />
            </ButtonLink>
            <ButtonLink
              href="/contact"
              variant="outline"
              className="border-white/30 bg-transparent text-white hover:bg-white/10 hover:border-white/50"
            >
              Contact us
            </ButtonLink>
          </div>
        </div>
      </section>
    </div>
  );
}
