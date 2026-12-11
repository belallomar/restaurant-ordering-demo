export type VariantSlug = "medium" | "large" | "xl";

export const VARIANT_NAMES: Record<VariantSlug, string> = {
  medium: "وسط",
  large: "كبير",
  xl: "كبير أوي",
};

export const VARIANT_SORT: Record<VariantSlug, number> = {
  medium: 1,
  large: 2,
  xl: 3,
};

export type ProductVariant = {
  slug: VariantSlug;
  name: string;
  price: number;
  sortOrder: number;
};

export type CatalogCategory = {
  slug: string;
  name: string;
  description: string;
  imagePath: string;
  sortOrder: number;
};

export type CatalogProduct = {
  slug: string;
  name: string;
  description: string;
  categorySlug: string;
  basePrice: number;
  variants: ProductVariant[];
  imagePath: string | null;
  isFeatured: boolean;
  sortOrder: number;
};

export type Catalog = {
  categories: CatalogCategory[];
  products: CatalogProduct[];
  source: "database" | "local";
};
