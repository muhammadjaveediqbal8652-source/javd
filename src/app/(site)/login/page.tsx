import type { Metadata } from "next";
import { canonicalUrl } from "@/lib/seo";
import { LoginForm } from "@/components/forms/auth-forms";

export const metadata: Metadata = {
  title: "Log In",
  description: "Log in to your account to manage orders and track your SEO campaigns.",
  alternates: { canonical: canonicalUrl("/login") },
  robots: { index: false },
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const { next } = await searchParams;

  return (
    <div className="mx-auto flex max-w-md flex-col px-4 py-16 sm:px-6">
      <div className="text-center">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">Welcome back</h1>
        <p className="mt-2 text-sm text-slate-500">Log in to manage your orders and campaigns.</p>
      </div>
      <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <LoginForm next={next} />
      </div>
    </div>
  );
}
