import Link from "next/link";
import {
  LayoutDashboard,
  Package,
  ShoppingBag,
  Users,
  FolderTree,
  CreditCard,
  TicketPercent,
  Star,
  Settings,
  Mail,
  ExternalLink,
} from "lucide-react";
import { requireAdmin } from "@/lib/auth/guards";
import { getSetting } from "@/lib/services/settings.service";
import { Logo } from "@/components/layout/logo";
import { SidebarNav, type SidebarItem } from "@/components/dashboard/sidebar-nav";
import { LogoutButton } from "@/components/dashboard/logout-button";

const NAV_ITEMS: SidebarItem[] = [
  { label: "Dashboard", href: "/admin", icon: LayoutDashboard, exact: true },
  { label: "Orders", href: "/admin/orders", icon: ShoppingBag },
  { label: "Products", href: "/admin/products", icon: Package },
  { label: "Customers", href: "/admin/customers", icon: Users },
  { label: "Categories", href: "/admin/categories", icon: FolderTree },
  { label: "Payments", href: "/admin/payments", icon: CreditCard },
  { label: "Coupons", href: "/admin/coupons", icon: TicketPercent },
  { label: "Reviews", href: "/admin/reviews", icon: Star },
  { label: "Settings", href: "/admin/settings", icon: Settings },
  { label: "Email Templates", href: "/admin/email-templates", icon: Mail },
];

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const admin = await requireAdmin();
  const siteName = await getSetting("site_name");

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-16 max-w-[1600px] items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <Logo siteName={siteName} />
            <span className="rounded-full bg-slate-900 px-2.5 py-0.5 text-xs font-semibold text-white">
              Admin
            </span>
          </div>
          <div className="flex items-center gap-4">
            <Link
              href="/"
              className="flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-brand-700"
            >
              <ExternalLink className="h-4 w-4" /> <span className="hidden sm:inline">View store</span>
            </Link>
            <span className="hidden text-sm text-slate-400 sm:inline">|</span>
            <span className="max-w-40 truncate text-sm font-medium text-slate-700">{admin.name}</span>
          </div>
        </div>
      </header>

      <div className="mx-auto flex w-full max-w-[1600px] flex-1 flex-col gap-8 px-4 py-8 sm:px-6 lg:flex-row lg:px-8">
        <aside className="lg:w-60 lg:shrink-0">
          <SidebarNav items={NAV_ITEMS} />
          <div className="mt-2 hidden border-t border-slate-200 pt-2 lg:block">
            <LogoutButton />
          </div>
        </aside>
        <main className="min-w-0 flex-1">{children}</main>
      </div>
    </div>
  );
}
