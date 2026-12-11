import type { PaymentProvider, PaymentRequest, PaymentResult } from "./types";

/**
 * Demo-only provider. It never contacts a bank or a payment gateway and must
 * never be presented to customers as a real payment.
 */
export class MockPaymentProvider implements PaymentProvider {
  readonly id = "mock";
  readonly enabled = true;

  async createPayment(request: PaymentRequest): Promise<PaymentResult> {
    if (request.amount <= 0) {
      return {
        provider: this.id,
        reference: "",
        status: "failed",
        message: "قيمة الدفع غير صالحة.",
      };
    }

    return {
      provider: this.id,
      reference: `MOCK-${request.orderNumber}-${crypto.randomUUID().slice(0, 8)}`,
      status: "mock_paid",
      message: "دفع تجريبي — لم يتم خصم أي مبلغ.",
    };
  }
}
