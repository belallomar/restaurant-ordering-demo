export type OrderType = "delivery" | "pickup";

export type OrderRow = {
  id: string;
  order_number: string;
  user_id: string;
  status: string;
  order_type: OrderType;
  subtotal: number;
  delivery_fee: number;
  total: number;
  payment_status: string;
  customer_name: string;
  phone: string;
  address: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
};

export type OrderItemRow = {
  id: string;
  product_id: string | null;
  product_name: string;
  variant_name: string | null;
  unit_price: number;
  quantity: number;
  line_total: number;
};

export type PaymentRow = {
  provider: string;
  provider_reference: string | null;
  status: string;
  amount: number;
  created_at: string;
};

export type OrderWithItems = OrderRow & {
  order_items: OrderItemRow[];
  payments: PaymentRow[];
};
