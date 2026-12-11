import { createClient } from "@supabase/supabase-js";
import { loadEnvFiles } from "./load-env";
import { categories, products } from "../src/lib/catalog/data";
import { hasArabicText, hasMojibakeText } from "./sql-encoding";

loadEnvFiles();

type Check = {
  label: string;
  ok: boolean;
  detail: string;
};

const checks: Check[] = [];

async function main() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const key =
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() ??
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim();

  if (!url || !key) {
    console.error(
      [
        "Missing Supabase configuration.",
        "Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY",
        "in .env.local (or the shell), then run `npm run db:verify`.",
      ].join("\n"),
    );
    process.exit(1);
  }

  if (!url.startsWith("https://") || url.includes("your-project")) {
    console.error("NEXT_PUBLIC_SUPABASE_URL does not look like a real project URL.");
    process.exit(1);
  }

  const supabase = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  async function countTable(table: string) {
    return supabase
      .from(table)
      .select("id", { count: "exact", head: true })
      .eq("is_active", true);
  }

  const expectedVariantCount = products.reduce(
    (sum, product) => sum + product.variants.length,
    0,
  );

  const [categoryResult, productResult] = await Promise.all([
    countTable("categories"),
    countTable("products"),
  ]);

  checks.push({
    label: "Categories",
    ok:
      !categoryResult.error &&
      (categoryResult.count ?? 0) >= categories.length,
    detail: categoryResult.error
      ? categoryResult.error.message
      : `${categoryResult.count ?? 0} active / expected at least ${categories.length}`,
  });

  checks.push({
    label: "Products",
    ok:
      !productResult.error &&
      (productResult.count ?? 0) >= products.length,
    detail: productResult.error
      ? productResult.error.message
      : `${productResult.count ?? 0} active / expected at least ${products.length}`,
  });

  const variantResult = await supabase
    .from("product_variants")
    .select("id", { count: "exact", head: true });

  checks.push({
    label: "Product variants",
    ok:
      !variantResult.error &&
      (variantResult.count ?? 0) >= expectedVariantCount,
    detail: variantResult.error
      ? variantResult.error.message
      : `${variantResult.count ?? 0} rows / expected at least ${expectedVariantCount}`,
  });

  const [categoryTextResult, productTextResult, variantTextResult] =
    await Promise.all([
      supabase.from("categories").select("slug, name, description"),
      supabase.from("products").select("slug, name, description"),
      supabase.from("product_variants").select("slug, name"),
    ]);

  const textProblems: string[] = [];

  function inspectTextRows(
    label: string,
    rows: Array<Record<string, unknown>> | null,
    fields: string[],
  ) {
    for (const row of rows ?? []) {
      const slug = typeof row.slug === "string" ? row.slug : "unknown";
      for (const field of fields) {
        const value = row[field];
        if (typeof value !== "string") {
          textProblems.push(`${label} ${slug}.${field} is missing`);
          continue;
        }
        if (!hasArabicText(value)) {
          textProblems.push(`${label} ${slug}.${field} has no Arabic text`);
        }
        if (hasMojibakeText(value)) {
          textProblems.push(
            `${label} ${slug}.${field} contains mojibake or replacement characters`,
          );
        }
      }
    }
  }

  if (!categoryTextResult.error) {
    inspectTextRows("category", categoryTextResult.data, [
      "name",
      "description",
    ]);
  }
  if (!productTextResult.error) {
    inspectTextRows("product", productTextResult.data, [
      "name",
      "description",
    ]);
  }
  if (!variantTextResult.error) {
    inspectTextRows("variant", variantTextResult.data, ["name"]);
  }

  const textQueryError =
    categoryTextResult.error?.message ??
    productTextResult.error?.message ??
    variantTextResult.error?.message ??
    null;

  checks.push({
    label: "Catalog Arabic text encoding",
    ok: !textQueryError && textProblems.length === 0,
    detail: textQueryError
      ? textQueryError
      : `${categoryTextResult.data?.length ?? 0} categories, ${productTextResult.data?.length ?? 0} products, ${variantTextResult.data?.length ?? 0} variants checked; ${textProblems.length} encoding problem(s)${
          textProblems.length > 0
            ? `: ${textProblems.slice(0, 3).join("; ")}`
            : ""
        }`,
  });

  const isAdminResult = await supabase.rpc("is_admin");
  checks.push({
    label: "is_admin() function",
    ok: !isAdminResult.error && isAdminResult.data === false,
    detail: isAdminResult.error
      ? isAdminResult.error.message
      : `anonymous call returned ${String(isAdminResult.data)}`,
  });

  const sample = await supabase
    .from("products")
    .select("name, base_price, product_variants!inner(slug, name, price)")
    .eq("is_active", true)
    .order("sort_order", { ascending: true })
    .limit(1)
    .maybeSingle();

  checks.push({
    label: "Public product read + variants",
    ok: !sample.error && Boolean(sample.data),
    detail: sample.error
      ? sample.error.message
      : sample.data
        ? `${sample.data.name} with ${sample.data.product_variants?.length ?? 0} variants`
        : "No active products returned",
  });

  const anonymousOrders = await supabase
    .from("orders")
    .select("id", { count: "exact", head: true });

  checks.push({
    label: "Orders are protected from anonymous reads",
    ok: Boolean(anonymousOrders.error) || (anonymousOrders.count ?? 0) === 0,
    detail: anonymousOrders.error
      ? "blocked by grants/RLS (expected)"
      : `${anonymousOrders.count ?? 0} rows visible (must be 0)`,
  });

  let failed = 0;
  for (const check of checks) {
    if (!check.ok) failed += 1;
    console.log(`${check.ok ? "PASS" : "FAIL"}  ${check.label}: ${check.detail}`);
  }

  if (failed > 0) {
    console.error(`\n${failed} database check(s) failed.`);
    process.exit(1);
  }

  console.log("\nDatabase verification passed.");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
