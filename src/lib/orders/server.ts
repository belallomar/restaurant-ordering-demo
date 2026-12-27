import { createClient } from "@/lib/supabase/server";
import type { OrderRow, OrderWithItems } from "./types";

const ORDER_COLUMNS =
  "id, order_number, user_id, status, order_type, subtotal, delivery_fee, total, payment_status, payment_method, payment_review_note, customer_name, phone, address, notes, created_at, updated_at";

const ORDER_DETAIL_COLUMNS = `${ORDER_COLUMNS}, order_items(*), manual_payment_submissions(id, order_id, user_id, sender_name, reference, customer_note, status, review_note, reviewed_by, reviewed_at, created_at)`;

function normalizeOrder(data: unknown): OrderWithItems {
  const order = data as OrderWithItems;
  order.manual_payment_submissions = [...(order.manual_payment_submissions ?? [])].sort(
    (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
  );
  return order;
}

export async function getMyOrders(
  userId: string,
): Promise<{ orders: OrderRow[]; error: boolean }> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("orders")
      .select(ORDER_COLUMNS)
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(30);

    if (error) return { orders: [], error: true };
    return { orders: (data ?? []) as OrderRow[], error: false };
  } catch {
    return { orders: [], error: true };
  }
}

export async function getMyOrder(
  userId: string,
  orderId: string,
): Promise<OrderWithItems | null> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("orders")
      .select(ORDER_DETAIL_COLUMNS)
      .eq("id", orderId)
      .eq("user_id", userId)
      .maybeSingle();

    if (error || !data) return null;
    return normalizeOrder(data);
  } catch {
    return null;
  }
}

export async function getAdminOrders(): Promise<{
  orders: OrderRow[];
  error: boolean;
}> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("orders")
      .select(ORDER_COLUMNS)
      .order("created_at", { ascending: false })
      .limit(100);

    if (error) return { orders: [], error: true };
    return { orders: (data ?? []) as OrderRow[], error: false };
  } catch {
    return { orders: [], error: true };
  }
}

export async function getAdminOrder(
  orderId: string,
): Promise<OrderWithItems | null> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("orders")
      .select(ORDER_DETAIL_COLUMNS)
      .eq("id", orderId)
      .maybeSingle();

    if (error || !data) return null;
    return normalizeOrder(data);
  } catch {
    return null;
  }
}
