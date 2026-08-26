import Link from "next/link";
import { Twitter, Facebook, Linkedin, ShieldCheck, Lock, CreditCard } from "lucide-react";
import { getSettings } from "@/lib/services/settings.service";
import { Logo } from "@/components/layout/logo";

const FOOTER_COLUMNS = [
  {
    title: "Services",
    links: [
      { label: "SEO Services", href: "/services" },
      { label: "Guest Posts", href: "/guest-posts" },
      { label: "Backlinks", href: "/backlinks" },
      { label: "Niche Edits", href: "/niche-edits" },
      { label: "Link Insertions", href: "/link-insertions" },
      { label: "SEO Packages", href: "/seo-packages" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About Us", href: "/about" },
      { label: "Pricing", href: "/pricing" },
      { label: "FAQ", href: "/faq" },
      { label: "Contact", href: "/contact" },
    ],
  },
  {
    title: "Legal",
    links: [
      { label: "Privacy Policy", href: "/privacy-policy" },
      { label: "Terms & Conditions", href: "/terms" },
      { label: "Refund Policy", href: "/refund-policy" },
    ],
  },
];

export async function SiteFooter() {
  const settings = await getSettings();

  return (
    <footer className="border-t border-slate-200 bg-slate-50">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-5">
          <div className="lg:col-span-2">
            <Logo siteName={settings.site_name} />
            <p className="mt-4 max-w-sm text-sm leading-6 text-slate-500">{settings.footer_text}</p>
            <div className="mt-5 flex gap-3">
              {settings.social_twitter && (
                <a
                  href={settings.social_twitter}
                  className="rounded-lg bg-white p-2 text-slate-400 shadow-sm ring-1 ring-slate-200 transition-colors hover:text-brand-600"
                  aria-label="Twitter / X"
                  rel="noopener noreferrer"
                  target="_blank"
                >
                  <Twitter className="h-4 w-4" />
                </a>
              )}
              {settings.social_facebook && (
                <a
                  href={settings.social_facebook}
                  className="rounded-lg bg-white p-2 text-slate-400 shadow-sm ring-1 ring-slate-200 transition-colors hover:text-brand-600"
                  aria-label="Facebook"
                  rel="noopener noreferrer"
                  target="_blank"
                >
                  <Facebook className="h-4 w-4" />
                </a>
              )}
              {settings.social_linkedin && (
                <a
                  href={settings.social_linkedin}
                  className="rounded-lg bg-white p-2 text-slate-400 shadow-sm ring-1 ring-slate-200 transition-colors hover:text-brand-600"
                  aria-label="LinkedIn"
                  rel="noopener noreferrer"
                  target="_blank"
                >
                  <Linkedin className="h-4 w-4" />
                </a>
              )}
            </div>
          </div>

          {FOOTER_COLUMNS.map((column) => (
            <div key={column.title}>
              <h3 className="text-sm font-semibold text-slate-900">{column.title}</h3>
              <ul className="mt-4 space-y-2.5">
                {column.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-sm text-slate-500 transition-colors hover:text-brand-700"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-slate-200 pt-8 sm:flex-row">
          <p className="text-sm text-slate-500">
            © {new Date().getFullYear()} {settings.site_name}. All rights reserved.
          </p>
          <div className="flex items-center gap-5 text-xs text-slate-400">
            <span className="flex items-center gap-1.5">
              <Lock className="h-3.5 w-3.5" /> SSL Secured
            </span>
            <span className="flex items-center gap-1.5">
              <CreditCard className="h-3.5 w-3.5" /> Secure Payments by Paddle
            </span>
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5" /> Money-back Guarantee
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
