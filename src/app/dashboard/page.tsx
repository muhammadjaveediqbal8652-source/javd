import type { Metadata } from "next";
import { Package, Clock4, CheckCircle2, Wallet, Bell } from "lucide-react";
import Link from "next/link";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth/guards";
import { getCustomerStats } from "@/lib/services/order.service";
import { formatMoney } from "@/lib/money";
import { formatDateTime } from "@/lib/utils";
import { StatCard } from "@/components/dashboard/stat-card";
import { OrderTable } from "@/components/dashboard/order-table";

export const metadata: Metadata = { title: "Dashboard", robots: { index: false } };

export default async function DashboardOverviewPage() {
  const user = await requireUser("/dashboard");
  const [stats, recentOrders, notifications] = await Promise.all([
    getCustomerStats(user.id),
    db.order.findMany({
      where: { userId: user.id },
      include: { items: true },
      orderBy: { createdAt: "desc" },
      take: 5,
    }),
    db.notification.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      take: 5,
    }),
  ]);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Welcome back, {user.name.split(" ")[0]}!
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Here&apos;s an overview of your orders and campaigns.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total Orders" value={String(stats.totalOrders)} icon={Package} accent="brand" />
        <StatCard label="Pending Orders" value={String(stats.pendingOrders)} icon={Clock4} accent="amber" />
        <StatCard label="Completed Orders" value={String(stats.completedOrders)} icon={CheckCircle2} accent="green" />
        <StatCard label="Total Spent" value={formatMoney(stats.totalSpent)} icon={Wallet} accent="violet" />
      </div>

      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate-900">Recent Orders</h2>
          <Link href="/dashboard/orders" className="text-sm font-semibold text-brand-600 hover:text-brand-700">
            View all →
          </Link>
        </div>
        <OrderTable orders={recentOrders} />
      </section>

      {notifications.length > 0 && (
        <section>
          <h2 className="mb-4 text-lg font-semibold text-slate-900">Recent Activity</h2>
          <div className="divide-y divide-slate-100 rounded-2xl border border-slate-200 bg-white shadow-sm">
            {notifications.map((notification) => (
              <div key={notification.id} className="flex items-start gap-3 px-5 py-4">
                <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
                  <Bell className="h-4 w-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-slate-900">{notification.title}</p>
                  <p className="mt-0.5 text-sm text-slate-500">{notification.body}</p>
                  <p className="mt-1 text-xs text-slate-400">{formatDateTime(notification.createdAt)}</p>
                </div>
                {notification.link && (
                  <Link
                    href={notification.link}
                    className="shrink-0 text-sm font-semibold text-brand-600 hover:text-brand-700"
                  >
                    View
                  </Link>
                )}
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
