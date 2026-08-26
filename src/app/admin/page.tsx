import type { Metadata } from "next";
import Link from "next/link";
import {
  Wallet,
  TrendingUp,
  ShoppingBag,
  Clock4,
  CheckCircle2,
  Users,
} from "lucide-react";
import {
  getAdminStats,
  getRevenueChart,
  getOrdersChart,
  getCustomersChart,
  getBestSellingProducts,
} from "@/lib/services/stats.service";
import { db } from "@/lib/db";
import { formatMoney, effectivePrice } from "@/lib/money";
import { StatCard } from "@/components/dashboard/stat-card";
import { RevenueAreaChart, CountBarChart } from "@/components/admin/charts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { OrderStatusBadge } from "@/components/ui/badge";
import { formatDate } from "@/lib/utils";

export const metadata: Metadata = { title: "Admin Dashboard", robots: { index: false } };

export default async function AdminDashboardPage() {
  const [stats, revenueChart, ordersChart, customersChart, bestSellers, recentOrders] =
    await Promise.all([
      getAdminStats(),
      getRevenueChart(30),
      getOrdersChart(30),
      getCustomersChart(30),
      getBestSellingProducts(5),
      db.order.findMany({
        include: { user: { select: { name: true } }, items: true },
        orderBy: { createdAt: "desc" },
        take: 6,
      }),
    ]);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Dashboard</h1>
        <p className="mt-1 text-sm text-slate-500">Store performance at a glance.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard label="Total Revenue" value={formatMoney(stats.totalRevenue)} icon={Wallet} accent="brand" />
        <StatCard label="Today's Revenue" value={formatMoney(stats.todayRevenue)} icon={TrendingUp} accent="green" />
        <StatCard label="Total Orders" value={String(stats.totalOrders)} icon={ShoppingBag} accent="sky" />
        <StatCard label="Pending Orders" value={String(stats.pendingOrders)} icon={Clock4} accent="amber" />
        <StatCard label="Completed Orders" value={String(stats.completedOrders)} icon={CheckCircle2} accent="green" />
        <StatCard label="Total Customers" value={String(stats.totalCustomers)} icon={Users} accent="violet" />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Revenue — last 30 days</CardTitle>
        </CardHeader>
        <CardContent>
          <RevenueAreaChart data={revenueChart} />
        </CardContent>
      </Card>

      <div className="grid gap-6 xl:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Orders — last 30 days</CardTitle>
          </CardHeader>
          <CardContent>
            <CountBarChart data={ordersChart} label="Orders" />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>New customers — last 30 days</CardTitle>
          </CardHeader>
          <CardContent>
            <CountBarChart data={customersChart} label="Customers" color="#8b5cf6" />
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Best-selling products</CardTitle>
          </CardHeader>
          <CardContent className="px-0 py-0">
            {bestSellers.length === 0 ? (
              <p className="px-6 py-8 text-center text-sm text-slate-500">
                Sales data will appear here after your first paid orders.
              </p>
            ) : (
              <ul className="divide-y divide-slate-100">
                {bestSellers.map((product, i) => (
                  <li key={product.id} className="flex items-center gap-4 px-6 py-3.5">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-xs font-bold text-brand-700">
                      {i + 1}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-slate-900">{product.name}</p>
                      <p className="text-xs text-slate-500">
                        {formatMoney(effectivePrice(product))} · {product.salesCount} sold
                      </p>
                    </div>
                    <Link
                      href={`/admin/products/${product.id}/edit`}
                      className="text-sm font-semibold text-brand-600 hover:text-brand-700"
                    >
                      Edit
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex items-center justify-between">
            <CardTitle>Recent orders</CardTitle>
            <Link href="/admin/orders" className="text-sm font-semibold text-brand-600 hover:text-brand-700">
              View all →
            </Link>
          </CardHeader>
          <CardContent className="px-0 py-0">
            {recentOrders.length === 0 ? (
              <p className="px-6 py-8 text-center text-sm text-slate-500">No orders yet.</p>
            ) : (
              <ul className="divide-y divide-slate-100">
                {recentOrders.map((order) => (
                  <li key={order.id} className="flex items-center gap-4 px-6 py-3.5">
                    <div className="min-w-0 flex-1">
                      <Link
                        href={`/admin/orders/${order.id}`}
                        className="font-mono text-xs font-semibold text-slate-900 hover:text-brand-700"
                      >
                        {order.orderNumber}
                      </Link>
                      <p className="truncate text-xs text-slate-500">
                        {order.user.name} · {formatDate(order.createdAt)}
                      </p>
                    </div>
                    <span className="text-sm font-semibold text-slate-900">
                      {formatMoney(order.total, order.currency)}
                    </span>
                    <OrderStatusBadge status={order.status} />
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
