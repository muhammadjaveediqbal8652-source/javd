import type { Metadata } from "next";
import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { canonicalUrl, faqSchema } from "@/lib/seo";
import { FAQ_ITEMS } from "@/lib/content/faq";
import { JsonLd } from "@/components/seo/json-ld";

export const metadata: Metadata = {
  title: "FAQ — Frequently Asked Questions",
  description:
    "Answers to common questions about our guest posts, backlinks, delivery times, warranties, payments and refunds.",
  alternates: { canonical: canonicalUrl("/faq") },
};

export default function FaqPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6 lg:px-8">
      <JsonLd data={faqSchema(FAQ_ITEMS)} />
      <div className="text-center">
        <h1 className="text-4xl font-bold tracking-tight text-slate-900">
          Frequently Asked Questions
        </h1>
        <p className="mt-4 text-lg text-slate-500">
          Everything you need to know about our services, delivery and payments.
        </p>
      </div>

      <div className="mt-12 space-y-3">
        {FAQ_ITEMS.map((item) => (
          <details key={item.question} className="group rounded-xl border border-slate-200 bg-white shadow-sm">
            <summary className="flex cursor-pointer items-center justify-between gap-3 px-5 py-4 text-sm font-semibold text-slate-900 [&::-webkit-details-marker]:hidden">
              {item.question}
              <ChevronDown className="h-4 w-4 shrink-0 text-slate-400 transition-transform group-open:rotate-180" />
            </summary>
            <p className="border-t border-slate-100 px-5 py-4 text-sm leading-6 text-slate-600">
              {item.answer}
            </p>
          </details>
        ))}
      </div>

      <div className="mt-12 rounded-2xl bg-slate-50 p-8 text-center ring-1 ring-slate-200">
        <h2 className="text-lg font-semibold text-slate-900">Still have questions?</h2>
        <p className="mt-1 text-sm text-slate-500">
          Our support team typically replies within a few hours.
        </p>
        <Link
          href="/contact"
          className="mt-4 inline-flex rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"
        >
          Contact support
        </Link>
      </div>
    </div>
  );
}
