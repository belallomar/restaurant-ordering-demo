import { createClient } from "@/lib/supabase/server";
import type { OrderRow } from "@/lib/orders/types";
import type {
  AdminCategory,
  AdminCategoryWithCount,
  AdminDashboard,
  AdminProduct,
} from "./types";

export type {
  AdminCategory,
  AdminCategoryWithCount,
  AdminDashboard,
  AdminProduct,
  AdminVariant,
} from "./types";

export async function getAdminProducts(): Promise<{
  products: AdminProduct[];
  categories: AdminCategory[];
  error: boolean;
}> {
  try {
    const supabase = await createClient();
    const [productsResult, categoriesResult] = await Promise.all([
      supabase
        .from("products")
        .select(
          "id, name, slug, description, base_price, image_path, is_featured, is_active, sort_order, category_id, product_variants(slug, name, price, sort_order)",
        )
        .order("category_id", { ascending: true })
        .order("sort_order", { ascending: true }),
      supabase
        .from("categories")
        .select("id, name, slug, description, image_path, sort_order, is_active")
        .order("sort_order", { ascending: true }),
    ]);

    if (productsResult.error || categoriesResult.error) {
      return { products: [], categories: [], error: true };
    }

    const products = (productsResult.data ?? []).map((product) => ({
      ...product,
      product_variants: [...(product.product_variants ?? [])].sort(
        (a, b) => a.sort_order - b.sort_order,
      ),
    })) as unknown as AdminProduct[];

    return {
      products,
      categories: (categoriesResult.data ?? []) as AdminCategory[],
      error: false,
    };
  } catch {
    return { products: [], categories: [], error: true };
  }
}

export async function getAdminProduct(productId: string): Promise<{
  product: AdminProduct | null;
  categories: AdminCategory[];
}> {
  try {
    const supabase = await createClient();
    const [productResult, categoriesResult] = await Promise.all([
      supabase
        .from("products")
        .select(
          "id, name, slug, description, base_price, image_path, is_featured, is_active, sort_order, category_id, product_variants(slug, name, price, sort_order)",
        )
        .eq("id", productId)
        .maybeSingle(),
      supabase
        .from("categories")
        .select("id, name, slug, description, image_path, sort_order, is_active")
        .order("sort_order", { ascending: true }),
    ]);

    if (!productResult.data) {
      return {
        product: null,
        categories: (categoriesResult.data ?? []) as AdminCategory[],
      };
    }

    const product = {
      ...productResult.data,
      product_variants: [...(productResult.data.product_variants ?? [])].sort(
        (a, b) => a.sort_order - b.sort_order,
      ),
    } as unknown as AdminProduct;

    return {
      product,
      categories: (categoriesResult.data ?? []) as AdminCategory[],
    };
  } catch {
    return { product: null, categories: [] };
  }
}

export async function getAdminCategoriesWithCounts(): Promise<{
  categories: AdminCategoryWithCount[];
  error: boolean;
}> {
  try {
    const supabase = await createClient();
    const [categoriesResult, productsResult] = await Promise.all([
      supabase
        .from("categories")
        .select("id, name, slug, description, image_path, sort_order, is_active")
        .order("sort_order", { ascending: true }),
      supabase.from("products").select("category_id"),
    ]);

    if (categoriesResult.error || productsResult.error) {
      return { categories: [], error: true };
    }

    const counts = new Map<string, number>();
    for (const product of productsResult.data ?? []) {
      counts.set(product.category_id, (counts.get(product.category_id) ?? 0) + 1);
    }

    return {
      categories: (
        (categoriesResult.data ?? []) as AdminCategory[]
      ).map((category) => ({
        ...category,
        productCount: counts.get(category.id) ?? 0,
      })),
      error: false,
    };
  } catch {
    return { categories: [], error: true };
  }
}

export async function getAdminDashboard(): Promise<{
  data: AdminDashboard | null;
  error: boolean;
}> {
  try {
    const supabase = await createClient();
    const orderColumns =
      "id, order_number, user_id, status, order_type, subtotal, delivery_fee, total, payment_status, customer_name, phone, address, notes, created_at, updated_at";

    const [
      orderCount,
      pendingCount,
      activeCount,
      completedCount,
      revenueResult,
      productCount,
      categoryCount,
      recentResult,
    ] = await Promise.all([
      supabase
        .from("orders")
        .select("id", { count: "exact", head: true }),
      supabase
        .from("orders")
        .select("id", { count: "exact", head: true })
        .eq("status", "pending"),
      supabase
        .from("orders")
        .select("id", { count: "exact", head: true })
        .in("status", ["confirmed", "preparing", "ready", "out_for_delivery"]),
      supabase
        .from("orders")
        .select("id", { count: "exact", head: true })
        .eq("status", "completed"),
      supabase
        .from("orders")
        .select("total")
        .eq("payment_status", "paid")
        .neq("status", "cancelled"),
      supabase
        .from("products")
        .select("id", { count: "exact", head: true }),
      supabase
        .from("categories")
        .select("id", { count: "exact", head: true }),
      supabase
        .from("orders")
        .select(orderColumns)
        .order("created_at", { ascending: false })
        .limit(5),
    ]);

    if (
      orderCount.error ||
      pendingCount.error ||
      activeCount.error ||
      completedCount.error ||
      revenueResult.error ||
      productCount.error ||
      categoryCount.error ||
      recentResult.error
    ) {
      return { data: null, error: true };
    }

    const revenue = (
      (revenueResult.data ?? []) as unknown as { total: number }[]
    ).reduce((sum, order) => sum + order.total, 0);

    return {
      data: {
        orderCount: orderCount.count ?? 0,
        pendingOrders: pendingCount.count ?? 0,
        activeOrders: activeCount.count ?? 0,
        completedOrders: completedCount.count ?? 0,
        revenue,
        productCount: productCount.count ?? 0,
        categoryCount: categoryCount.count ?? 0,
        recentOrders: (recentResult.data ?? []) as unknown as OrderRow[],
      },
      error: false,
    };
  } catch {
    return { data: null, error: true };
  }
}

export async function getAdminCategories(): Promise<{
  categories: AdminCategory[];
  error: boolean;
}> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("categories")
      .select("id, name, slug, description, image_path, sort_order, is_active")
      .order("sort_order", { ascending: true });

    if (error) return { categories: [], error: true };
    return { categories: (data ?? []) as AdminCategory[], error: false };
  } catch {
    return { categories: [], error: true };
  }
}
