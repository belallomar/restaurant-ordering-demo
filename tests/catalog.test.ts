import { describe, expect, it } from "vitest";
import {
  categories,
  products,
} from "@/lib/catalog/data";
import { VARIANT_NAMES, VARIANT_SORT } from "@/lib/catalog/types";
import {
  facebookImageList,
  menuScans,
  restaurantImageList,
} from "@/lib/images";

describe("menu catalog", () => {
  it("has the ten expected categories with unique slugs", () => {
    expect(categories).toHaveLength(10);
    expect(new Set(categories.map((category) => category.slug)).size).toBe(
      categories.length,
    );
    for (const category of categories) {
      expect(category.name.trim().length).toBeGreaterThan(0);
      expect(category.description.trim().length).toBeGreaterThan(0);
      expect(category.imagePath.startsWith("/images/menu/")).toBe(true);
      expect(Number.isInteger(category.sortOrder)).toBe(true);
    }
    expect(categories.map((category) => category.sortOrder)).toEqual(
      Array.from({ length: categories.length }, (_, index) => index + 1),
    );
  });

  it("has 68 products with unique, valid slugs and categories", () => {
    expect(products).toHaveLength(68);
    expect(new Set(products.map((product) => product.slug)).size).toBe(
      products.length,
    );

    const categorySlugs = new Set(categories.map((category) => category.slug));
    for (const product of products) {
      expect(product.name.trim().length).toBeGreaterThan(1);
      expect(product.description.trim().length).toBeGreaterThan(0);
      expect(categorySlugs.has(product.categorySlug)).toBe(true);
      expect(product.slug).toMatch(/^[\p{L}\p{N}]+(?:-[\p{L}\p{N}]+)*$/u);
      expect(Number.isInteger(product.basePrice)).toBe(true);
      expect(product.basePrice).toBeGreaterThan(0);
      expect(Number.isInteger(product.sortOrder)).toBe(true);
    }
  });

  it("gives every category at least one product", () => {
    for (const category of categories) {
      expect(
        products.some((product) => product.categorySlug === category.slug),
      ).toBe(true);
    }
  });

  it("keeps variant data internally consistent", () => {
    for (const product of products) {
      const slugs = product.variants.map((variant) => variant.slug);
      expect(new Set(slugs).size).toBe(slugs.length);
      for (const variant of product.variants) {
        expect(variant.name).toBe(VARIANT_NAMES[variant.slug]);
        expect(variant.sortOrder).toBe(VARIANT_SORT[variant.slug]);
        expect(Number.isInteger(variant.price)).toBe(true);
        expect(variant.price).toBeGreaterThan(0);
      }
    }
  });

  it("features a balanced set of products", () => {
    const featured = products.filter((product) => product.isFeatured);
    expect(featured.length).toBeGreaterThanOrEqual(6);
    expect(featured.length).toBeLessThanOrEqual(12);
  });
});

describe("reference images", () => {
  it("maps eleven menu pages, five restaurant photos, and six Facebook photos", () => {
    expect(menuScans).toHaveLength(11);
    expect(restaurantImageList).toHaveLength(5);
    expect(facebookImageList).toHaveLength(6);
    for (const image of [
      ...menuScans,
      ...restaurantImageList,
      ...facebookImageList,
    ]) {
      expect(image.src.startsWith("/images/")).toBe(true);
      expect(image.width).toBeGreaterThan(0);
      expect(image.height).toBeGreaterThan(0);
      expect(image.alt.trim().length).toBeGreaterThan(5);
    }
  });

  it("uses every category menu page in the gallery", () => {
    for (const category of categories) {
      expect(menuScans.some((scan) => scan.src === category.imagePath)).toBe(
        true,
      );
    }
  });
});
