/**
 * Manual InstaPay transfer configuration and state rules.
 *
 * This is not a payment gateway: the customer transfers money from their own
 * InstaPay app to the handle below, then submits the sender name and transfer
 * reference. Restaurant staff verify the transfer and confirm it manually in
 * the admin dashboard. Nothing here auto-verifies or auto-refunds a payment.
 */
export const DEFAULT_INSTAPAY_HANDLE = "belallwalid@instapay";

const configuredHandle = process.env.NEXT_PUBLIC_INSTAPAY_HANDLE;

export const INSTAPAY_HANDLE =
  configuredHandle?.trim() || DEFAULT_INSTAPAY_HANDLE;

export const MANUAL_PAYMENT_METHOD = "instapay_manual" as const;

export const MANUAL_PAYMENT_STATUSES = [
  "unpaid",
  "payment_review",
  "paid",
  "rejected",
  "refunded",
] as const;

export type ManualPaymentStatus = (typeof MANUAL_PAYMENT_STATUSES)[number];

export type ManualPaymentAction = "approve" | "reject" | "refund";

/** The customer can submit (or resubmit after rejection) transfer details. */
export function canSubmitTransfer(status: string): boolean {
  return status === "unpaid" || status === "rejected";
}

/** Mirrors the checks in public.admin_review_manual_payment(). */
export function canReviewPayment(
  status: string,
  action: ManualPaymentAction,
): boolean {
  if (action === "approve" || action === "reject") {
    return status === "payment_review";
  }
  return status === "paid";
}

export function requiresReviewNote(action: ManualPaymentAction): boolean {
  return action === "reject";
}
