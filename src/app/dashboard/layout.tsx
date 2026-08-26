import Link from "next/link";
import {
  LayoutDashboard,
  Package,
  Clock4,
  CheckCircle2,
  User,
  CreditCard,
  KeyRound,
  ShoppingCart,
} from "lucide-react";
import { requireUser } from "@/lib/auth/guards";
import { getSetting } from "@/lib/services/settings.service";
import { Logo } from "@/components/layout/logo";
import { SidebarNav, type SidebarItem } from "@/components/dashboard/sidebar-nav";
import { LogoutButton } from "@/components/dashboard/logout-button";

const NAV_ITEMS: SidebarItem[] = [
  { label: "Overview", href: "/dashboard", icon: LayoutDashboard, exact: true },
  { label: "My Orders", href: "/dashboard/orders", icon: Package },
  { label: "Pending Orders", href: "/dashboard/pending", icon: Clock4 },
  { label: "Completed Orders", href: "/dashboard/completed", icon: CheckCircle2 },
  { label: "Profile", href: "/dashboard/profile", icon: User },
  { label: "Billing Information", href: "/dashboard/billing", icon: CreditCard },
  { label: "Change Password", href: "/dashboard/password", icon: KeyRound },
];

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser("/dashboard");
  const siteName = await getSetting("site_name");

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Logo siteName={siteName} />
          <div className="flex items-center gap-4">
            <Link
              href="/services"
              className="hidden items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-brand-700 sm:flex"
            >
              <ShoppingCart className="h-4 w-4" /> Shop services
            </Link>
            <span className="hidden text-sm text-slate-400 sm:inline">|</span>
            <span className="max-w-40 truncate text-sm font-medium text-slate-700">{user.name}</span>
          </div>
        </div>
      </header>

      <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-8 px-4 py-8 sm:px-6 lg:flex-row lg:px-8">
        <aside className="lg:w-60 lg:shrink-0">
          <SidebarNav items={NAV_ITEMS} />
          <div className="hidden border-t border-slate-200 pt-2 mt-2 lg:block">
            <LogoutButton />
          </div>
        </aside>
        <main className="min-w-0 flex-1">{children}</main>
      </div>
    </div>
  );
}
