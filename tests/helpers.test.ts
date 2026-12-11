import { describe, expect, it } from "vitest";
import { egpToMinor, formatMoney, minorToEgp } from "@/lib/money";
import { safeInternalPath } from "@/lib/navigation";

describe("money helpers", () => {
  it("converts EGP to integer piastres without floating point drift", () => {
    expect(egpToMinor(44)).toBe(4400);
    expect(egpToMinor(44.5)).toBe(4450);
    expect(egpToMinor(0.1 + 0.2)).toBe(30);
    expect(minorToEgp(4450)).toBe(44.5);
  });

  it("formats piastres as Egyptian pounds", () => {
    const output = formatMoney(4450);
    expect(output).toContain("ج.م");
    expect(output).toContain("٤٤");
  });
});

describe("safe internal navigation", () => {
  it("keeps valid internal paths", () => {
    expect(safeInternalPath("/menu")).toBe("/menu");
    expect(safeInternalPath("/account/orders/abc?new=1")).toBe(
      "/account/orders/abc?new=1",
    );
  });

  it("blocks external and protocol-relative redirects", () => {
    expect(safeInternalPath("https://evil.example")).toBe("/account");
    expect(safeInternalPath("//evil.example")).toBe("/account");
    expect(safeInternalPath("javascript:alert(1)")).toBe("/account");
    expect(safeInternalPath(null)).toBe("/account");
    expect(safeInternalPath("/admin", "/account")).toBe("/admin");
    expect(safeInternalPath("menu", "/login")).toBe("/login");
  });
});
