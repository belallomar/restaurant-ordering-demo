import { categories, products } from "../src/lib/catalog/data";
import {
  VARIANT_NAMES,
  VARIANT_SORT,
  type VariantSlug,
} from "../src/lib/catalog/types";
import { assertCleanArabicText } from "./sql-encoding";

export const EXPECTED_CATALOG_COUNTS = {
  categories: 10,
  products: 68,
  variants: 81,
} as const;

export const EXPECTED_VARIANT_COUNTS: Record<VariantSlug, number> = {
  medium: 30,
  large: 31,
  xl: 20,
};

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export type CatalogSourceSummary = {
  categorySlugs: string[];
  productSlugs: string[];
  variantPairs: Array<{
    productSlug: string;
    variantSlug: VariantSlug;
  }>;
  variantCounts: Record<VariantSlug, number>;
};

/**
 * Validates the authoritative TypeScript catalog before generating any SQL.
 *
 * The fixed counts intentionally fail if the source catalog changes without a
 * corresponding review. That keeps the seed and targeted repair generators in
 * sync with the verified production catalog.
 */
export function validateCatalogSource(): CatalogSourceSummary {
  if (categories.length !== EXPECTED_CATALOG_COUNTS.categories) {
    throw new Error(
      `Expected ${EXPECTED_CATALOG_COUNTS.categories} categories, found ${categories.length}.`,
    );
  }
  if (products.length !== EXPECTED_CATALOG_COUNTS.products) {
    throw new Error(
      `Expected ${EXPECTED_CATALOG_COUNTS.products} products, found ${products.length}.`,
    );
  }

  const categorySlugs: string[] = [];
  const categorySlugSet = new Set<string>();

  for (const category of categories) {
    if (!SLUG_PATTERN.test(category.slug)) {
      throw new Error(`Invalid category slug: ${category.slug}`);
    }
    if (categorySlugSet.has(category.slug)) {
      throw new Error(`Duplicate category slug: ${category.slug}`);
    }

    categorySlugSet.add(category.slug);
    categorySlugs.push(category.slug);
    assertCleanArabicText(category.name, `Category "${category.slug}" name`);
    assertCleanArabicText(
      category.description,
      `Category "${category.slug}" description`,
    );
  }

  const productSlugs: string[] = [];
  const productSlugSet = new Set<string>();
  const variantPairs: CatalogSourceSummary["variantPairs"] = [];
  const variantPairSet = new Set<string>();
  const variantCounts: Record<VariantSlug, number> = {
    medium: 0,
    large: 0,
    xl: 0,
  };

  for (const product of products) {
    if (!SLUG_PATTERN.test(product.slug)) {
      throw new Error(`Invalid product slug: ${product.slug}`);
    }
    if (productSlugSet.has(product.slug)) {
      throw new Error(`Duplicate product slug: ${product.slug}`);
    }
    if (!categorySlugSet.has(product.categorySlug)) {
      throw new Error(
        `Product "${product.slug}" references unknown category "${product.categorySlug}".`,
      );
    }

    productSlugSet.add(product.slug);
    productSlugs.push(product.slug);
    assertCleanArabicText(product.name, `Product "${product.slug}" name`);
    assertCleanArabicText(
      product.description,
      `Product "${product.slug}" description`,
    );

    for (const variant of product.variants) {
      const pairKey = `${product.slug}/${variant.slug}`;
      if (variantPairSet.has(pairKey)) {
        throw new Error(`Duplicate product variant: ${pairKey}`);
      }
      if (variant.name !== VARIANT_NAMES[variant.slug]) {
        throw new Error(
          `Variant "${pairKey}" name does not match VARIANT_NAMES.`,
        );
      }
      if (variant.sortOrder !== VARIANT_SORT[variant.slug]) {
        throw new Error(
          `Variant "${pairKey}" sort order does not match VARIANT_SORT.`,
        );
      }

      variantPairSet.add(pairKey);
      variantPairs.push({
        productSlug: product.slug,
        variantSlug: variant.slug,
      });
      variantCounts[variant.slug] += 1;
      assertCleanArabicText(variant.name, `Variant "${pairKey}" name`);
    }
  }

  if (variantPairs.length !== EXPECTED_CATALOG_COUNTS.variants) {
    throw new Error(
      `Expected ${EXPECTED_CATALOG_COUNTS.variants} variants, found ${variantPairs.length}.`,
    );
  }

  for (const variantSlug of Object.keys(EXPECTED_VARIANT_COUNTS) as VariantSlug[]) {
    if (variantCounts[variantSlug] !== EXPECTED_VARIANT_COUNTS[variantSlug]) {
      throw new Error(
        `Expected ${EXPECTED_VARIANT_COUNTS[variantSlug]} "${variantSlug}" variants, found ${variantCounts[variantSlug]}.`,
      );
    }
  }

  return {
    categorySlugs,
    productSlugs,
    variantPairs,
    variantCounts,
  };
}
