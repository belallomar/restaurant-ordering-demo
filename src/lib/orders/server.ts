import { createClient } from "@/lib/supabase/server";
import type { OrderRow, OrderWithItems } from "./types";

export async function getMyOrders(
  userId: string,
): Promise<{ orders: OrderRow[]; error: boolean }> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("orders")
      .select(
        "id, order_number, user_id, status, order_type, subtotal, delivery_fee, total, payment_status, customer_name, phone, address, notes, created_at, updated_at",
      )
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
      .select(
        "id, order_number, user_id, status, order_type, subtotal, delivery_fee, total, payment_status, customer_name, phone, address, notes, created_at, updated_at, order_items(*), payments(provider, provider_reference, status, amount, created_at)",
      )
      .eq("id", orderId)
      .eq("user_id", userId)
      .maybeSingle();

    if (error || !data) return null;
    return data as unknown as OrderWithItems;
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
      .select(
        "id, order_number, user_id, status, order_type, subtotal, delivery_fee, total, payment_status, customer_name, phone, address, notes, created_at, updated_at",
      )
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
      .select(
        "id, order_number, user_id, status, order_type, subtotal, delivery_fee, total, payment_status, customer_name, phone, address, notes, created_at, updated_at, order_items(*), payments(provider, provider_reference, status, amount, created_at)",
      )
      .eq("id", orderId)
      .maybeSingle();

    if (error || !data) return null;
    return data as unknown as OrderWithItems;
  } catch {
    return null;
  }
}
