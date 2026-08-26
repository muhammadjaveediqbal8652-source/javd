"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Package,
  Clock4,
  CheckCircle2,
  User,
  CreditCard,
  KeyRound,
  ShoppingBag,
  Users,
  FolderTree,
  TicketPercent,
  Star,
  Settings,
  Mail,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Icon names are serializable strings so Server Components can pass the
 * nav config to this Client Component without crossing the function-prop boundary.
 */
const ICONS: Record<string, LucideIcon> = {
  LayoutDashboard,
  Package,
  Clock4,
  CheckCircle2,
  User,
  CreditCard,
  KeyRound,
  ShoppingBag,
  Users,
  FolderTree,
  TicketPercent,
  Star,
  Settings,
  Mail,
};

export type SidebarItem = {
  label: string;
  href: string;
  /** Key into the ICONS map — must be a string, never a component reference. */
  icon: keyof typeof ICONS;
  exact?: boolean;
};

export function SidebarNav({ items }: { items: SidebarItem[] }) {
  const pathname = usePathname();

  return (
    <nav
      className="flex gap-1 overflow-x-auto pb-2 lg:flex-col lg:overflow-visible lg:pb-0"
      aria-label="Dashboard navigation"
    >
      {items.map((item) => {
        const active = item.exact ? pathname === item.href : pathname.startsWith(item.href);
        const Icon = ICONS[item.icon] ?? Package;
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex shrink-0 items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors",
              active
                ? "bg-brand-600 text-white shadow-sm"
                : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
            )}
          >
            <Icon className="h-4 w-4 shrink-0" />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
