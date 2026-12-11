import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { SupabaseClient } from "@supabase/supabase-js";
import { describe, expect, it } from "vitest";
import { saveProduct } from "@/lib/admin/product-save";

const fakeClient = {} as unknown as SupabaseClient;

describe("admin product save", () => {
  it("rejects duplicate variant slugs before hitting the database", async () => {
    const result = await saveProduct(fakeClient, null, {
      name: "منتج اختبار",
      slug: "test-product",
      description: "",
      categoryId: "6f1c8f34-8d8d-4d78-9d0e-3f3a1f0f9d21",
      basePrice: 5000,
      variants: [
        { slug: "medium", price: 4400 },
        { slug: "medium", price: 5500 },
      ],
      isActive: true,
      isFeatured: false,
    });

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.message).toContain("مرة واحدة");
    }
  });
});

describe("database migrations", () => {
  const schema = readFileSync(
    join(
      process.cwd(),
      "supabase",
      "migrations",
      "20261210000100_schema.sql",
    ),
    "utf8",
  );
  const functions = readFileSync(
    join(
      process.cwd(),
      "supabase",
      "migrations",
      "20261210000200_policies_functions.sql",
    ),
    "utf8",
  );

  it("enables row level security on every application table", () => {
    for (const table of [
      "profiles",
      "categories",
      "products",
      "product_variants",
      "orders",
      "order_items",
      "payments",
    ]) {
      expect(functions).toContain(
        `alter table public.${table} enable row level security;`,
      );
    }
  });

  it("prices and creates orders only inside a security-definer function", () => {
    expect(functions).toContain(
      "create or replace function public.place_order(",
    );
    expect(functions).toContain("security definer");
    expect(functions).toContain("v_subtotal := v_subtotal + v_line_total;");
    expect(functions).toContain("v_delivery_fee := 1500;");
    expect(functions).toContain("v_subtotal < 25000");
    // The browser sends slugs and quantities, never prices.
    expect(functions).not.toContain("p_unit_price");
    expect(functions).not.toContain("p_total");
  });

  it("revokes sensitive functions from anonymous callers", () => {
    for (const signature of [
      "public.place_order(\n  jsonb, text, text, text, text, text\n)",
      "public.confirm_mock_payment(uuid, text)",
      "public.admin_save_product(\n  uuid, text, text, text, uuid, integer, boolean, boolean, jsonb\n)",
    ]) {
      expect(functions).toContain(`revoke all on function ${signature} from anon;`);
    }
  });

  it("protects role changes and snapshots order lines", () => {
    expect(schema).toContain("ROLE_CHANGE_FORBIDDEN");
    expect(schema).toContain("after insert on auth.users");
    expect(schema).toContain("product_name text not null");
    expect(schema).toContain("unit_price integer not null");
    expect(schema).toContain("line_total integer not null");
    expect(functions).toContain("'paymentStatus', 'mock_paid'");
  });
});
