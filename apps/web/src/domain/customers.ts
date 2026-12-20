import type { Order } from "./orders";

export type CustomerSummary = {
  id: string;
  name: string;
  phone: string;
  city: string;
  orderCount: number;
  lifetimeValue: number;
  currency: string;
  lastOrderAt: string;
};

export function getCustomerSummaries(orders: Order[]): CustomerSummary[] {
  const summaries = new Map<string, CustomerSummary>();

  for (const order of orders) {
    const current = summaries.get(order.customer.id);
    if (current) {
      current.orderCount += 1;
      current.lifetimeValue += order.total.amount;
      if (new Date(order.createdAt) > new Date(current.lastOrderAt)) {
        current.lastOrderAt = order.createdAt;
      }
      continue;
    }

    summaries.set(order.customer.id, {
      id: order.customer.id,
      name: order.customer.name,
      phone: order.customer.phone,
      city: order.customer.address.city,
      orderCount: 1,
      lifetimeValue: order.total.amount,
      currency: order.total.currency,
      lastOrderAt: order.createdAt,
    });
  }

  return Array.from(summaries.values()).sort((a, b) =>
    a.name.localeCompare(b.name),
  );
}
