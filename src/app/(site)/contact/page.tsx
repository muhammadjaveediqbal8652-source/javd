import type { Metadata } from "next";
import { Mail, MessageSquare, Clock3 } from "lucide-react";
import { canonicalUrl } from "@/lib/seo";
import { getSettings } from "@/lib/services/settings.service";
import { ContactForm } from "@/components/forms/contact-form";

export const metadata: Metadata = {
  title: "Contact Us — Talk to Our SEO Team",
  description:
    "Questions about guest posts, backlinks or custom campaigns? Contact our team — we usually reply within a few hours.",
  alternates: { canonical: canonicalUrl("/contact") },
};

export default async function ContactPage() {
  const settings = await getSettings();

  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="grid gap-12 lg:grid-cols-[1fr_1.4fr]">
        <div>
          <h1 className="text-4xl font-bold tracking-tight text-slate-900">Get in touch</h1>
          <p className="mt-4 text-lg text-slate-500">
            Whether you need help picking the right service or want a custom agency plan, we&apos;re
            here to help.
          </p>

          <dl className="mt-10 space-y-6">
            <div className="flex gap-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                <Mail className="h-5 w-5" />
              </span>
              <div>
                <dt className="text-sm font-semibold text-slate-900">Email us</dt>
                <dd className="mt-0.5 text-sm text-slate-500">{settings.contact_email}</dd>
              </div>
            </div>
            <div className="flex gap-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                <Clock3 className="h-5 w-5" />
              </span>
              <div>
                <dt className="text-sm font-semibold text-slate-900">Response time</dt>
                <dd className="mt-0.5 text-sm text-slate-500">
                  Usually within a few hours, Monday–Friday.
                </dd>
              </div>
            </div>
            <div className="flex gap-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                <MessageSquare className="h-5 w-5" />
              </span>
              <div>
                <dt className="text-sm font-semibold text-slate-900">Existing orders</dt>
                <dd className="mt-0.5 text-sm text-slate-500">
                  Track order status anytime from your customer dashboard.
                </dd>
              </div>
            </div>
          </dl>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <ContactForm />
        </div>
      </div>
    </div>
  );
}
