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
  payment_method: string;
  payment_review_note: string | null;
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

export type ManualPaymentSubmissionRow = {
  id: string;
  order_id: string;
  user_id: string;
  sender_name: string;
  reference: string;
  customer_note: string | null;
  status: "pending" | "approved" | "rejected";
  review_note: string | null;
  reviewed_by: string | null;
  reviewed_at: string | null;
  created_at: string;
};

export type OrderWithItems = OrderRow & {
  order_items: OrderItemRow[];
  manual_payment_submissions: ManualPaymentSubmissionRow[];
};
