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
  const manual = readFileSync(
    join(
      process.cwd(),
      "supabase",
      "migrations",
      "20261228000000_manual_payments.sql",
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
    ]) {
      expect(functions).toContain(
        `alter table public.${table} enable row level security;`,
      );
    }
    expect(manual).toContain(
      "alter table public.manual_payment_submissions enable row level security;",
    );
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
      "public.admin_save_product(\n  uuid, text, text, text, uuid, integer, boolean, boolean, jsonb\n)",
    ]) {
      expect(functions).toContain(`revoke all on function ${signature} from anon;`);
    }
    expect(manual).toContain(
      "revoke all on function public.submit_manual_payment(uuid, text, text, text)\n  from anon;",
    );
    expect(manual).toContain(
      "revoke all on function public.admin_review_manual_payment(\n  uuid, uuid, text, text\n) from anon;",
    );
    expect(manual).toContain(
      "revoke all on function public.admin_update_order_status(uuid, text)\n  from anon;",
    );
  });

  it("protects role changes and snapshots order lines", () => {
    expect(schema).toContain("ROLE_CHANGE_FORBIDDEN");
    expect(schema).toContain("after insert on auth.users");
    expect(schema).toContain("product_name text not null");
    expect(schema).toContain("unit_price integer not null");
    expect(schema).toContain("line_total integer not null");
  });

  it("removes the legacy mock-paid shortcut and fake paid records", () => {
    expect(manual).toContain(
      "drop function if exists public.confirm_mock_payment(uuid, text);",
    );
    expect(manual).toContain(
      "drop table if exists public.payments cascade;",
    );
    expect(manual).toContain(
      "where payment_status in ('mock_paid', 'failed');",
    );
    expect(manual).toContain(
      "drop policy if exists orders_update_admin on public.orders;",
    );
    expect(manual).toContain(
      "revoke update on public.orders from authenticated;",
    );
    expect(manual).toContain(
      "check (\n    payment_status in (\n      'unpaid', 'payment_review', 'paid', 'rejected', 'refunded'\n    )\n  );",
    );
  });

  it("only lets customers submit their own transfer once per review cycle", () => {
    expect(manual).toContain(
      "create or replace function public.submit_manual_payment(",
    );
    expect(manual).toContain("v_user_id uuid := auth.uid();");
    expect(manual).toContain("where id = p_order_id\n    and user_id = v_user_id");
    expect(manual).toContain("raise exception 'PAYMENT_UNDER_REVIEW';");
    expect(manual).toContain(
      "create unique index if not exists manual_payment_submissions_one_pending_idx",
    );
    expect(manual).toContain(
      "on public.manual_payment_submissions (order_id)\n  where status = 'pending';",
    );
  });

  it("requires admin review before marking a payment paid", () => {
    expect(manual).toContain(
      "create or replace function public.admin_review_manual_payment(",
    );
    expect(manual).toContain("if not public.is_admin() then");
    expect(manual).toContain("raise exception 'ADMIN_REQUIRED';");
    expect(manual).toContain(
      "if v_order.payment_status <> 'payment_review' then",
    );
    expect(manual).toContain("raise exception 'PAYMENT_NOT_UNDER_REVIEW';");
    expect(manual).toContain("raise exception 'REVIEW_NOTE_REQUIRED';");
    expect(manual).toContain("payment_status = 'paid',");
    expect(manual).toContain("payment_status = 'refunded',");
    expect(manual).toContain("reviewed_by = auth.uid(),");
  });

  it("blocks order progress until the manual transfer is confirmed", () => {
    expect(manual).toContain(
      "create or replace function public.admin_update_order_status(",
    );
    expect(manual).toContain(
      "if p_status not in ('pending', 'cancelled')\n    and v_order.payment_status <> 'paid'",
    );
    expect(manual).toContain("raise exception 'PAYMENT_NOT_CONFIRMED';");
    expect(manual).toContain("if p_status <> 'cancelled' and v_order.payment_status = 'refunded' then");
  });
});
