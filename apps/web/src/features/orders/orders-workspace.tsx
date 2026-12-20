"use client";

import Link from "next/link";
import {
  AlertCircle,
  ArrowDown,
  ArrowDownUp,
  ArrowRight,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleDollarSign,
  Clock3,
  Ellipsis,
  Plus,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { useMemo, useRef, useState } from "react";
import type {
  Order,
  OrderStatus,
  PaymentStatus,
  ShipmentStatus,
} from "@/domain/orders";
import { StatusBadge } from "@/components/ui/status-badge";
import {
  formatDate,
  formatMoney,
  getPaymentStatus,
  getShipmentStatus,
} from "./formatters";

type PresetView = "all" | "confirmation" | "unpaid" | "exceptions";
type SortKey = "createdAt" | "reference" | "customer" | "total";

const pageSize = 8;

const orderStatuses: OrderStatus[] = [
  "needs_confirmation",
  "confirmed",
  "processing",
  "completed",
  "cancelled",
];
const paymentStatuses: PaymentStatus[] = [
  "unpaid",
  "pending",
  "partially_paid",
  "paid",
  "refunded",
];
const shipmentStatuses: ShipmentStatus[] = [
  "not_created",
  "pending",
  "in_transit",
  "delivered",
  "returned",
  "failed",
];

const views: { id: PresetView; label: string }[] = [
  { id: "all", label: "All orders" },
  { id: "confirmation", label: "Needs confirmation" },
  { id: "unpaid", label: "Unpaid" },
  { id: "exceptions", label: "Delivery exceptions" },
];

export function OrdersWorkspace({ orders }: { orders: Order[] }) {
  const [view, setView] = useState<PresetView>("all");
  const [search, setSearch] = useState("");
  const [orderStatus, setOrderStatus] = useState("");
  const [paymentStatus, setPaymentStatus] = useState("");
  const [shipmentStatus, setShipmentStatus] = useState("");
  const [sortKey, setSortKey] = useState<SortKey>("createdAt");
  const [ascending, setAscending] = useState(false);
  const [page, setPage] = useState(1);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(() => new Set());
  const [markedForReview, setMarkedForReview] = useState<Set<string>>(
    () => new Set(),
  );
  const [notice, setNotice] = useState("");
  const createDialog = useRef<HTMLDialogElement>(null);

  const counts = useMemo(() => {
    const needsConfirmation = orders.filter(
      (order) => order.status === "needs_confirmation",
    ).length;
    const unpaid = orders.filter((order) =>
      ["unpaid", "pending", "partially_paid"].includes(
        getPaymentStatus(order),
      ),
    ).length;
    const exceptions = orders.filter(
      (order) =>
        ["failed", "returned"].includes(getShipmentStatus(order)) ||
        order.reviewFlags.some((flag) =>
          ["Delivery exception", "Returned shipment", "No shipment yet"].includes(
            flag.label,
          ),
        ),
    ).length;
    return { needsConfirmation, unpaid, exceptions };
  }, [orders]);

  const filteredOrders = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();
    const phoneQuery = query.replace(/\D/g, "");
    const filtered = orders.filter((order) => {
      const payment = getPaymentStatus(order);
      const shipment = getShipmentStatus(order);
      const viewMatches =
        view === "all" ||
        (view === "confirmation" &&
          order.status === "needs_confirmation") ||
        (view === "unpaid" &&
          ["unpaid", "pending", "partially_paid"].includes(payment)) ||
        (view === "exceptions" &&
          (["failed", "returned"].includes(shipment) ||
            order.reviewFlags.some((flag) =>
              ["Delivery exception", "Returned shipment", "No shipment yet"].includes(
                flag.label,
              ),
            )));
      const searchable = [
        order.reference,
        order.customer.name,
        order.customer.phone,
        ...order.shipments.map((item) => item.trackingReference),
      ]
        .join(" ")
        .toLocaleLowerCase();
      const textMatches =
        !query ||
        searchable.includes(query) ||
        (phoneQuery.length > 0 &&
          order.customer.phone.replace(/\D/g, "").includes(phoneQuery));

      return (
        viewMatches &&
        textMatches &&
        (!orderStatus || order.status === orderStatus) &&
        (!paymentStatus || payment === paymentStatus) &&
        (!shipmentStatus || shipment === shipmentStatus)
      );
    });

    return filtered.sort((a, b) => {
      let comparison = 0;
      if (sortKey === "createdAt") {
        comparison =
          new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      } else if (sortKey === "reference") {
        comparison = a.reference.localeCompare(b.reference);
      } else if (sortKey === "customer") {
        comparison = a.customer.name.localeCompare(b.customer.name);
      } else {
        comparison =
          a.total.currency.localeCompare(b.total.currency) ||
          a.total.amount - b.total.amount;
      }
      return ascending ? comparison : -comparison;
    });
  }, [orders, orderStatus, paymentStatus, search, shipmentStatus, sortKey, ascending, view]);

  const pageCount = Math.max(1, Math.ceil(filteredOrders.length / pageSize));
  const currentPage = Math.min(page, pageCount);
  const visibleOrders = filteredOrders.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize,
  );
  const selectedOnPage = visibleOrders.filter((order) =>
    selectedIds.has(order.id),
  );
  const allVisibleSelected =
    visibleOrders.length > 0 &&
    selectedOnPage.length === visibleOrders.length;

  function changeView(nextView: PresetView) {
    setView(nextView);
    setPage(1);
    setSelectedIds(new Set());
  }

  function clearFilters() {
    setSearch("");
    setOrderStatus("");
    setPaymentStatus("");
    setShipmentStatus("");
    setView("all");
    setPage(1);
    setSelectedIds(new Set());
  }

  function toggleOrder(orderId: string) {
    setSelectedIds((current) => {
      const next = new Set(current);
      if (next.has(orderId)) next.delete(orderId);
      else next.add(orderId);
      return next;
    });
  }

  function toggleVisibleOrders() {
    setSelectedIds((current) => {
      const next = new Set(current);
      if (allVisibleSelected) visibleOrders.forEach((order) => next.delete(order.id));
      else visibleOrders.forEach((order) => next.add(order.id));
      return next;
    });
  }

  function markSelectedForReview() {
    const ids = Array.from(selectedIds);
    setMarkedForReview((current) => new Set([...current, ...ids]));
    setSelectedIds(new Set());
    setNotice(
      `${ids.length} ${ids.length === 1 ? "order" : "orders"} marked for review in this demo.`,
    );
  }

  function setFilter(
    setter: (value: string) => void,
    value: string,
  ) {
    setter(value);
    setPage(1);
    setSelectedIds(new Set());
  }

  function toggleSort(nextKey: SortKey) {
    if (sortKey === nextKey) setAscending((current) => !current);
    else {
      setSortKey(nextKey);
      setAscending(nextKey !== "createdAt");
    }
  }

  return (
    <div className="space-y-5">
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="mb-2 flex items-center gap-2 text-xs text-slate-500">
            <span>Workspace</span>
            <span aria-hidden="true">/</span>
            <span className="font-medium text-slate-700">Orders</span>
          </div>
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <h1 className="text-[27px] font-semibold tracking-tight text-slate-900">
              Orders
            </h1>
            <span className="text-xs font-medium text-slate-500">
              {orders.length} total
            </span>
          </div>
          <p className="mt-1 text-sm text-slate-500">
            Keep every order, payment and delivery moving.
          </p>
        </div>
        <button
          onClick={() => createDialog.current?.showModal()}
          className="inline-flex h-10 items-center justify-center gap-2 self-start rounded-lg bg-blue-600 px-4 text-sm font-semibold text-white shadow-sm shadow-blue-900/10 transition hover:bg-blue-700 focus-visible:outline-blue-600 sm:self-auto"
        >
          <Plus size={16} strokeWidth={2.2} />
          Create order
        </button>
      </header>

      <section aria-label="Orders requiring attention" className="grid gap-3 sm:grid-cols-3">
        <AttentionCounter
          icon={Clock3}
          label="Needs confirmation"
          value={counts.needsConfirmation}
          detail="awaiting a quick review"
          tone="amber"
          onClick={() => changeView("confirmation")}
        />
        <AttentionCounter
          icon={CircleDollarSign}
          label="Unpaid"
          value={counts.unpaid}
          detail="payment not yet complete"
          tone="blue"
          onClick={() => changeView("unpaid")}
        />
        <AttentionCounter
          icon={AlertCircle}
          label="Delivery exceptions"
          value={counts.exceptions}
          detail="need a follow-up"
          tone="rose"
          onClick={() => changeView("exceptions")}
        />
      </section>

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm shadow-slate-900/[0.025]">
        <div className="flex gap-1 overflow-x-auto border-b border-slate-200 px-4 pt-3 sm:px-5">
          {views.map((item) => {
            const count =
              item.id === "all"
                ? orders.length
                : item.id === "confirmation"
                  ? counts.needsConfirmation
                  : item.id === "unpaid"
                    ? counts.unpaid
                    : counts.exceptions;
            const active = view === item.id;
            return (
              <button
                key={item.id}
                aria-pressed={active}
                onClick={() => changeView(item.id)}
                className={`-mb-px inline-flex shrink-0 items-center gap-2 border-b-2 px-3 py-2.5 text-xs font-semibold transition ${
                  active
                    ? "border-blue-600 text-blue-700"
                    : "border-transparent text-slate-500 hover:border-slate-300 hover:text-slate-800"
                }`}
              >
                {item.label}
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] ${
                    active
                      ? "bg-blue-50 text-blue-700"
                      : "bg-slate-100 text-slate-500"
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        <div className="space-y-3 border-b border-slate-100 p-4 sm:p-5">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
            <label className="relative min-w-0 flex-1">
              <Search
                size={16}
                aria-hidden="true"
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  setPage(1);
                  setSelectedIds(new Set());
                }}
                type="search"
                placeholder="Search order, customer, phone or tracking…"
                aria-label="Search orders by reference, customer name, phone, or tracking reference"
                className="h-10 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-9 text-xs text-slate-800 placeholder:text-slate-400 hover:border-slate-300 focus:border-blue-400 focus:outline-none focus:ring-3 focus:ring-blue-100"
              />
              {search && (
                <button
                  onClick={() => setFilter(setSearch, "")}
                  aria-label="Clear search"
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                >
                  <X size={14} />
                </button>
              )}
            </label>
            <div className="flex flex-wrap items-center gap-2">
              <FilterSelect
                label="Order status"
                value={orderStatus}
                options={orderStatuses}
                onChange={(value) => setFilter(setOrderStatus, value)}
              />
              <FilterSelect
                label="Payment status"
                value={paymentStatus}
                options={paymentStatuses}
                onChange={(value) => setFilter(setPaymentStatus, value)}
              />
              <FilterSelect
                label="Shipment status"
                value={shipmentStatus}
                options={shipmentStatuses}
                onChange={(value) => setFilter(setShipmentStatus, value)}
              />
              <label className="sr-only" htmlFor="orders-sort">Sort orders by</label>
              <div className="relative">
                <ArrowDownUp
                  size={14}
                  aria-hidden="true"
                  className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <select
                  id="orders-sort"
                  value={sortKey}
                  onChange={(event) => {
                    setSortKey(event.target.value as SortKey);
                    setPage(1);
                  }}
                  className="h-9 appearance-none rounded-lg border border-slate-200 bg-white py-0 pl-8 pr-7 text-xs font-medium text-slate-600 hover:bg-slate-50"
                >
                  <option value="createdAt">Newest first</option>
                  <option value="reference">Order reference</option>
                  <option value="customer">Customer name</option>
                  <option value="total">Order total</option>
                </select>
                <ChevronDown
                  size={13}
                  aria-hidden="true"
                  className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-slate-400"
                />
              </div>
              <button
                onClick={() => setAscending((current) => !current)}
                aria-label={`Sort ${ascending ? "ascending" : "descending"}`}
                title={`Sort ${ascending ? "ascending" : "descending"}`}
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50"
              >
                <ArrowDown
                  size={14}
                  className={`transition-transform ${ascending ? "rotate-180" : ""}`}
                />
              </button>
            </div>
          </div>
          <div className="flex min-h-5 flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              {(orderStatus || paymentStatus || shipmentStatus) && (
                <>
                  <SlidersHorizontal size={13} className="mr-1 text-slate-400" />
                  {orderStatus && <FilterChip label={`Order: ${statusName(orderStatus)}`} />}
                  {paymentStatus && <FilterChip label={`Payment: ${statusName(paymentStatus)}`} />}
                  {shipmentStatus && <FilterChip label={`Shipment: ${statusName(shipmentStatus)}`} />}
                  <button
                    onClick={clearFilters}
                    className="ml-1 text-[11px] font-semibold text-blue-700 hover:text-blue-900"
                  >
                    Clear filters
                  </button>
                </>
              )}
              {search && (
                <span className="text-[11px] text-slate-500">
                  Matching <span className="font-medium text-slate-700">“{search}”</span>
                </span>
              )}
            </div>
            <span className="text-[11px] text-slate-500">
              {filteredOrders.length} {filteredOrders.length === 1 ? "order" : "orders"}
            </span>
          </div>
        </div>

        {selectedIds.size > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-blue-100 bg-blue-50/70 px-4 py-2.5 sm:px-5">
            <p className="text-xs font-semibold text-blue-900">
              {selectedIds.size} {selectedIds.size === 1 ? "order" : "orders"} selected
            </p>
            <div className="flex items-center gap-2">
              <button
                onClick={markSelectedForReview}
                className="inline-flex h-8 items-center gap-1.5 rounded-md bg-white px-2.5 text-xs font-semibold text-blue-700 ring-1 ring-inset ring-blue-200 hover:bg-blue-50"
              >
                <AlertCircle size={13} />
                Mark for review
              </button>
              <button
                onClick={() => setSelectedIds(new Set())}
                className="rounded-md p-1.5 text-blue-700 hover:bg-blue-100"
                aria-label="Clear selection"
              >
                <X size={15} />
              </button>
            </div>
          </div>
        )}

        {notice && (
          <div role="status" className="flex items-center justify-between border-b border-emerald-100 bg-emerald-50 px-4 py-2.5 text-xs text-emerald-800 sm:px-5">
            <span className="flex items-center gap-2"><Check size={14} />{notice}</span>
            <button onClick={() => setNotice("")} aria-label="Dismiss message" className="rounded p-1 hover:bg-emerald-100"><X size={14} /></button>
          </div>
        )}

        {visibleOrders.length === 0 ? (
          <EmptyOrders onClear={clearFilters} hasFilters={Boolean(search || orderStatus || paymentStatus || shipmentStatus || view !== "all")} />
        ) : (
          <>
            <div className="hidden overflow-x-auto lg:block">
              <table className="w-full min-w-[1110px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/70">
                    <th scope="col" className="w-11 px-4 py-3">
                      <input
                        type="checkbox"
                        aria-label="Select all visible orders"
                        checked={allVisibleSelected}
                        onChange={toggleVisibleOrders}
                        className="h-3.5 w-3.5 rounded border-slate-300 accent-blue-600"
                      />
                    </th>
                    <SortHeader label="Order" onClick={() => toggleSort("reference")} />
                    <SortHeader label="Customer" onClick={() => toggleSort("customer")} />
                    <th scope="col" className="px-3 py-3 text-[10px] font-semibold uppercase tracking-wide text-slate-500">Items</th>
                    <SortHeader label="Total" onClick={() => toggleSort("total")} />
                    <th scope="col" className="px-3 py-3 text-[10px] font-semibold uppercase tracking-wide text-slate-500">Order status</th>
                    <th scope="col" className="px-3 py-3 text-[10px] font-semibold uppercase tracking-wide text-slate-500">Payment</th>
                    <th scope="col" className="px-3 py-3 text-[10px] font-semibold uppercase tracking-wide text-slate-500">Shipment</th>
                    <th scope="col" className="w-12 px-3 py-3"><span className="sr-only">Actions</span></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {visibleOrders.map((order) => (
                    <OrderTableRow
                      key={order.id}
                      order={order}
                      checked={selectedIds.has(order.id)}
                      markedForReview={markedForReview.has(order.id)}
                      onToggle={() => toggleOrder(order.id)}
                      onMarkForReview={() => {
                        setMarkedForReview((current) => new Set(current).add(order.id));
                        setNotice(`${order.reference} marked for review in this demo.`);
                      }}
                    />
                  ))}
                </tbody>
              </table>
            </div>
            <div className="divide-y divide-slate-100 lg:hidden">
              <div className="flex items-center gap-2 bg-slate-50/70 px-4 py-2.5">
                <input
                  type="checkbox"
                  aria-label="Select all visible orders"
                  checked={allVisibleSelected}
                  onChange={toggleVisibleOrders}
                  className="h-3.5 w-3.5 rounded border-slate-300 accent-blue-600"
                />
                <span className="text-[11px] font-medium text-slate-500">Select visible orders</span>
              </div>
              {visibleOrders.map((order) => (
                <OrderMobileCard
                  key={order.id}
                  order={order}
                  checked={selectedIds.has(order.id)}
                  markedForReview={markedForReview.has(order.id)}
                  onToggle={() => toggleOrder(order.id)}
                />
              ))}
            </div>
          </>
        )}

        <div className="flex flex-col gap-3 border-t border-slate-100 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <p className="text-[11px] text-slate-500">
            Showing{" "}
            <span className="font-medium text-slate-700">
              {filteredOrders.length === 0 ? 0 : (currentPage - 1) * pageSize + 1}–{Math.min(currentPage * pageSize, filteredOrders.length)}
            </span>{" "}
            of <span className="font-medium text-slate-700">{filteredOrders.length}</span> orders
          </p>
          <nav aria-label="Orders pagination" className="flex items-center gap-1">
            <button
              onClick={() => setPage((current) => Math.max(1, current - 1))}
              disabled={currentPage === 1}
              className="inline-flex h-8 items-center gap-1 rounded-md border border-slate-200 px-2.5 text-xs font-medium text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft size={14} /> Previous
            </button>
            <span className="px-2 text-xs text-slate-500">
              Page {currentPage} of {pageCount}
            </span>
            <button
              onClick={() => setPage((current) => Math.min(pageCount, current + 1))}
              disabled={currentPage === pageCount}
              className="inline-flex h-8 items-center gap-1 rounded-md border border-slate-200 px-2.5 text-xs font-medium text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Next <ChevronRight size={14} />
            </button>
          </nav>
        </div>
      </section>

      <p className="text-center text-[11px] text-slate-400">
        Sample workspace · fictional demo data · changes are not saved
      </p>

      <dialog
        ref={createDialog}
        aria-labelledby="create-order-title"
        className="m-auto w-[calc(100%-32px)] max-w-[420px] rounded-2xl border border-slate-200 bg-white p-0 shadow-2xl shadow-slate-900/20 backdrop:bg-slate-950/40"
      >
        <div className="flex items-start justify-between border-b border-slate-100 px-5 py-4">
          <div>
            <h2 id="create-order-title" className="text-base font-semibold text-slate-900">Create an order</h2>
            <p className="mt-1 text-xs text-slate-500">This workspace is a frontend prototype.</p>
          </div>
          <button onClick={() => createDialog.current?.close()} aria-label="Close dialog" className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"><X size={17} /></button>
        </div>
        <div className="px-5 py-5">
          <div className="rounded-lg border border-blue-100 bg-blue-50/70 p-3.5">
            <p className="text-sm font-medium text-blue-900">Order creation isn’t connected yet</p>
            <p className="mt-1.5 text-xs leading-relaxed text-blue-800/80">
              No order will be created or saved. The prototype uses fictional sample data only.
            </p>
          </div>
        </div>
        <div className="flex justify-end border-t border-slate-100 px-5 py-3.5">
          <button onClick={() => createDialog.current?.close()} className="h-9 rounded-lg bg-slate-900 px-4 text-xs font-semibold text-white hover:bg-slate-700">Got it</button>
        </div>
      </dialog>
    </div>
  );
}

function AttentionCounter({
  icon: Icon,
  label,
  value,
  detail,
  tone,
  onClick,
}: {
  icon: typeof Clock3;
  label: string;
  value: number;
  detail: string;
  tone: "amber" | "blue" | "rose";
  onClick: () => void;
}) {
  const tones = {
    amber: "bg-amber-50 text-amber-700",
    blue: "bg-blue-50 text-blue-700",
    rose: "bg-rose-50 text-rose-700",
  };
  return (
    <button
      onClick={onClick}
      className="group flex min-w-0 items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 text-left transition hover:border-slate-300 hover:shadow-sm"
    >
      <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${tones[tone]}`}>
        <Icon size={17} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-2">
          <span className="truncate text-xs font-semibold text-slate-800">{label}</span>
          <span className="text-base font-semibold tabular-nums text-slate-900">{value}</span>
        </span>
        <span className="mt-0.5 block truncate text-[11px] text-slate-500">{detail}</span>
      </span>
      <ArrowRight size={14} className="shrink-0 text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-slate-500" />
    </button>
  );
}

function FilterSelect<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: T[];
  onChange: (value: string) => void;
}) {
  return (
    <label className="relative">
      <span className="sr-only">{label}</span>
      <select
        aria-label={label}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className={`h-9 max-w-[146px] appearance-none rounded-lg border bg-white py-0 pl-2.5 pr-7 text-xs font-medium transition hover:bg-slate-50 focus:border-blue-400 focus:outline-none focus:ring-3 focus:ring-blue-100 ${
          value
            ? "border-blue-200 text-blue-700"
            : "border-slate-200 text-slate-600"
        }`}
      >
        <option value="">All {label.replace(" status", "").toLowerCase()}s</option>
        {options.map((option) => (
          <option value={option} key={option}>{statusName(option)}</option>
        ))}
      </select>
      <ChevronDown size={13} aria-hidden="true" className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-slate-400" />
    </label>
  );
}

function SortHeader({
  label,
  onClick,
}: {
  label: string;
  onClick: () => void;
}) {
  return (
    <th scope="col" className="px-3 py-3">
      <button onClick={onClick} className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wide text-slate-500 hover:text-slate-800">
        {label} <ArrowDownUp size={11} />
      </button>
    </th>
  );
}

function OrderTableRow({
  order,
  checked,
  markedForReview,
  onToggle,
  onMarkForReview,
}: {
  order: Order;
  checked: boolean;
  markedForReview: boolean;
  onToggle: () => void;
  onMarkForReview: () => void;
}) {
  const paymentStatus = getPaymentStatus(order);
  const shipmentStatus = getShipmentStatus(order);
  const needsReview = markedForReview || order.reviewFlags.length > 0;

  return (
    <tr className={`group transition-colors hover:bg-slate-50/80 ${checked ? "bg-blue-50/40" : ""}`}>
      <td className="px-4 py-3.5 align-top">
        <input
          type="checkbox"
          aria-label={`Select order ${order.reference}`}
          checked={checked}
          onChange={onToggle}
          className="mt-1 h-3.5 w-3.5 rounded border-slate-300 accent-blue-600"
        />
      </td>
      <td className="px-3 py-3.5 align-top">
        <Link href={`/orders/${order.id}`} className="text-xs font-semibold text-blue-700 hover:text-blue-900 hover:underline">
          {order.reference}
        </Link>
        <p className="mt-1 text-[11px] text-slate-500">{formatDate(order.createdAt, true)}</p>
        <p className="mt-1 text-[10px] text-slate-400">{order.channel}</p>
      </td>
      <td className="px-3 py-3.5 align-top">
        <p className="max-w-[155px] truncate text-xs font-medium text-slate-800">{order.customer.name}</p>
        <p className="mt-1 text-[11px] text-slate-500">{order.customer.phone}</p>
      </td>
      <td className="max-w-[172px] px-3 py-3.5 align-top">
        <p className="text-xs font-medium text-slate-700">
          {order.items.reduce((sum, item) => sum + item.quantity, 0)}{" "}
          {order.items.reduce((sum, item) => sum + item.quantity, 0) === 1 ? "item" : "items"}
        </p>
        <p className="mt-1 line-clamp-2 text-[11px] leading-4 text-slate-500">
          {order.items.map((item) => item.name).join(", ")}
        </p>
      </td>
      <td className="px-3 py-3.5 align-top">
        <p className="whitespace-nowrap text-xs font-semibold tabular-nums text-slate-800">{formatMoney(order.total)}</p>
        <p className="mt-1 text-[10px] text-slate-400">{order.total.currency}</p>
      </td>
      <td className="px-3 py-3.5 align-top">
        <StatusBadge status={order.status} compact />
        {needsReview && (
          <span className="mt-1.5 flex items-center gap-1 text-[10px] font-medium text-amber-700">
            <AlertCircle size={11} /> Needs review
          </span>
        )}
      </td>
      <td className="px-3 py-3.5 align-top">
        <StatusBadge status={paymentStatus} compact />
        <p className="mt-1.5 max-w-[112px] truncate text-[10px] text-slate-500">{order.payments[0]?.method ?? "Not recorded"}</p>
      </td>
      <td className="px-3 py-3.5 align-top">
        <StatusBadge status={shipmentStatus} compact />
        {order.shipments[0] && (
          <p className="mt-1.5 max-w-[120px] truncate text-[10px] text-slate-500" title={`${order.shipments[0].provider} · ${order.shipments[0].trackingReference}`}>
            {order.shipments[0].provider} · {order.shipments[0].trackingReference}
          </p>
        )}
      </td>
      <td className="px-3 py-3.5 align-top">
        <details className="group/menu relative">
          <summary aria-label={`Actions for ${order.reference}`} className="flex h-7 w-7 cursor-pointer list-none items-center justify-center rounded-md text-slate-400 hover:bg-slate-200/70 hover:text-slate-700 [&::-webkit-details-marker]:hidden">
            <Ellipsis size={17} />
          </summary>
          <div className="absolute right-0 top-8 z-10 w-44 rounded-lg border border-slate-200 bg-white p-1 shadow-lg shadow-slate-900/10">
            <Link href={`/orders/${order.id}`} className="block rounded-md px-2.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50">View order details</Link>
            <button onClick={onMarkForReview} className="w-full rounded-md px-2.5 py-2 text-left text-xs font-medium text-slate-700 hover:bg-slate-50">Mark for review</button>
            <p className="border-t border-slate-100 px-2.5 py-1.5 text-[10px] text-slate-400">Local demo action</p>
          </div>
        </details>
      </td>
    </tr>
  );
}

function OrderMobileCard({
  order,
  checked,
  markedForReview,
  onToggle,
}: {
  order: Order;
  checked: boolean;
  markedForReview: boolean;
  onToggle: () => void;
}) {
  return (
    <article className={`px-4 py-4 ${checked ? "bg-blue-50/40" : ""}`}>
      <div className="flex items-start gap-3">
        <input
          type="checkbox"
          aria-label={`Select order ${order.reference}`}
          checked={checked}
          onChange={onToggle}
          className="mt-1 h-3.5 w-3.5 shrink-0 rounded border-slate-300 accent-blue-600"
        />
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <div>
              <Link href={`/orders/${order.id}`} className="text-xs font-semibold text-blue-700">{order.reference}</Link>
              <p className="mt-1 text-[10px] text-slate-500">{formatDate(order.createdAt, true)} · {order.channel}</p>
            </div>
            <p className="shrink-0 text-xs font-semibold tabular-nums text-slate-900">{formatMoney(order.total)}</p>
          </div>
          <div className="mt-3 flex items-center gap-2">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-slate-100 text-[9px] font-semibold text-slate-600">
              {order.customer.name.split(" ").map((part) => part[0]).slice(0, 2).join("")}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-medium text-slate-800">{order.customer.name}</p>
              <p className="text-[10px] text-slate-500">{order.customer.phone}</p>
            </div>
            <Link href={`/orders/${order.id}`} aria-label={`Open ${order.reference}`} className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700">
              <ArrowRight size={15} />
            </Link>
          </div>
          <p className="mt-2 truncate text-[11px] text-slate-500">
            {order.items.reduce((sum, item) => sum + item.quantity, 0)}{" "}
            {order.items.reduce((sum, item) => sum + item.quantity, 0) === 1 ? "item" : "items"} ·{" "}
            {order.items.map((item) => item.name).join(", ")}
          </p>
          <div className="mt-3 flex flex-wrap gap-1.5">
            <StatusBadge status={order.status} compact />
            <StatusBadge status={getPaymentStatus(order)} compact />
            <StatusBadge status={getShipmentStatus(order)} compact />
          </div>
          {(markedForReview || order.reviewFlags.length > 0) && (
            <p className="mt-2 flex items-center gap-1 text-[10px] font-medium text-amber-700"><AlertCircle size={11} /> Needs review</p>
          )}
        </div>
      </div>
    </article>
  );
}

function EmptyOrders({
  onClear,
  hasFilters,
}: {
  onClear: () => void;
  hasFilters: boolean;
}) {
  return (
    <div className="flex min-h-[270px] flex-col items-center justify-center px-5 py-10 text-center">
      <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100 text-slate-500">
        <Search size={19} />
      </span>
      <h2 className="mt-4 text-sm font-semibold text-slate-800">
        {hasFilters ? "No orders match your filters" : "No orders yet"}
      </h2>
      <p className="mt-1.5 max-w-xs text-xs leading-relaxed text-slate-500">
        {hasFilters
          ? "Try changing the search or clearing the selected filters."
          : "Orders from your sales channels will appear here."}
      </p>
      {hasFilters && (
        <button onClick={onClear} className="mt-4 text-xs font-semibold text-blue-700 hover:text-blue-900">
          Clear search and filters
        </button>
      )}
    </div>
  );
}

function FilterChip({ label }: { label: string }) {
  return <span className="rounded-md bg-blue-50 px-2 py-1 text-[10px] font-medium text-blue-700">{label}</span>;
}

function statusName(value: string) {
  return value
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

