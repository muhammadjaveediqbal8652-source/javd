import type { Metadata } from "next";
import Link from "next/link";
import { Users } from "lucide-react";
import { db } from "@/lib/db";
import type { Prisma } from "@prisma/client";
import { formatMoney } from "@/lib/money";
import { formatDate } from "@/lib/utils";
import { EmptyState } from "@/components/ui/empty-state";

export const metadata: Metadata = { title: "Customers — Admin", robots: { index: false } };

export default async function AdminCustomersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;
  const where: Prisma.UserWhereInput = { role: "CUSTOMER" };
  if (q) {
    where.OR = [
      { name: { contains: q, mode: "insensitive" } },
      { email: { contains: q, mode: "insensitive" } },
    ];
  }

  const customers = await db.user.findMany({
    where,
    include: {
      orders: { select: { total: true, paymentStatus: true } },
      _count: { select: { orders: true } },
    },
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Customers</h1>
        <p className="mt-1 text-sm text-slate-500">Your customer base and their order history.</p>
      </div>

      <form action="/admin/customers" method="GET">
        <input
          type="search"
          name="q"
          defaultValue={q}
          placeholder="Search by name or email…"
          className="w-full max-w-md rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm shadow-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
        />
      </form>

      {customers.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No customers found"
          description={q ? "Try a different search." : "Customer accounts will appear here after registration."}
        />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-100 bg-slate-50/60 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-5 py-3.5 font-semibold">Customer</th>
                  <th className="px-5 py-3.5 font-semibold">Orders</th>
                  <th className="px-5 py-3.5 font-semibold">Total spent</th>
                  <th className="px-5 py-3.5 font-semibold">Joined</th>
                  <th className="px-5 py-3.5" />
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {customers.map((customer) => {
                  const spent = customer.orders
                    .filter((o) => o.paymentStatus === "COMPLETED")
                    .reduce((sum, o) => sum + o.total, 0);
                  return (
                    <tr key={customer.id} className="transition-colors hover:bg-slate-50/60">
                      <td className="px-5 py-4">
                        <p className="font-semibold text-slate-900">{customer.name}</p>
                        <p className="text-xs text-slate-500">{customer.email}</p>
                      </td>
                      <td className="px-5 py-4 text-slate-600">{customer._count.orders}</td>
                      <td className="px-5 py-4 font-semibold text-slate-900">{formatMoney(spent)}</td>
                      <td className="whitespace-nowrap px-5 py-4 text-slate-500">
                        {formatDate(customer.createdAt)}
                      </td>
                      <td className="px-5 py-4 text-right">
                        <Link
                          href={`/admin/customers/${customer.id}`}
                          className="text-sm font-semibold text-brand-600 hover:text-brand-700"
                        >
                          View
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
