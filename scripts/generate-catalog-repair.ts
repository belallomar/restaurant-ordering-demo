import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { buildCatalogRepairSql } from "./catalog-repair-sql";
import { assertAsciiSql } from "./sql-encoding";

const sql = buildCatalogRepairSql();
assertAsciiSql(sql, "repair-catalog-text.sql");

const targetDirectory = resolve(process.cwd(), "supabase");
mkdirSync(targetDirectory, { recursive: true });

const target = resolve(targetDirectory, "repair-catalog-text.sql");
writeFileSync(target, sql, "utf8");

console.log(
  `Wrote ${target} (${sql.split("\n").length - 1} lines, ASCII-only).`,
);
