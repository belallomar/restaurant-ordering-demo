import { describe, expect, it } from "vitest";
import {
  calculateDeliveryFee,
  calculateOrderTotal,
  DELIVERY_FEE,
  FREE_DELIVERY_THRESHOLD,
  MAX_LINE_QUANTITY,
  ORDER_STATUSES,
  isOrderStatus,
} from "@/lib/order-config";

describe("order totals", () => {
  it("charges delivery below the free-delivery threshold", () => {
    expect(calculateDeliveryFee(0, "delivery")).toBe(DELIVERY_FEE);
    expect(calculateDeliveryFee(10_000, "delivery")).toBe(DELIVERY_FEE);
    expect(calculateDeliveryFee(FREE_DELIVERY_THRESHOLD - 1, "delivery")).toBe(
      DELIVERY_FEE,
    );
  });

  it("makes delivery free at and above the threshold", () => {
    expect(calculateDeliveryFee(FREE_DELIVERY_THRESHOLD, "delivery")).toBe(0);
    expect(
      calculateDeliveryFee(FREE_DELIVERY_THRESHOLD + 5_000, "delivery"),
    ).toBe(0);
  });

  it("never charges pickup", () => {
    expect(calculateDeliveryFee(0, "pickup")).toBe(0);
    expect(calculateDeliveryFee(1_000_000, "pickup")).toBe(0);
  });

  it("returns a consistent total", () => {
    expect(calculateOrderTotal(10_000, "delivery")).toEqual({
      subtotal: 10_000,
      deliveryFee: DELIVERY_FEE,
      total: 10_000 + DELIVERY_FEE,
    });
    expect(calculateOrderTotal(30_000, "delivery")).toEqual({
      subtotal: 30_000,
      deliveryFee: 0,
      total: 30_000,
    });
    expect(calculateOrderTotal(10_000, "pickup")).toEqual({
      subtotal: 10_000,
      deliveryFee: 0,
      total: 10_000,
    });
  });
});

describe("order status", () => {
  it("recognises every allowed status and rejects unknown values", () => {
    for (const status of ORDER_STATUSES) {
      expect(isOrderStatus(status)).toBe(true);
    }
    expect(isOrderStatus("delivered")).toBe(false);
    expect(isOrderStatus("")).toBe(false);
  });

  it("keeps the quantity limit positive and sane", () => {
    expect(MAX_LINE_QUANTITY).toBeGreaterThan(1);
    expect(MAX_LINE_QUANTITY).toBeLessThanOrEqual(50);
  });
});
