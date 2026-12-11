import type { OrderRow } from "@/lib/orders/types";

export type AdminVariant = {
  slug: string;
  name: string;
  price: number;
  sort_order: number;
};

export type AdminProduct = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  base_price: number;
  image_path: string | null;
  is_featured: boolean;
  is_active: boolean;
  sort_order: number;
  category_id: string;
  product_variants: AdminVariant[];
};

export type AdminCategory = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  image_path: string | null;
  sort_order: number;
  is_active: boolean;
};

export type AdminCategoryWithCount = AdminCategory & {
  productCount: number;
};

export type AdminDashboard = {
  orderCount: number;
  pendingOrders: number;
  activeOrders: number;
  completedOrders: number;
  revenue: number;
  productCount: number;
  categoryCount: number;
  recentOrders: OrderRow[];
};
