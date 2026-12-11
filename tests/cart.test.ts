import { describe, expect, it } from "vitest";
import { cartLineKey } from "@/components/cart/cart-provider";

describe("cart line keys", () => {
  it("keys lines by product and variant", () => {
    expect(cartLineKey("burger-1", null)).toBe("burger-1::default");
    expect(cartLineKey("burger-1", "large")).toBe("burger-1::large");
    expect(cartLineKey("burger-1", "xl")).toBe("burger-1::xl");
  });

  it("keeps product slugs and variants apart", () => {
    expect(cartLineKey("a", null)).not.toBe(cartLineKey("a", "medium"));
    expect(cartLineKey("a", null)).not.toBe(cartLineKey("b", null));
  });
});
