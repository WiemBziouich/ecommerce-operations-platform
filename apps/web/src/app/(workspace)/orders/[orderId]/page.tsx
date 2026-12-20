import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { mockOrders } from "@/data/mock/orders";
import { OrderDetails } from "@/features/orders/order-details";

export const metadata: Metadata = {
  title: "Order details",
};

export const instant = false;

export function generateStaticParams() {
  return mockOrders.map((order) => ({ orderId: order.id }));
}

export default async function OrderDetailPage({
  params,
}: PageProps<"/orders/[orderId]">) {
  const { orderId } = await params;
  const order = mockOrders.find((item) => item.id === orderId);
  if (!order) notFound();

  return <OrderDetails order={order} />;
}
