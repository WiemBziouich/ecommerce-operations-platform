import Link from "next/link";
import { ArrowRight, CircleAlert, Clock3, PackageCheck } from "lucide-react";
import { mockOrders } from "@/data/mock/orders";
import { formatMoney, getPaymentStatus, getShipmentStatus } from "@/features/orders/formatters";
import { StatusBadge } from "@/components/ui/status-badge";

export default function OverviewPage() {
  const needsConfirmation = mockOrders.filter(
    (order) => order.status === "needs_confirmation",
  ).length;
  const unpaid = mockOrders.filter(
    (order) => !["paid", "refunded"].includes(getPaymentStatus(order)),
  ).length;
  const exceptions = mockOrders.filter((order) =>
    ["failed", "returned"].includes(getShipmentStatus(order)),
  ).length;

  return (
    <div className="space-y-7">
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="mb-2 text-xs font-semibold text-blue-700">Sunday, 20 December 2026</p>
          <h1 className="text-[27px] font-semibold tracking-tight text-slate-900">Good morning, Amira</h1>
          <p className="mt-1 text-sm text-slate-500">Here’s what’s happening with your store today.</p>
        </div>
        <Link href="/orders" className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700">
          View orders <ArrowRight size={15} />
        </Link>
      </header>

      <section aria-label="Today's attention items" className="grid gap-3 sm:grid-cols-3">
        <OverviewMetric icon={Clock3} label="Needs confirmation" value={needsConfirmation} tone="amber" />
        <OverviewMetric icon={CircleAlert} label="Unpaid orders" value={unpaid} tone="blue" />
        <OverviewMetric icon={PackageCheck} label="Delivery exceptions" value={exceptions} tone="rose" />
      </section>

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">Recent orders</h2>
            <p className="mt-0.5 text-xs text-slate-500">Latest activity across your sales channels</p>
          </div>
          <Link href="/orders" className="text-xs font-semibold text-blue-700 hover:text-blue-800">All orders</Link>
        </div>
        <div className="divide-y divide-slate-100">
          {mockOrders.slice(0, 5).map((order) => (
            <Link key={order.id} href={`/orders/${order.id}`} className="flex items-center gap-3 px-5 py-3.5 transition hover:bg-slate-50">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-xs font-semibold text-slate-600">
                {order.customer.name.split(" ").map((part) => part[0]).slice(0, 2).join("")}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium text-slate-800">{order.customer.name}</span>
                <span className="mt-0.5 block text-xs text-slate-500">{order.reference} · {order.channel}</span>
              </span>
              <span className="hidden sm:block"><StatusBadge compact status={order.status} /></span>
              <span className="text-right">
                <span className="block text-sm font-semibold text-slate-800">{formatMoney(order.total)}</span>
                <span className="mt-0.5 block text-[11px] text-slate-500">{getPaymentStatus(order).replace("_", " ")}</span>
              </span>
            </Link>
          ))}
        </div>
      </section>
      <p className="text-center text-[11px] text-slate-400">Sample workspace · fictional demo data</p>
    </div>
  );
}

function OverviewMetric({
  icon: Icon,
  label,
  value,
  tone,
}: {
  icon: typeof Clock3;
  label: string;
  value: number;
  tone: "amber" | "blue" | "rose";
}) {
  const tones = {
    amber: "bg-amber-50 text-amber-700",
    blue: "bg-blue-50 text-blue-700",
    rose: "bg-rose-50 text-rose-700",
  };
  return (
    <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-4">
      <span className={`flex h-9 w-9 items-center justify-center rounded-lg ${tones[tone]}`}>
        <Icon size={17} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-xl font-semibold tracking-tight text-slate-900">{value}</span>
        <span className="block truncate text-xs text-slate-500">{label}</span>
      </span>
    </div>
  );
}
