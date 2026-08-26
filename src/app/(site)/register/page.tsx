import type { Metadata } from "next";
import { ShieldCheck, PackageCheck, Clock3 } from "lucide-react";
import { canonicalUrl } from "@/lib/seo";
import { RegisterForm } from "@/components/forms/auth-forms";

export const metadata: Metadata = {
  title: "Create Account",
  description: "Create a free account to order SEO services and track your campaigns.",
  alternates: { canonical: canonicalUrl("/register") },
  robots: { index: false },
};

const PERKS = [
  { icon: PackageCheck, text: "Track every order in real time" },
  { icon: Clock3, text: "Faster checkout with saved billing details" },
  { icon: ShieldCheck, text: "Full delivery reports & link warranty claims" },
];

export default async function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const { next } = await searchParams;

  return (
    <div className="mx-auto flex max-w-md flex-col px-4 py-16 sm:px-6">
      <div className="text-center">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">Create your account</h1>
        <p className="mt-2 text-sm text-slate-500">
          Free to join — order in minutes and track everything from one dashboard.
        </p>
      </div>
      <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <RegisterForm next={next} />
      </div>
      <ul className="mt-8 space-y-3">
        {PERKS.map((perk) => (
          <li key={perk.text} className="flex items-center gap-3 text-sm text-slate-600">
            <perk.icon className="h-4 w-4 shrink-0 text-brand-500" />
            {perk.text}
          </li>
        ))}
      </ul>
    </div>
  );
}
