const ARABIC_TEXT_PATTERN = /[\u0600-\u06FF]/u;
const MOJIBAKE_TEXT_PATTERN = /[\u00D8\u00D9\u0080-\u009F\uFFFD]/u;
const ASCII_TEXT_PATTERN = /^[\x20-\x7E]*$/u;

/**
 * Returns human-readable problems with a catalog text value.
 *
 * The mojibake check covers the UTF-8-read-as-Windows-1252 signature seen in
 * production: Arabic UTF-8 lead bytes become U+00D8/U+00D9, and undefined
 * Windows-1252 bytes can become C1 controls. U+FFFD catches lossy decoding.
 */
export function describeTextEncodingProblems(value: string): string[] {
  const problems: string[] = [];

  if (value.trim().length === 0) {
    problems.push("empty value");
  }
  if (!ARABIC_TEXT_PATTERN.test(value)) {
    problems.push("missing Arabic characters");
  }
  if (MOJIBAKE_TEXT_PATTERN.test(value)) {
    problems.push("contains mojibake or replacement characters");
  }

  return problems;
}

export function hasArabicText(value: string): boolean {
  return ARABIC_TEXT_PATTERN.test(value);
}

export function hasMojibakeText(value: string): boolean {
  return MOJIBAKE_TEXT_PATTERN.test(value);
}

export function assertCleanArabicText(value: string, label: string): void {
  const problems = describeTextEncodingProblems(value);
  if (problems.length > 0) {
    throw new Error(`${label}: ${problems.join(", ")}.`);
  }
}

/**
 * Emits an ASCII-only PostgreSQL Unicode string literal.
 *
 * Arabic and every other non-ASCII or control character is escaped as \XXXX
 * (or \+XXXXXX outside the BMP), so the SQL file is immune to ANSI/Windows-1252
 * readers and import clients. Single quotes are doubled and backslashes are
 * escaped because backslash is PostgreSQL's default U& escape character.
 */
export function sqlUnicodeText(value: string): string {
  let encoded = "U&'";

  for (const character of value) {
    const codePoint = character.codePointAt(0);
    if (codePoint === undefined) continue;

    if (character === "'") {
      encoded += "''";
    } else if (character === "\\") {
      encoded += "\\\\";
    } else if (codePoint >= 0x20 && codePoint <= 0x7e) {
      encoded += character;
    } else if (codePoint <= 0xffff) {
      encoded += `\\${codePoint.toString(16).toUpperCase().padStart(4, "0")}`;
    } else {
      encoded += `\\+${codePoint.toString(16).toUpperCase().padStart(6, "0")}`;
    }
  }

  return `${encoded}'`;
}

export function sqlNullableUnicodeText(
  value: string | null | undefined,
): string {
  if (value === null || value === undefined) return "null";
  return sqlUnicodeText(value);
}

/**
 * Emits a plain ASCII SQL string literal for slugs and other trusted ASCII
 * identifiers. Never use this for Arabic display text.
 */
export function sqlAsciiText(value: string): string {
  if (!ASCII_TEXT_PATTERN.test(value)) {
    throw new Error(
      `Expected an ASCII-only SQL literal, received non-ASCII text: ${JSON.stringify(value)}`,
    );
  }

  return `'${value.replace(/'/g, "''")}'`;
}

export function assertAsciiSql(sql: string, label: string): void {
  const offending = Array.from(sql).find(
    (character) => (character.codePointAt(0) ?? 0) > 0x7f,
  );

  if (offending !== undefined) {
    const codePoint = offending.codePointAt(0) ?? 0;
    throw new Error(
      `${label} contains non-ASCII character U+${codePoint
        .toString(16)
        .toUpperCase()
        .padStart(4, "0")}.`,
    );
  }
}
