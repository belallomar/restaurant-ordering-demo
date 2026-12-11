import { cache } from "react";
import {
  categories as fallbackCategories,
  products as fallbackProducts,
} from "@/lib/catalog/data";
import type { Catalog, CatalogCategory, CatalogProduct } from "@/lib/catalog/types";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";

type VariantRow = {
  slug: string;
  name: string;
  price: number;
  sort_order: number;
};

type ProductRow = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  base_price: number;
  image_path: string | null;
  is_featured: boolean;
  sort_order: number;
  category_id: string;
  product_variants: VariantRow[] | null;
};

type CategoryRow = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  image_path: string | null;
  sort_order: number;
};

async function loadCatalog(): Promise<Catalog> {
  if (!isSupabaseConfigured()) {
    return {
      categories: fallbackCategories,
      products: fallbackProducts,
      source: "local",
    };
  }

  try {
    const supabase = await createClient();
    const [categoryResult, productResult] = await Promise.all([
      supabase
        .from("categories")
        .select("id, name, slug, description, image_path, sort_order")
        .eq("is_active", true)
        .order("sort_order", { ascending: true }),
      supabase
        .from("products")
        .select(
          "id, name, slug, description, base_price, image_path, is_featured, sort_order, category_id, product_variants(slug, name, price, sort_order)",
        )
        .eq("is_active", true)
        .order("sort_order", { ascending: true }),
    ]);

    if (categoryResult.error || !categoryResult.data?.length) {
      return {
        categories: fallbackCategories,
        products: fallbackProducts,
        source: "local",
      };
    }

    const categoryRows = categoryResult.data as CategoryRow[];
    const categorySlugById = new Map(
      categoryRows.map((category) => [category.id, category.slug]),
    );

    const mappedCategories: CatalogCategory[] = categoryRows.map(
      (category) => ({
        slug: category.slug,
        name: category.name,
        description: category.description ?? "",
        imagePath: category.image_path ?? "",
        sortOrder: category.sort_order,
      }),
    );

    const mappedProducts: CatalogProduct[] = (
      (productResult.data ?? []) as unknown as ProductRow[]
    )
      .map((product) => {
        const variants = [...(product.product_variants ?? [])]
          .filter((variant) =>
            ["medium", "large", "xl"].includes(variant.slug),
          )
          .sort((a, b) => a.sort_order - b.sort_order)
          .map((variant) => ({
            slug: variant.slug as "medium" | "large" | "xl",
            name: variant.name,
            price: variant.price,
            sortOrder: variant.sort_order,
          }));

        return {
          slug: product.slug,
          name: product.name,
          description: product.description ?? "",
          categorySlug: categorySlugById.get(product.category_id) ?? "",
          basePrice: product.base_price,
          variants,
          imagePath: product.image_path,
          isFeatured: product.is_featured,
          sortOrder: product.sort_order,
        };
      })
      .filter((product) => product.categorySlug !== "");

    return {
      categories: mappedCategories,
      products: mappedProducts,
      source: "database",
    };
  } catch {
    return {
      categories: fallbackCategories,
      products: fallbackProducts,
      source: "local",
    };
  }
}

export const getCatalog = cache(loadCatalog);

export async function getFeaturedProducts(limit = 8) {
  const catalog = await getCatalog();
  const featured = catalog.products.filter((product) => product.isFeatured);
  return featured.slice(0, limit);
}

export async function getProductBySlugFromCatalog(slug: string) {
  const catalog = await getCatalog();
  return catalog.products.find((product) => product.slug === slug) ?? null;
}
