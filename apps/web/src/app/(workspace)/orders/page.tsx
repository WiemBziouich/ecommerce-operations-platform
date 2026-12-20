import type { Metadata } from "next";
import { OrdersWorkspace } from "@/features/orders/orders-workspace";
import { mockOrders } from "@/data/mock/orders";

export const metadata: Metadata = {
  title: "Orders",
};

export default function OrdersPage() {
  return <OrdersWorkspace orders={mockOrders} />;
}
