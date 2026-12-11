import { MockPaymentProvider } from "./mock";
import type { PaymentProvider } from "./types";

const providers: Record<string, PaymentProvider> = {
  mock: new MockPaymentProvider(),
};

export function getPaymentProvider(): PaymentProvider {
  return providers.mock;
}

export type { PaymentProvider, PaymentRequest, PaymentResult } from "./types";
