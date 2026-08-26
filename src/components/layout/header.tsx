import Link from "next/link";
import { ShoppingCart, LayoutDashboard, LogIn } from "lucide-react";
import { getCurrentUser } from "@/lib/auth/session";
import { readCart } from "@/lib/cart";
import { getSetting } from "@/lib/services/settings.service";
import { Logo } from "@/components/layout/logo";
import { DesktopNav, MobileNav } from "@/components/layout/header-nav";
import { ButtonLink } from "@/components/ui/button";

export async function SiteHeader() {
  const [user, cart, siteName] = await Promise.all([
    getCurrentUser(),
    readCart(),
    getSetting("site_name"),
  ]);
  const cartCount = cart.reduce((sum, line) => sum + line.quantity, 0);

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-8">
          <Logo siteName={siteName} />
          <DesktopNav />
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/cart"
            className="relative rounded-lg p-2 text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900"
            aria-label={`Cart, ${cartCount} items`}
          >
            <ShoppingCart className="h-5 w-5" />
            {cartCount > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-brand-600 px-1 text-[11px] font-bold text-white">
                {cartCount > 99 ? "99+" : cartCount}
              </span>
            )}
          </Link>

          <div className="hidden items-center gap-2 lg:flex">
            {user ? (
              <ButtonLink
                href={user.role === "ADMIN" ? "/admin" : "/dashboard"}
                variant="outline"
                size="sm"
              >
                <LayoutDashboard className="h-4 w-4" />
                {user.role === "ADMIN" ? "Admin" : "Dashboard"}
              </ButtonLink>
            ) : (
              <>
                <ButtonLink href="/login" variant="ghost" size="sm">
                  <LogIn className="h-4 w-4" /> Log in
                </ButtonLink>
                <ButtonLink href="/register" size="sm">
                  Get Started
                </ButtonLink>
              </>
            )}
          </div>

          <MobileNav isLoggedIn={Boolean(user)} isAdmin={user?.role === "ADMIN"} />
        </div>
      </div>
    </header>
  );
}
