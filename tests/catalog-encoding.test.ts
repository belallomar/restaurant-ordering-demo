import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { categories, products } from "@/lib/catalog/data";
import {
  EXPECTED_CATALOG_COUNTS,
  EXPECTED_VARIANT_COUNTS,
  validateCatalogSource,
} from "../scripts/catalog-source";
import { buildCatalogRepairSql } from "../scripts/catalog-repair-sql";
import {
  assertAsciiSql,
  describeTextEncodingProblems,
  hasArabicText,
  hasMojibakeText,
  sqlAsciiText,
  sqlUnicodeText,
} from "../scripts/sql-encoding";

describe("PostgreSQL Unicode SQL literals", () => {
  it("encodes Arabic values as ASCII-only U& literals", () => {
    expect(sqlUnicodeText("برجر")).toBe("U&'\\0628\\0631\\062C\\0631'");
    expect(sqlUnicodeText("وسط")).toBe("U&'\\0648\\0633\\0637'");
    expect(sqlUnicodeText("كبير أوي")).toBe(
      "U&'\\0643\\0628\\064A\\0631 \\0623\\0648\\064A'",
    );
  });

  it("escapes quotes and backslashes without emitting non-ASCII text", () => {
    expect(sqlAsciiText("O'Reilly")).toBe("'O''Reilly'");
    expect(sqlUnicodeText("O'Reilly\\path")).toBe(
      "U&'O''Reilly\\\\path'",
    );
    expect(decodeUnicodeLiteral(sqlUnicodeText("O'Reilly\\path"))).toBe(
      "O'Reilly\\path",
    );
    expect(() => assertAsciiSql(sqlUnicodeText("برجر"), "literal")).not.toThrow();
    expect(() => assertAsciiSql("برجر", "literal")).toThrow(/non-ASCII/);
  });

  it("rejects non-ASCII input in plain ASCII literals", () => {
    expect(() => sqlAsciiText("برجر")).toThrow(/ASCII-only/);
  });

  it("round-trips every authoritative Arabic value through a U& literal", () => {
    const values = [
      ...categories.flatMap((category) => [
        category.name,
        category.description,
      ]),
      ...products.flatMap((product) => [
        product.name,
        product.description,
        ...product.variants.map((variant) => variant.name),
      ]),
    ];

    for (const value of values) {
      expect(decodeUnicodeLiteral(sqlUnicodeText(value))).toBe(value);
    }
  });
});

function decodeUnicodeLiteral(literal: string): string {
  expect(literal.startsWith("U&'")).toBe(true);
  expect(literal.endsWith("'")).toBe(true);

  const body = literal.slice(3, -1);
  let decoded = "";

  for (let index = 0; index < body.length; index += 1) {
    const character = body[index];

    if (character === "'" && body[index + 1] === "'") {
      decoded += "'";
      index += 1;
      continue;
    }

    if (character !== "\\") {
      decoded += character;
      continue;
    }

    if (body[index + 1] === "\\") {
      decoded += "\\";
      index += 1;
      continue;
    }

    const escapeLength = body[index + 1] === "+" ? 6 : 4;
    const escapeStart = body[index + 1] === "+" ? index + 2 : index + 1;
    const escape = body.slice(escapeStart, escapeStart + escapeLength);

    if (!/^[0-9A-F]+$/u.test(escape)) {
      decoded += "\\";
      continue;
    }

    decoded += String.fromCodePoint(Number.parseInt(escape, 16));
    index = escapeStart + escapeLength - 1;
  }

  return decoded;
}

describe("catalog text encoding checks", () => {
  it("accepts clean Arabic text", () => {
    expect(describeTextEncodingProblems("برجر")).toEqual([]);
    expect(hasArabicText("برجر")).toBe(true);
    expect(hasMojibakeText("برجر")).toBe(false);
  });

  it("detects missing Arabic, mojibake, and replacement characters", () => {
    expect(describeTextEncodingProblems("burgers")).toContain(
      "missing Arabic characters",
    );
    expect(describeTextEncodingProblems("Ø¨Ø±Ø¬Ø±")).toContain(
      "contains mojibake or replacement characters",
    );
    expect(describeTextEncodingProblems("برجر\uFFFD")).toContain(
      "contains mojibake or replacement characters",
    );
    expect(hasMojibakeText("ÙˆØ³Ø·")).toBe(true);
  });
});

describe("authoritative catalog source", () => {
  it("matches the verified category, product, and variant counts", () => {
    const source = validateCatalogSource();

    expect(categories).toHaveLength(EXPECTED_CATALOG_COUNTS.categories);
    expect(products).toHaveLength(EXPECTED_CATALOG_COUNTS.products);
    expect(source.variantPairs).toHaveLength(EXPECTED_CATALOG_COUNTS.variants);
    expect(source.variantCounts).toEqual(EXPECTED_VARIANT_COUNTS);
  });

  it("uses the standard Arabic variant names", () => {
    for (const product of products) {
      for (const variant of product.variants) {
        expect(variant.name).toBe(
          {
            medium: "وسط",
            large: "كبير",
            xl: "كبير أوي",
          }[variant.slug],
        );
      }
    }
  });
});

describe("generated catalog repair SQL", () => {
  const sql = buildCatalogRepairSql();

  it("is ASCII-only", () => {
    expect(() => assertAsciiSql(sql, "repair SQL")).not.toThrow();
    expect(sql).not.toMatch(/[^\x00-\x7F]/);
  });

  it("creates and verifies the private backup before starting the repair", () => {
    const backupIndex = sql.indexOf(
      "create schema if not exists catalog_text_repair_backup",
    );
    const backupVerificationIndex = sql.indexOf("Backup verification failed");
    const beginIndex = sql.indexOf("\nbegin;");

    expect(backupIndex).toBeGreaterThan(-1);
    expect(backupVerificationIndex).toBeGreaterThan(backupIndex);
    expect(beginIndex).toBeGreaterThan(backupVerificationIndex);
    expect(sql).toContain(
      "revoke all on schema catalog_text_repair_backup from public",
    );
    expect(sql).toContain(
      "revoke all on all tables in schema catalog_text_repair_backup from public",
    );
  });

  it("updates only the allowed text columns by stable slugs", () => {
    expect(sql).toContain("update public.categories as c");
    expect(sql).toContain("update public.products as p");
    expect(sql).toContain("update public.product_variants as pv");
    expect(sql).toContain("where c.slug = v.slug");
    expect(sql).toContain("where p.slug = v.slug");
    expect(sql).toContain("pv.slug = v.variant_slug");

    const executableSql = sql
      .split("\n")
      .filter((line) => !line.trimStart().startsWith("--"))
      .join("\n");
    const updateStatements = executableSql.match(/update public\.[\s\S]*?;/g) ?? [];
    expect(updateStatements).toHaveLength(3);

    for (const statement of updateStatements) {
      const fromIndex = statement.search(/\nfrom\b/);
      const setClause = statement.slice(
        statement.indexOf("set "),
        fromIndex === -1 ? statement.length : fromIndex,
      );
      expect(setClause).not.toMatch(
        /\b(base_price|price|image_path|is_featured|is_active|sort_order|id|slug|product_id|category_id)\b/,
      );
    }
  });

  it("contains every authoritative slug and all 81 variant rows", () => {
    for (const category of categories) {
      expect(sql).toContain(`'${category.slug}'`);
      expect(sql).toContain(sqlUnicodeText(category.name));
      expect(sql).toContain(sqlUnicodeText(category.description));
    }
    for (const product of products) {
      expect(sql).toContain(`'${product.slug}'`);
      expect(sql).toContain(sqlUnicodeText(product.name));
      expect(sql).toContain(sqlUnicodeText(product.description));

      for (const variant of product.variants) {
        expect(sql).toContain(sqlUnicodeText(variant.name));
      }
    }

    const variantUpdateRows = sql
      .split("\n")
      .filter((line) => /^  \('.+', '(medium|large|xl)', U&'/.test(line));
    expect(variantUpdateRows).toHaveLength(81);
  });

  it("includes exact-count, Arabic-presence, and mojibake assertions", () => {
    expect(sql).toContain("<> 10");
    expect(sql).toContain("<> 68");
    expect(sql).toContain("<> 81");
    expect(sql).toContain("Category slugs do not match");
    expect(sql).toContain("Product slugs do not match");
    expect(sql).toContain("Product variant slug pairs do not match");
    expect(sql).toContain("missing Arabic or mojibake characters");
    expect(sql).toContain("U&'[\\0600-\\06FF]'");
    expect(sql).toContain("U&'[\\00D8\\00D9\\0080-\\009F\\FFFD]'");
  });

  it("keeps the generated artifact in sync with the source", () => {
    const generated = readFileSync(
      join(process.cwd(), "supabase", "repair-catalog-text.sql"),
      "utf8",
    ).replaceAll("\r\n", "\n");

    expect(generated).toBe(sql);
  });
});

describe("generated SQL artifacts", () => {
  it("keeps the seed and repair script ASCII-only", () => {
    for (const file of [
      "supabase/seed.sql",
      "supabase/repair-catalog-text.sql",
    ]) {
      const content = readFileSync(join(process.cwd(), file), "utf8");
      expect(() => assertAsciiSql(content, file)).not.toThrow();
      expect(content).toContain("U&'");
    }
  });

  it("sets UTF-8 client encoding in the generated seed", () => {
    const seed = readFileSync(
      join(process.cwd(), "supabase", "seed.sql"),
      "utf8",
    );

    expect(seed).toContain("set local client_encoding = 'UTF8';");
    expect(seed).toContain("U&'\\0628\\0631\\062C\\0631'");
    expect(seed).toContain("U&'\\0648\\0633\\0637'");
  });

  it("keeps the generated seed row counts intact", () => {
    const seed = readFileSync(
      join(process.cwd(), "supabase", "seed.sql"),
      "utf8",
    );

    expect(seed.match(/^insert into public\.categories/gm)).toHaveLength(10);
    expect(seed.match(/^insert into public\.products/gm)).toHaveLength(68);
    expect(seed.match(/^  \(U&'/gm)).toHaveLength(81);
  });
});
