import type {
  OrderStatus,
  PaymentStatus,
  ShipmentStatus,
} from "@/domain/orders";

type Status = OrderStatus | PaymentStatus | ShipmentStatus;

const labels: Record<Status, string> = {
  needs_confirmation: "Needs confirmation",
  confirmed: "Confirmed",
  processing: "Processing",
  completed: "Completed",
  cancelled: "Cancelled",
  unpaid: "Unpaid",
  pending: "Pending",
  partially_paid: "Partially paid",
  paid: "Paid",
  refunded: "Refunded",
  not_created: "Not arranged",
  in_transit: "In transit",
  delivered: "Delivered",
  returned: "Returned",
  failed: "Failed",
};

const styles: Record<Status, string> = {
  needs_confirmation: "bg-amber-50 text-amber-800 ring-amber-200",
  confirmed: "bg-blue-50 text-blue-700 ring-blue-200",
  processing: "bg-violet-50 text-violet-700 ring-violet-200",
  completed: "bg-emerald-50 text-emerald-800 ring-emerald-200",
  cancelled: "bg-slate-100 text-slate-600 ring-slate-200",
  unpaid: "bg-amber-50 text-amber-800 ring-amber-200",
  pending: "bg-amber-50 text-amber-800 ring-amber-200",
  partially_paid: "bg-orange-50 text-orange-800 ring-orange-200",
  paid: "bg-emerald-50 text-emerald-800 ring-emerald-200",
  refunded: "bg-slate-100 text-slate-600 ring-slate-200",
  not_created: "bg-slate-100 text-slate-600 ring-slate-200",
  in_transit: "bg-blue-50 text-blue-700 ring-blue-200",
  delivered: "bg-emerald-50 text-emerald-800 ring-emerald-200",
  returned: "bg-orange-50 text-orange-800 ring-orange-200",
  failed: "bg-rose-50 text-rose-700 ring-rose-200",
};

export function StatusBadge({
  status,
  compact = false,
}: {
  status: Status;
  compact?: boolean;
}) {
  return (
    <span
      className={`inline-flex max-w-full items-center gap-1.5 whitespace-nowrap rounded-md font-medium ring-1 ring-inset ${
        compact ? "px-1.5 py-0.5 text-[10px]" : "px-2 py-1 text-[11px]"
      } ${styles[status]}`}
    >
      <span
        aria-hidden="true"
        className={`h-1.5 w-1.5 shrink-0 rounded-full ${
          status === "completed" || status === "paid" || status === "delivered"
            ? "bg-emerald-600"
            : status === "failed" || status === "cancelled"
              ? "bg-rose-500"
              : status === "in_transit" || status === "confirmed"
                ? "bg-blue-600"
                : status === "processing"
                  ? "bg-violet-600"
                  : status === "partially_paid" || status === "returned"
                    ? "bg-orange-500"
                    : status === "not_created"
                      ? "bg-slate-400"
                      : "bg-amber-500"
        }`}
      />
      {labels[status]}
    </span>
  );
}

export function statusLabel(status: Status) {
  return labels[status];
}
