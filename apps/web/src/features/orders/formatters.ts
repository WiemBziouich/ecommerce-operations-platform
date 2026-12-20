import type {
  Order,
  PaymentStatus,
  ShipmentStatus,
} from "@/domain/orders";

export function formatMoney(money: { amount: number; currency: string }) {
  return new Intl.NumberFormat("en-TN", {
    style: "currency",
    currency: money.currency,
  }).format(money.amount);
}

export function formatDate(date: string, includeTime = false) {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    ...(includeTime ? { hour: "2-digit", minute: "2-digit" } : {}),
  }).format(new Date(date));
}

export function getPaymentStatus(order: Order): PaymentStatus {
  if (order.payments.length === 0) return "unpaid";
  if (order.payments.every((payment) => payment.status === "refunded")) {
    return "refunded";
  }
  if (order.payments.some((payment) => payment.status === "partially_paid")) {
    return "partially_paid";
  }
  if (order.payments.some((payment) => payment.status === "paid")) {
    return order.payments.every(
      (payment) => payment.status === "paid" || payment.status === "refunded",
    )
      ? "paid"
      : "partially_paid";
  }
  return order.payments.some((payment) => payment.status === "pending")
    ? "pending"
    : "unpaid";
}

export function getShipmentStatus(order: Order): ShipmentStatus {
  if (order.shipments.length === 0) return "not_created";
  const statuses = order.shipments.map((shipment) => shipment.status);
  if (statuses.includes("failed")) return "failed";
  if (statuses.includes("returned")) return "returned";
  if (statuses.includes("in_transit")) return "in_transit";
  if (statuses.includes("pending")) return "pending";
  return "delivered";
}

