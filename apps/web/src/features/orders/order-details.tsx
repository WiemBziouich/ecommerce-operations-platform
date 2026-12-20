import Link from "next/link";
import {
  ArrowLeft,
  ArrowUpRight,
  CheckCircle2,
  Clock3,
  MapPin,
  Package,
  Phone,
  Truck,
  UserRound,
} from "lucide-react";
import type { Order } from "@/domain/orders";
import { StatusBadge } from "@/components/ui/status-badge";
import {
  formatDate,
  formatMoney,
  getPaymentStatus,
  getShipmentStatus,
} from "./formatters";
import { OrderNotes } from "./order-notes";

export function OrderDetails({ order }: { order: Order }) {
  const paymentStatus = getPaymentStatus(order);
  const shipmentStatus = getShipmentStatus(order);
  const activityItems = [
    ...order.activity.map((item) => ({
      id: item.id,
      title: item.title,
      description: item.description,
      actor: item.actor,
      occurredAt: item.occurredAt,
      kind: "activity" as const,
    })),
    ...order.shipments.flatMap((shipment) =>
      shipment.events.map((item) => ({
        id: item.id,
        title: item.label,
        description: `${shipment.provider} · ${item.description}`,
        actor: shipment.provider,
        occurredAt: item.occurredAt,
        kind: "shipment" as const,
      })),
    ),
  ].sort(
    (a, b) =>
      new Date(b.occurredAt).getTime() - new Date(a.occurredAt).getTime(),
  );

  return (
    <div className="space-y-5">
      <Link href="/orders" className="inline-flex items-center gap-1.5 rounded-md text-xs font-medium text-slate-500 hover:text-slate-900">
        <ArrowLeft size={14} /> Back to orders
      </Link>

      <header className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-white px-5 py-5 sm:flex-row sm:items-center sm:px-6">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <h1 className="text-[24px] font-semibold tracking-tight text-slate-900">{order.reference}</h1>
            <span className="rounded-md bg-slate-100 px-2 py-1 text-[10px] font-medium text-slate-600">{order.channel}</span>
          </div>
          <p className="mt-1.5 text-xs text-slate-500">Created {formatDate(order.createdAt, true)}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge status={order.status} />
          <span className="hidden h-5 w-px bg-slate-200 sm:block" />
          <StatusBadge status={paymentStatus} compact />
          <StatusBadge status={shipmentStatus} compact />
        </div>
      </header>

      {order.reviewFlags.length > 0 && (
        <section aria-label="Order review alerts" className="space-y-2">
          {order.reviewFlags.map((flag) => (
            <div key={flag.id} className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50/70 px-4 py-3">
              <span className="mt-0.5 text-amber-700"><Clock3 size={16} /></span>
              <div>
                <p className="text-xs font-semibold text-amber-900">{flag.label}</p>
                <p className="mt-1 text-xs leading-relaxed text-amber-800">{flag.description}</p>
              </div>
            </div>
          ))}
        </section>
      )}

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1.55fr)_minmax(330px,0.9fr)]">
        <div className="space-y-5">
          <section aria-labelledby="items-heading" className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
              <div>
                <h2 id="items-heading" className="text-sm font-semibold text-slate-900">Items</h2>
                <p className="mt-0.5 text-[11px] text-slate-500">{order.items.reduce((sum, item) => sum + item.quantity, 0)} units in this order</p>
              </div>
              <Package size={16} className="text-slate-400" />
            </div>
            <div className="divide-y divide-slate-100">
              {order.items.map((item) => (
                <div key={item.id} className="flex items-center gap-3 px-5 py-3.5">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-100 bg-slate-50 text-slate-400">
                    <Package size={17} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-medium text-slate-800">{item.name}</p>
                    <p className="mt-1 truncate text-[11px] text-slate-500">{item.variant ?? "Standard"} · SKU {item.sku}</p>
                  </div>
                  <span className="whitespace-nowrap text-[11px] text-slate-500">× {item.quantity}</span>
                  <span className="w-24 text-right text-xs font-medium tabular-nums text-slate-700">{formatMoney({ amount: item.unitPrice.amount * item.quantity, currency: item.unitPrice.currency })}</span>
                </div>
              ))}
            </div>
            <div className="border-t border-slate-100 bg-slate-50/50 px-5 py-4">
              <PriceLine label="Subtotal" amount={order.subtotal} />
              <PriceLine
                label="Discount"
                amount={{
                  amount: order.discount.amount === 0 ? 0 : -order.discount.amount,
                  currency: order.discount.currency,
                }}
                muted={order.discount.amount > 0}
              />
              <PriceLine label="Delivery" amount={order.deliveryFee} />
              <div className="mt-3 flex items-center justify-between border-t border-slate-200 pt-3">
                <span className="text-xs font-semibold text-slate-800">Order total</span>
                <span className="text-sm font-semibold tabular-nums text-slate-900">{formatMoney(order.total)}</span>
              </div>
              <p className="mt-1 text-right text-[10px] text-slate-400">Prices shown in {order.total.currency}</p>
            </div>
          </section>

          <section aria-labelledby="shipment-heading" className="rounded-xl border border-slate-200 bg-white">
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
              <div className="flex items-center gap-2.5">
                <Truck size={16} className="text-slate-500" />
                <div>
                  <h2 id="shipment-heading" className="text-sm font-semibold text-slate-900">Shipment</h2>
                  <p className="mt-0.5 text-[11px] text-slate-500">Delivery status is tracked separately from order status</p>
                </div>
              </div>
              <StatusBadge status={shipmentStatus} compact />
            </div>
            {order.shipments.length === 0 ? (
              <div className="px-5 py-5">
                <p className="text-xs font-medium text-slate-700">No shipment has been arranged</p>
                <p className="mt-1 text-xs text-slate-500">A delivery provider can be selected when this order is ready.</p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {order.shipments.map((shipment) => (
                  <div key={shipment.id} className="px-5 py-4">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <p className="text-xs font-semibold text-slate-800">{shipment.provider}</p>
                        <p className="mt-1 flex items-center gap-1 text-[11px] text-slate-500">
                          Tracking reference <span className="font-medium text-slate-700">{shipment.trackingReference}</span>
                        </p>
                      </div>
                      <span className="text-[10px] text-slate-400">Updated {formatDate(shipment.updatedAt, true)}</span>
                    </div>
                    <ol className="mt-4 space-y-3">
                      {shipment.events.map((item, index) => (
                        <li key={item.id} className="relative flex gap-3">
                          {index !== shipment.events.length - 1 && <span aria-hidden="true" className="absolute left-[5px] top-3 h-full w-px bg-slate-200" />}
                          <span className={`relative mt-0.5 flex h-3 w-3 shrink-0 items-center justify-center rounded-full ring-2 ring-white ${index === 0 ? "bg-blue-600" : "bg-slate-300"}`}>
                            {index === 0 && <span className="h-1 w-1 rounded-full bg-white" />}
                          </span>
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                              <p className="text-xs font-medium text-slate-700">{item.label}</p>
                              <time className="text-[10px] text-slate-400">{formatDate(item.occurredAt, true)}</time>
                            </div>
                            <p className="mt-0.5 text-[11px] leading-relaxed text-slate-500">{item.description}</p>
                          </div>
                        </li>
                      ))}
                    </ol>
                  </div>
                ))}
              </div>
            )}
          </section>

          <OrderNotes initialNotes={order.internalNotes} />
        </div>

        <aside className="space-y-5">
          <section aria-labelledby="customer-heading" className="rounded-xl border border-slate-200 bg-white">
            <div className="flex items-center gap-2.5 border-b border-slate-100 px-5 py-4">
              <UserRound size={16} className="text-slate-500" />
              <h2 id="customer-heading" className="text-sm font-semibold text-slate-900">Customer</h2>
              <Link href="/customers" className="ml-auto inline-flex items-center gap-1 text-[11px] font-medium text-blue-700 hover:text-blue-900">
                View customers <ArrowUpRight size={12} />
              </Link>
            </div>
            <div className="px-5 py-4">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-50 text-xs font-semibold text-blue-700">
                  {order.customer.name.split(" ").map((part) => part[0]).slice(0, 2).join("")}
                </span>
                <div>
                  <p className="text-sm font-semibold text-slate-800">{order.customer.name}</p>
                  <p className="mt-0.5 text-[11px] text-slate-500">Customer · sample workspace</p>
                </div>
              </div>
              <div className="mt-4 space-y-2.5 border-t border-slate-100 pt-4">
                <p className="flex items-center gap-2 text-xs text-slate-600"><Phone size={13} className="shrink-0 text-slate-400" />{order.customer.phone}</p>
                {order.customer.email && <p className="text-xs text-slate-600">{order.customer.email}</p>}
                <div className="flex items-start gap-2 text-xs leading-relaxed text-slate-600">
                  <MapPin size={13} className="mt-0.5 shrink-0 text-slate-400" />
                  <span>{order.customer.address.recipient}<br />{order.customer.address.street}<br />{order.customer.address.city}, {order.customer.address.region}, Tunisia</span>
                </div>
              </div>
            </div>
          </section>

          <section aria-labelledby="payment-heading" className="rounded-xl border border-slate-200 bg-white">
            <div className="flex items-center gap-2.5 border-b border-slate-100 px-5 py-4">
              <CheckCircle2 size={16} className="text-slate-500" />
              <h2 id="payment-heading" className="text-sm font-semibold text-slate-900">Payment</h2>
              <span className="ml-auto"><StatusBadge status={paymentStatus} compact /></span>
            </div>
            <div className="space-y-3 px-5 py-4">
              {order.payments.length === 0 ? (
                <p className="text-xs text-slate-500">No payment record is available.</p>
              ) : (
                order.payments.map((payment) => (
                  <div key={payment.id} className="space-y-3">
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-xs text-slate-500">Method</span>
                      <span className="text-right text-xs font-medium text-slate-700">{payment.method}</span>
                    </div>
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-xs text-slate-500">Amount due</span>
                      <span className="text-xs font-medium tabular-nums text-slate-700">{formatMoney(payment.amountDue)}</span>
                    </div>
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-xs text-slate-500">Amount paid</span>
                      <span className="text-xs font-medium tabular-nums text-slate-700">{formatMoney(payment.amountPaid)}</span>
                    </div>
                    {payment.reference && (
                      <div className="flex items-center justify-between gap-3">
                        <span className="text-xs text-slate-500">Reference</span>
                        <span className="text-xs font-medium text-slate-700">{payment.reference}</span>
                      </div>
                    )}
                    {payment.amountDue.amount > payment.amountPaid.amount &&
                      payment.amountPaid.amount > 0 && (
                        <p className="rounded-md bg-amber-50 px-2.5 py-2 text-[11px] text-amber-800">
                          Balance due: {formatMoney({
                            amount: payment.amountDue.amount - payment.amountPaid.amount,
                            currency: payment.amountDue.currency,
                          })}
                        </p>
                      )}
                  </div>
                ))
              )}
              {order.payments.length > 0 && (
                <p className="border-t border-slate-100 pt-2 text-[10px] text-slate-400">
                  Last updated {formatDate(order.payments[0].updatedAt, true)}
                </p>
              )}
            </div>
          </section>

          <section aria-labelledby="activity-heading" className="rounded-xl border border-slate-200 bg-white">
            <div className="flex items-center gap-2.5 border-b border-slate-100 px-5 py-4">
              <Clock3 size={16} className="text-slate-500" />
              <h2 id="activity-heading" className="text-sm font-semibold text-slate-900">Activity</h2>
            </div>
            <ol className="space-y-0 px-5 py-1">
              {activityItems.map((item, index) => (
                <li key={item.id} className="relative flex gap-3 py-3">
                  {index !== activityItems.length - 1 && <span aria-hidden="true" className="absolute left-[5px] top-6 h-full w-px bg-slate-100" />}
                  <span className={`relative mt-0.5 flex h-3 w-3 shrink-0 items-center justify-center rounded-full ring-2 ring-white ${item.kind === "shipment" ? "bg-blue-500" : "bg-slate-400"}`}>
                    <span className="h-1 w-1 rounded-full bg-white" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-baseline justify-between gap-x-2">
                      <p className="text-xs font-medium text-slate-700">{item.title}</p>
                      <time className="text-[10px] text-slate-400">{formatDate(item.occurredAt, true)}</time>
                    </div>
                    <p className="mt-0.5 text-[11px] leading-relaxed text-slate-500">{item.description}</p>
                    <p className="mt-1 text-[10px] text-slate-400">by {item.actor}</p>
                  </div>
                </li>
              ))}
            </ol>
          </section>
        </aside>
      </div>
      <p className="text-center text-[11px] text-slate-400">Sample workspace · fictional demo data · changes are not saved</p>
    </div>
  );
}

function PriceLine({
  label,
  amount,
  muted = false,
}: {
  label: string;
  amount: { amount: number; currency: string };
  muted?: boolean;
}) {
  return (
    <div className="mb-2 flex items-center justify-between">
      <span className="text-xs text-slate-500">{label}</span>
      <span className={`text-xs tabular-nums ${muted ? "text-emerald-700" : "text-slate-600"}`}>{formatMoney(amount)}</span>
    </div>
  );
}
