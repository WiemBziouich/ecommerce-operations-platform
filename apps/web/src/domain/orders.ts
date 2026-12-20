export type OrderStatus =
  | "needs_confirmation"
  | "confirmed"
  | "processing"
  | "completed"
  | "cancelled";

export type PaymentStatus =
  | "unpaid"
  | "pending"
  | "partially_paid"
  | "paid"
  | "refunded";

export type ShipmentStatus =
  | "not_created"
  | "pending"
  | "in_transit"
  | "delivered"
  | "returned"
  | "failed";

export type Money = {
  amount: number;
  currency: string;
};

export type Customer = {
  id: string;
  name: string;
  phone: string;
  email?: string;
  address: {
    recipient: string;
    street: string;
    city: string;
    region: string;
  };
};

export type OrderItem = {
  id: string;
  name: string;
  variant?: string;
  sku: string;
  quantity: number;
  unitPrice: Money;
};

export type Payment = {
  id: string;
  method: string;
  status: PaymentStatus;
  amountDue: Money;
  amountPaid: Money;
  reference?: string;
  updatedAt: string;
};

export type ShipmentEvent = {
  id: string;
  status: ShipmentStatus;
  label: string;
  description: string;
  occurredAt: string;
};

export type Shipment = {
  id: string;
  provider: string;
  trackingReference: string;
  status: ShipmentStatus;
  updatedAt: string;
  events: ShipmentEvent[];
};

export type ActivityEvent = {
  id: string;
  title: string;
  description: string;
  actor: string;
  occurredAt: string;
};

export type ReviewFlag = {
  id: string;
  label: string;
  description: string;
};

export type Order = {
  id: string;
  reference: string;
  createdAt: string;
  channel: "Instagram" | "Facebook" | "Website" | "WhatsApp" | "Manual";
  customer: Customer;
  items: OrderItem[];
  subtotal: Money;
  discount: Money;
  deliveryFee: Money;
  total: Money;
  status: OrderStatus;
  payments: Payment[];
  shipments: Shipment[];
  reviewFlags: ReviewFlag[];
  activity: ActivityEvent[];
  internalNotes: string[];
};
