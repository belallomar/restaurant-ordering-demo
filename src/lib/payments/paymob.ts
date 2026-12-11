import type { PaymentProvider, PaymentRequest, PaymentResult } from "./types";

export class PaymentProviderUnavailableError extends Error {
  constructor(message = "بوابة الدفع غير مفعّلة في هذه النسخة.") {
    super(message);
    this.name = "PaymentProviderUnavailableError";
  }
}

/**
 * Placeholder for a future Paymob integration. The interface is intentionally
 * inert: enabling a real provider requires server-side credentials, webhook
 * verification, idempotency, and financial reconciliation. None of that is
 * part of this demo.
 */
export class PaymobPaymentProvider implements PaymentProvider {
  readonly id = "paymob";
  readonly enabled = false;

  async createPayment(_request: PaymentRequest): Promise<PaymentResult> {
    void _request;
    throw new PaymentProviderUnavailableError(
      "بوابة Paymob غير مفعّلة. استخدم الدفع التجريبي فقط.",
    );
  }
}
