import { describe, expect, it } from "vitest";
import { MockPaymentProvider } from "@/lib/payments/mock";
import { getPaymentProvider } from "@/lib/payments";
import type { PaymentRequest } from "@/lib/payments/types";

const request: PaymentRequest = {
  orderId: "00000000-0000-4000-8000-000000000001",
  orderNumber: "M261210-1001",
  amount: 4400,
  currency: "EGP",
  customer: { name: "أحمد محمد", phone: "01012345678" },
};

describe("mock payment provider", () => {
  it("returns a demo-only paid result without any gateway call", async () => {
    const provider = new MockPaymentProvider();
    const result = await provider.createPayment(request);
    expect(result.status).toBe("mock_paid");
    expect(result.provider).toBe("mock");
    expect(result.reference).toContain(request.orderNumber);
    expect(result.reference.startsWith("MOCK-")).toBe(true);
    expect(result.message).toContain("تجريبي");
  });

  it("rejects non-positive amounts", async () => {
    const provider = new MockPaymentProvider();
    const result = await provider.createPayment({ ...request, amount: 0 });
    expect(result.status).toBe("failed");
  });

  it("only exposes the mock provider in the demo build", () => {
    const provider = getPaymentProvider();
    expect(provider.id).toBe("mock");
    expect(provider.enabled).toBe(true);
  });
});
