import { describe, expect, it } from "vitest";
import {
  branches,
  businessContact,
  facebookPromos,
  facebookUrl,
  telHref,
} from "@/lib/business";
import { facebookImages } from "@/lib/images";

describe("verified Facebook business data", () => {
  it("keeps the verified page contact details and map location", () => {
    expect(businessContact.address).toContain("91 شارع خالد بن الوليد");
    expect(businessContact.phoneDisplay).toBe("011 18720002");
    expect(businessContact.email).toBe("mouslimgroup@gmail.com");
    expect(businessContact.deliveryHours).toContain("10:30");
    expect(businessContact.deliveryHours).toContain("3:30");
    expect(businessContact.mapUrl).toContain("31.2162895%2C30.0128899");
    expect(facebookUrl).toBe("https://www.facebook.com/MouslimSandwich");
  });

  it("formats Egyptian phone numbers for tel links", () => {
    expect(telHref("011 18720002")).toBe("tel:+201118720002");
    expect(telHref("034207076")).toBe("tel:+2034207076");
    expect(telHref("0453229077")).toBe("tel:+20453229077");
  });

  it("lists the five branches with their published phone lines", () => {
    expect(branches.map((branch) => branch.name)).toEqual([
      "سموحة",
      "سيدي بشر",
      "العجمي",
      "محطة الرمل",
      "دمنهور",
    ]);
    const allPhones = branches.flatMap((branch) => branch.phones);
    for (const phone of [
      "034207076",
      "01120008009",
      "035714525",
      "035714733",
      "01118720002",
      "01114445107",
      "01200441184",
      "033091506",
      "01145900088",
      "01200040809",
      "034808009",
      "0453229077",
      "01007040805",
    ]) {
      expect(allPhones).toContain(phone);
    }
    const agami = branches.find((branch) => branch.name === "العجمي");
    expect(agami?.note).toContain("غير مسؤولة");
  });

  it("maps every Facebook promo to a local Facebook image", () => {
    const localImages = Object.values(facebookImages).map(
      (image) => image.src,
    );
    expect(facebookPromos).toHaveLength(5);
    for (const promo of facebookPromos) {
      expect(localImages).toContain(promo.image.src);
      expect(promo.title.trim().length).toBeGreaterThan(3);
      expect(promo.price).toContain("جنيه");
    }
  });
});
