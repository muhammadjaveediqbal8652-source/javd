import "server-only";
import { db } from "@/lib/db";

/** Admin dashboard statistics and chart data. */

export async function getAdminStats() {
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);

  const [revenueAgg, todayRevenueAgg, totalOrders, pendingOrders, completedOrders, totalCustomers] =
    await Promise.all([
      db.order.aggregate({ _sum: { total: true }, where: { paymentStatus: "COMPLETED" } }),
      db.order.aggregate({
        _sum: { total: true },
        where: { paymentStatus: "COMPLETED", paidAt: { gte: startOfToday } },
      }),
      db.order.count(),
      db.order.count({ where: { status: { in: ["PAYMENT_PENDING", "PAID", "PROCESSING", "IN_REVIEW"] } } }),
      db.order.count({ where: { status: "COMPLETED" } }),
      db.user.count({ where: { role: "CUSTOMER" } }),
    ]);

  return {
    totalRevenue: revenueAgg._sum.total ?? 0,
    todayRevenue: todayRevenueAgg._sum.total ?? 0,
    totalOrders,
    pendingOrders,
    completedOrders,
    totalCustomers,
  };
}

export type ChartPoint = { label: string; value: number };

function lastNDays(n: number): Date[] {
  const days: Date[] = [];
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() - i);
    days.push(d);
  }
  return days;
}

function dayLabel(d: Date): string {
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

export async function getRevenueChart(days = 30): Promise<ChartPoint[]> {
  const since = lastNDays(days)[0];
  const orders = await db.order.findMany({
    where: { paymentStatus: "COMPLETED", paidAt: { gte: since } },
    select: { paidAt: true, total: true },
  });
  return lastNDays(days).map((day) => {
    const next = new Date(day);
    next.setDate(next.getDate() + 1);
    const value = orders
      .filter((o) => o.paidAt && o.paidAt >= day && o.paidAt < next)
      .reduce((s, o) => s + o.total, 0);
    return { label: dayLabel(day), value: value / 100 };
  });
}

export async function getOrdersChart(days = 30): Promise<ChartPoint[]> {
  const since = lastNDays(days)[0];
  const orders = await db.order.findMany({
    where: { createdAt: { gte: since } },
    select: { createdAt: true },
  });
  return lastNDays(days).map((day) => {
    const next = new Date(day);
    next.setDate(next.getDate() + 1);
    return {
      label: dayLabel(day),
      value: orders.filter((o) => o.createdAt >= day && o.createdAt < next).length,
    };
  });
}

export async function getCustomersChart(days = 30): Promise<ChartPoint[]> {
  const since = lastNDays(days)[0];
  const users = await db.user.findMany({
    where: { role: "CUSTOMER", createdAt: { gte: since } },
    select: { createdAt: true },
  });
  return lastNDays(days).map((day) => {
    const next = new Date(day);
    next.setDate(next.getDate() + 1);
    return {
      label: dayLabel(day),
      value: users.filter((u) => u.createdAt >= day && u.createdAt < next).length,
    };
  });
}

export async function getBestSellingProducts(limit = 5) {
  return db.product.findMany({
    where: { salesCount: { gt: 0 } },
    orderBy: { salesCount: "desc" },
    take: limit,
    select: { id: true, name: true, slug: true, salesCount: true, price: true, salePrice: true },
  });
}
