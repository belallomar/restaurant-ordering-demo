import { describe, expect, it } from "vitest";
import {
  canReviewPayment,
  canSubmitTransfer,
  DEFAULT_INSTAPAY_HANDLE,
  INSTAPAY_HANDLE,
  MANUAL_PAYMENT_METHOD,
  MANUAL_PAYMENT_STATUSES,
  requiresReviewNote,
} from "@/lib/payments/manual";

describe("manual InstaPay payment configuration", () => {
  it("uses the restaurant InstaPay handle by default", () => {
    expect(DEFAULT_INSTAPAY_HANDLE).toBe("belallwalid@instapay");
    expect(INSTAPAY_HANDLE.length).toBeGreaterThan(0);
    expect(MANUAL_PAYMENT_METHOD).toBe("instapay_manual");
  });

  it("tracks unpaid, review, paid, rejected, and refunded states", () => {
    expect([...MANUAL_PAYMENT_STATUSES]).toEqual([
      "unpaid",
      "payment_review",
      "paid",
      "rejected",
      "refunded",
    ]);
  });
});

describe("manual transfer submission rules", () => {
  it("lets customers submit only before review or after rejection", () => {
    expect(canSubmitTransfer("unpaid")).toBe(true);
    expect(canSubmitTransfer("rejected")).toBe(true);
    for (const status of ["payment_review", "paid", "refunded"]) {
      expect(canSubmitTransfer(status), status).toBe(false);
    }
  });
});

describe("manual payment review rules", () => {
  it("only allows approve or reject while a transfer is under review", () => {
    expect(canReviewPayment("payment_review", "approve")).toBe(true);
    expect(canReviewPayment("payment_review", "reject")).toBe(true);
    for (const status of ["unpaid", "paid", "rejected", "refunded"]) {
      expect(canReviewPayment(status, "approve"), status).toBe(false);
      expect(canReviewPayment(status, "reject"), status).toBe(false);
    }
  });

  it("only allows a manual refund after the payment was confirmed", () => {
    expect(canReviewPayment("paid", "refund")).toBe(true);
    for (const status of ["unpaid", "payment_review", "rejected", "refunded"]) {
      expect(canReviewPayment(status, "refund"), status).toBe(false);
    }
  });

  it("requires a customer-facing reason when rejecting a transfer", () => {
    expect(requiresReviewNote("reject")).toBe(true);
    expect(requiresReviewNote("approve")).toBe(false);
    expect(requiresReviewNote("refund")).toBe(false);
  });
});
