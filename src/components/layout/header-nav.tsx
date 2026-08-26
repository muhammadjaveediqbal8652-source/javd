"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

export type NavLink = { label: string; href: string };

const SERVICE_LINKS: NavLink[] = [
  { label: "All SEO Services", href: "/services" },
  { label: "Guest Posts", href: "/guest-posts" },
  { label: "Backlinks", href: "/backlinks" },
  { label: "Niche Edits", href: "/niche-edits" },
  { label: "Link Insertions", href: "/link-insertions" },
  { label: "SEO Packages", href: "/seo-packages" },
];

const MAIN_LINKS: NavLink[] = [
  { label: "Pricing", href: "/pricing" },
  { label: "About", href: "/about" },
  { label: "FAQ", href: "/faq" },
  { label: "Contact", href: "/contact" },
];

export function DesktopNav() {
  const pathname = usePathname();
  const [servicesOpen, setServicesOpen] = useState(false);

  return (
    <nav className="hidden items-center gap-1 lg:flex" aria-label="Main navigation">
      <div
        className="relative"
        onMouseEnter={() => setServicesOpen(true)}
        onMouseLeave={() => setServicesOpen(false)}
      >
        <button
          className={cn(
            "flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
            pathname.startsWith("/services") ||
              SERVICE_LINKS.some((l) => pathname.startsWith(l.href) && l.href !== "/services")
              ? "text-brand-700"
              : "text-slate-600 hover:text-slate-900"
          )}
          aria-expanded={servicesOpen}
          onClick={() => setServicesOpen((v) => !v)}
        >
          Services <ChevronDown className="h-4 w-4" />
        </button>
        {servicesOpen && (
          <div className="absolute left-0 top-full z-50 w-56 rounded-xl border border-slate-200 bg-white p-2 shadow-lg">
            {SERVICE_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="block rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                onClick={() => setServicesOpen(false)}
              >
                {link.label}
              </Link>
            ))}
          </div>
        )}
      </div>
      {MAIN_LINKS.map((link) => (
        <Link
          key={link.href}
          href={link.href}
          className={cn(
            "rounded-lg px-3 py-2 text-sm font-medium transition-colors",
            pathname === link.href ? "text-brand-700" : "text-slate-600 hover:text-slate-900"
          )}
        >
          {link.label}
        </Link>
      ))}
    </nav>
  );
}

export function MobileNav({ isLoggedIn, isAdmin }: { isLoggedIn: boolean; isAdmin: boolean }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="lg:hidden">
      <button
        onClick={() => setOpen((v) => !v)}
        className="rounded-lg p-2 text-slate-600 hover:bg-slate-100"
        aria-label={open ? "Close menu" : "Open menu"}
        aria-expanded={open}
      >
        {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
      </button>
      {open && (
        <div className="absolute inset-x-0 top-16 z-50 border-b border-slate-200 bg-white shadow-lg">
          <nav className="mx-auto max-w-7xl space-y-1 px-4 py-4" aria-label="Mobile navigation">
            {[...SERVICE_LINKS, ...MAIN_LINKS].map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="block rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
                onClick={() => setOpen(false)}
              >
                {link.label}
              </Link>
            ))}
            <div className="border-t border-slate-100 pt-3">
              {isLoggedIn ? (
                <Link
                  href={isAdmin ? "/admin" : "/dashboard"}
                  className="block rounded-lg bg-brand-600 px-3 py-2.5 text-center text-sm font-semibold text-white"
                  onClick={() => setOpen(false)}
                >
                  {isAdmin ? "Admin Panel" : "My Dashboard"}
                </Link>
              ) : (
                <div className="flex gap-2">
                  <Link
                    href="/login"
                    className="flex-1 rounded-lg border border-slate-300 px-3 py-2.5 text-center text-sm font-semibold text-slate-700"
                    onClick={() => setOpen(false)}
                  >
                    Log in
                  </Link>
                  <Link
                    href="/register"
                    className="flex-1 rounded-lg bg-brand-600 px-3 py-2.5 text-center text-sm font-semibold text-white"
                    onClick={() => setOpen(false)}
                  >
                    Sign up
                  </Link>
                </div>
              )}
            </div>
          </nav>
        </div>
      )}
    </div>
  );
}
