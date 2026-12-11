import type { CatalogCategory, CatalogProduct } from "./types";

export type Catalog = {
  categories: CatalogCategory[];
  products: CatalogProduct[];
  source: "database" | "local";
};

export function priceRange(product: CatalogProduct) {
  if (product.variants.length > 0) {
    const prices = product.variants.map((variant) => variant.price);
    return { min: Math.min(...prices), max: Math.max(...prices) };
  }
  return { min: product.basePrice, max: product.basePrice };
}

export function getMinPrice(product: CatalogProduct) {
  return priceRange(product).min;
}

export function defaultVariant(product: CatalogProduct) {
  return product.variants[0] ?? null;
}
