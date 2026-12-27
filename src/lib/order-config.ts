export const DELIVERY_FEE = 1500;
export const FREE_DELIVERY_THRESHOLD = 25000;
export const MAX_LINE_QUANTITY = 20;
export const MAX_CART_LINES = 30;

export type OrderType = "delivery" | "pickup";

export function calculateDeliveryFee(
  subtotal: number,
  orderType: OrderType,
): number {
  if (orderType === "pickup") return 0;
  if (subtotal >= FREE_DELIVERY_THRESHOLD) return 0;
  return DELIVERY_FEE;
}

export function calculateOrderTotal(
  subtotal: number,
  orderType: OrderType,
): { subtotal: number; deliveryFee: number; total: number } {
  const deliveryFee = calculateDeliveryFee(subtotal, orderType);
  return { subtotal, deliveryFee, total: subtotal + deliveryFee };
}

export const ORDER_TYPES: { value: OrderType; label: string }[] = [
  { value: "delivery", label: "توصيل" },
  { value: "pickup", label: "استلام من الفرع" },
];

export const ORDER_STATUSES = [
  "pending",
  "confirmed",
  "preparing",
  "ready",
  "out_for_delivery",
  "completed",
  "cancelled",
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  pending: "قيد المراجعة",
  confirmed: "تم التأكيد",
  preparing: "قيد التحضير",
  ready: "جاهز",
  out_for_delivery: "في الطريق",
  completed: "تم التسليم",
  cancelled: "ملغي",
};

export const ORDER_STATUS_STYLES: Record<OrderStatus, string> = {
  pending: "bg-amber-100 text-amber-800 border-amber-200",
  confirmed: "bg-sky-100 text-sky-800 border-sky-200",
  preparing: "bg-orange-100 text-orange-800 border-orange-200",
  ready: "bg-emerald-100 text-emerald-800 border-emerald-200",
  out_for_delivery: "bg-violet-100 text-violet-800 border-violet-200",
  completed: "bg-green-100 text-green-800 border-green-200",
  cancelled: "bg-red-100 text-red-800 border-red-200",
};

export function isOrderStatus(value: string): value is OrderStatus {
  return (ORDER_STATUSES as readonly string[]).includes(value);
}

export const PAYMENT_METHOD_LABEL = "InstaPay — تحويل يدوي";

export const PAYMENT_STATUS_LABELS: Record<string, string> = {
  unpaid: "بانتظار الدفع",
  payment_review: "قيد مراجعة التحويل",
  paid: "تم تأكيد الدفع",
  rejected: "التحويل مرفوض",
  refunded: "تم رد المبلغ",
};

export const PAYMENT_STATUS_STYLES: Record<string, string> = {
  unpaid: "bg-amber-50 text-amber-800",
  payment_review: "bg-sky-50 text-sky-800",
  paid: "bg-emerald-50 text-emerald-800",
  rejected: "bg-red-50 text-red-800",
  refunded: "bg-stone-100 text-stone-700",
};

export function getPaymentStatusLabel(status: string): string {
  return PAYMENT_STATUS_LABELS[status] ?? status;
}

export function getPaymentStatusClass(status: string): string {
  return PAYMENT_STATUS_STYLES[status] ?? "bg-cream text-forest-900/60";
}
