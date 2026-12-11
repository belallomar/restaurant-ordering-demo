export type PaymentResultStatus = "mock_paid" | "pending" | "failed";

export type PaymentRequest = {
  orderId: string;
  orderNumber: string;
  amount: number;
  currency: "EGP";
  customer: {
    name: string;
    phone: string;
  };
};

export type PaymentResult = {
  provider: string;
  reference: string;
  status: PaymentResultStatus;
  message?: string;
};

export interface PaymentProvider {
  readonly id: string;
  readonly enabled: boolean;
  createPayment(request: PaymentRequest): Promise<PaymentResult>;
}
