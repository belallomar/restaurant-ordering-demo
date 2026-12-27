import { describe, expect, it } from "vitest";
import {
  categoryInputSchema,
  checkoutSchema,
  manualPaymentReviewSchema,
  manualPaymentSubmissionSchema,
  orderStatusSchema,
  productInputSchema,
} from "@/lib/validation";

const submissionId = "00000000-0000-4000-8000-000000000123";

const validCheckout = {
  items: [
    { productSlug: "burger-supreme-beef", quantity: 1 },
    { productSlug: "grilled-liver", variantSlug: "large", quantity: 2 },
  ],
  customerName: "أحمد محمد",
  phone: "01012345678",
  address: "شارع النيل، المعادي، القاهرة، عمارة ١٢",
  notes: "بدون بصل",
  orderType: "delivery",
};

describe("checkout validation", () => {
  it("accepts a valid delivery order", () => {
    const result = checkoutSchema.safeParse(validCheckout);
    expect(result.success).toBe(true);
  });

  it("accepts pickup without an address", () => {
    const result = checkoutSchema.safeParse({
      ...validCheckout,
      orderType: "pickup",
      address: undefined,
    });
    expect(result.success).toBe(true);
  });

  it("requires a detailed address for delivery", () => {
    const result = checkoutSchema.safeParse({
      ...validCheckout,
      address: "بيت",
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0]?.path).toEqual(["address"]);
    }
  });

  it("rejects an empty cart", () => {
    expect(
      checkoutSchema.safeParse({ ...validCheckout, items: [] }).success,
    ).toBe(false);
  });

  it("rejects invalid quantities", () => {
    for (const quantity of [0, -1, 21, 1.5]) {
      const result = checkoutSchema.safeParse({
        ...validCheckout,
        items: [{ productSlug: "burger-supreme-beef", quantity }],
      });
      expect(result.success, String(quantity)).toBe(false);
    }
  });

  it("rejects invalid phone numbers and names", () => {
    expect(
      checkoutSchema.safeParse({ ...validCheckout, phone: "abc" }).success,
    ).toBe(false);
    expect(
      checkoutSchema.safeParse({ ...validCheckout, customerName: "أح" })
        .success,
    ).toBe(false);
  });

  it("rejects unsupported variants and order types", () => {
    expect(
      checkoutSchema.safeParse({
        ...validCheckout,
        items: [
          { productSlug: "burger-supreme-beef", variantSlug: "xxl", quantity: 1 },
        ],
      }).success,
    ).toBe(false);
    expect(
      checkoutSchema.safeParse({ ...validCheckout, orderType: "dine-in" })
        .success,
    ).toBe(false);
  });

  it("caps line items at 30", () => {
    const items = Array.from({ length: 31 }, () => ({
      productSlug: "burger-supreme-beef",
      quantity: 1,
    }));
    expect(checkoutSchema.safeParse({ ...validCheckout, items }).success).toBe(
      false,
    );
  });

  it("creates an order without any payment gateway identifier", () => {
    expect(checkoutSchema.safeParse(validCheckout).success).toBe(true);
    expect(
      checkoutSchema.safeParse({ ...validCheckout, paymentId: "not-a-uuid" })
        .success,
    ).toBe(true);
  });
});

describe("manual InstaPay transfer validation", () => {
  it("accepts sender name, transfer reference, and optional note", () => {
    const result = manualPaymentSubmissionSchema.safeParse({
      senderName: "  أحمد محمد  ",
      reference: "  TRX-123456  ",
      note: "تم التحويل من محفظة مختلفة",
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.senderName).toBe("أحمد محمد");
      expect(result.data.reference).toBe("TRX-123456");
    }
  });

  it("rejects short sender names and references", () => {
    expect(
      manualPaymentSubmissionSchema.safeParse({
        senderName: "أ",
        reference: "123456",
      }).success,
    ).toBe(false);
    expect(
      manualPaymentSubmissionSchema.safeParse({
        senderName: "أحمد محمد",
        reference: "123",
      }).success,
    ).toBe(false);
    expect(
      manualPaymentSubmissionSchema.safeParse({
        senderName: "أحمد محمد",
        reference: "123456",
        note: "x".repeat(301),
      }).success,
    ).toBe(false);
  });

  it("requires a submission id and note to reject a transfer", () => {
    expect(
      manualPaymentReviewSchema.safeParse({
        action: "reject",
        submissionId,
        note: "المرجع غير صحيح",
      }).success,
    ).toBe(true);
    expect(
      manualPaymentReviewSchema.safeParse({
        action: "reject",
        submissionId,
        note: "لا",
      }).success,
    ).toBe(false);
    expect(
      manualPaymentReviewSchema.safeParse({
        action: "reject",
        note: "المرجع غير صحيح",
      }).success,
    ).toBe(false);
  });

  it("requires a submission id to approve but not to record a refund", () => {
    expect(
      manualPaymentReviewSchema.safeParse({ action: "approve" }).success,
    ).toBe(false);
    expect(
      manualPaymentReviewSchema.safeParse({ action: "approve", submissionId })
        .success,
    ).toBe(true);
    expect(
      manualPaymentReviewSchema.safeParse({
        action: "refund",
        note: "تم الرد يدويًا من InstaPay",
      }).success,
    ).toBe(true);
  });
});

describe("admin validation", () => {
  const categoryId = "6f1c8f34-8d8d-4d78-9d0e-3f3a1f0f9d21";

  it("accepts a product with fixed variant slugs", () => {
    const result = productInputSchema.safeParse({
      name: "برجر اختبار",
      slug: "test-burger",
      description: "وصف",
      categoryId,
      basePrice: 5000,
      variants: [
        { slug: "medium", price: 4400 },
        { slug: "large", price: 6600 },
      ],
      isActive: true,
      isFeatured: false,
    });
    expect(result.success).toBe(true);
  });

  it("rejects bad slugs, prices, and categories", () => {
    const base = {
      name: "برجر اختبار",
      slug: "test-burger",
      categoryId,
      basePrice: 5000,
      variants: [],
      isActive: true,
      isFeatured: false,
    };
    expect(productInputSchema.safeParse({ ...base, slug: "bad slug" }).success).toBe(
      false,
    );
    expect(productInputSchema.safeParse({ ...base, categoryId: "nope" }).success).toBe(
      false,
    );
    expect(productInputSchema.safeParse({ ...base, basePrice: -1 }).success).toBe(
      false,
    );
    expect(
      productInputSchema.safeParse({
        ...base,
        variants: [
          { slug: "medium", price: 1 },
          { slug: "large", price: 2 },
          { slug: "xl", price: 3 },
          { slug: "medium", price: 4 },
        ],
      }).success,
    ).toBe(false);
  });

  it("validates category image paths", () => {
    const base = {
      name: "قسم اختبار",
      slug: "test-category",
      sortOrder: 1,
      isActive: true,
    };
    expect(
      categoryInputSchema.safeParse({
        ...base,
        imagePath: "/images/menu/01-burgers.jpg",
      }).success,
    ).toBe(true);
    expect(
      categoryInputSchema.safeParse({
        ...base,
        imagePath: "https://example.com/stock.jpg",
      }).success,
    ).toBe(false);
  });

  it("accepts only known order statuses", () => {
    expect(orderStatusSchema.safeParse({ status: "preparing" }).success).toBe(
      true,
    );
    expect(orderStatusSchema.safeParse({ status: "shipped" }).success).toBe(
      false,
    );
  });
});
