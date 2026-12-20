import type { Metadata } from "next";
import Link from "next/link";
import { Search, UsersRound } from "lucide-react";
import { mockOrders } from "@/data/mock/orders";
import { getCustomerSummaries } from "@/domain/customers";
import { formatDate, formatMoney } from "@/features/orders/formatters";

export const metadata: Metadata = {
  title: "Customers",
};

export default function CustomersPage() {
  const customers = getCustomerSummaries(mockOrders);

  return (
    <div className="space-y-6">
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="mb-2 text-xs font-semibold text-blue-700">Workspace</p>
          <h1 className="text-[27px] font-semibold tracking-tight text-slate-900">Customers</h1>
          <p className="mt-1 text-sm text-slate-500">A clear view of customer relationships and order history.</p>
        </div>
        <div className="flex h-10 items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 text-slate-400 sm:w-72">
          <Search size={16} />
          <span className="text-xs">Customer search is a preview</span>
        </div>
      </header>

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="flex items-center gap-3 border-b border-slate-100 px-5 py-4">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-blue-700"><UsersRound size={17} /></span>
          <div>
            <h2 className="text-sm font-semibold text-slate-900">Customer directory</h2>
            <p className="mt-0.5 text-xs text-slate-500">{customers.length} customers in this sample workspace</p>
          </div>
        </div>
        <div className="divide-y divide-slate-100">
          {customers.map((customer) => {
            const relatedOrder = mockOrders.find((order) => order.customer.id === customer.id);
            return (
              <div key={customer.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-5 py-3.5">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-100 text-[11px] font-semibold text-slate-600">
                  {customer.name.split(" ").map((part) => part[0]).slice(0, 2).join("")}
                </span>
                <div className="min-w-[155px] flex-1">
                  <p className="text-sm font-medium text-slate-800">{customer.name}</p>
                  <p className="mt-0.5 text-xs text-slate-500">{customer.phone} · {customer.city}</p>
                </div>
                <div className="w-24 text-right">
                  <p className="text-sm font-medium text-slate-700">{customer.orderCount}</p>
                  <p className="text-[11px] text-slate-500">orders</p>
                </div>
                <div className="hidden w-32 text-right sm:block">
                  <p className="text-sm font-medium text-slate-700">{formatMoney({ amount: customer.lifetimeValue, currency: customer.currency })}</p>
                  <p className="text-[11px] text-slate-500">order value</p>
                </div>
                <div className="hidden w-28 text-right md:block">
                  <p className="text-xs text-slate-600">{formatDate(customer.lastOrderAt)}</p>
                  <p className="text-[11px] text-slate-500">last order</p>
                </div>
                {relatedOrder && (
                  <Link href={`/orders/${relatedOrder.id}`} className="rounded-md px-2.5 py-1.5 text-xs font-semibold text-blue-700 hover:bg-blue-50">
                    View order
                  </Link>
                )}
              </div>
            );
          })}
        </div>
      </section>
      <p className="text-center text-[11px] text-slate-400">Customer details are fictional sample data for this local prototype.</p>
    </div>
  );
}
