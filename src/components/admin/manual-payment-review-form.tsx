"use client";

import {
  AlertCircle,
  CheckCircle2,
  Clock3,
  Loader2,
  RotateCcw,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  buttonDanger,
  buttonPrimary,
  buttonSecondary,
  inputClasses,
  labelClasses,
} from "@/components/ui/styles";
import { formatDate, formatMoney } from "@/lib/money";
import type { ManualPaymentSubmissionRow } from "@/lib/orders/types";
import type { ManualPaymentAction } from "@/lib/payments/manual";
import { INSTAPAY_HANDLE } from "@/lib/payments/manual";

type ManualPaymentReviewFormProps = {
  orderId: string;
  total: number;
  paymentStatus: string;
  reviewNote: string | null;
  submissions: ManualPaymentSubmissionRow[];
  orderCancelled: boolean;
};

const TONE_STYLES = {
  amber: "border-amber-200 bg-amber-50 text-amber-900",
  sky: "border-sky-200 bg-sky-50 text-sky-900",
  emerald: "border-emerald-200 bg-emerald-50 text-emerald-900",
  red: "border-red-200 bg-red-50 text-red-900",
  stone: "border-stone-200 bg-stone-50 text-stone-800",
} as const;

function SubmissionDetails({
  submission,
}: {
  submission: ManualPaymentSubmissionRow;
}) {
  return (
    <dl className="mt-3 grid gap-3 rounded-2xl bg-cream p-4 text-xs sm:grid-cols-2">
      <div>
        <dt className="text-forest-900/45">اسم المُحوِّل في InstaPay</dt>
        <dd className="mt-1 break-words font-black text-forest-950">
          {submission.sender_name}
        </dd>
      </div>
      <div>
        <dt className="text-forest-900/45">رقم / مرجع العملية</dt>
        <dd
          className="mt-1 break-all font-mono font-black text-forest-950"
          dir="ltr"
        >
          {submission.reference}
        </dd>
      </div>
      <div>
        <dt className="text-forest-900/45">وقت الإرسال</dt>
        <dd className="mt-1 font-bold text-forest-950">
          {formatDate(submission.created_at)}
        </dd>
      </div>
      {submission.status !== "pending" && (
        <div>
          <dt className="text-forest-900/45">وقت المراجعة</dt>
          <dd className="mt-1 font-bold text-forest-950">
            {submission.reviewed_at
              ? formatDate(submission.reviewed_at)
              : "—"}
          </dd>
        </div>
      )}
      {submission.customer_note && (
        <div className="sm:col-span-2">
          <dt className="text-forest-900/45">ملاحظة العميل</dt>
          <dd className="mt-1 whitespace-pre-wrap leading-6 text-forest-900/70">
            {submission.customer_note}
          </dd>
        </div>
      )}
    </dl>
  );
}

export function ManualPaymentReviewForm({
  orderId,
  total,
  paymentStatus,
  reviewNote,
  submissions,
  orderCancelled,
}: ManualPaymentReviewFormProps) {
  const router = useRouter();
  const pendingSubmission =
    submissions.find((submission) => submission.status === "pending") ?? null;
  const approvedSubmission =
    submissions.find((submission) => submission.status === "approved") ?? null;
  const latestRejected =
    submissions.find((submission) => submission.status === "rejected") ?? null;

  const [note, setNote] = useState("");
  const [loadingAction, setLoadingAction] =
    useState<ManualPaymentAction | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const canApproveOrReject =
    paymentStatus === "payment_review" && Boolean(pendingSubmission);
  const canRefund = paymentStatus === "paid";
  const showReviewBox = canApproveOrReject || canRefund;

  async function review(
    action: ManualPaymentAction,
    submissionId: string | undefined,
  ) {
    setError(null);
    setSuccess(null);

    if (action === "reject" && note.trim().length < 3) {
      setError("اكتب سبب رفض التحويل للعميل.");
      return;
    }

    setLoadingAction(action);
    try {
      const response = await fetch(`/api/admin/orders/${orderId}/payment`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action,
          ...(submissionId ? { submissionId } : {}),
          note: note.trim() || undefined,
        }),
      });
      const data = (await response.json()) as { error?: string };

      if (!response.ok) {
        setError(data.error ?? "تعذر تحديث حالة الدفع. حاول مرة أخرى.");
        return;
      }

      setSuccess(
        action === "approve"
          ? "تم تأكيد استلام التحويل."
          : action === "reject"
            ? "تم رفض التحويل وإبلاغ العميل بالسبب."
            : "تم تسجيل رد المبلغ يدويًا.",
      );
      setNote("");
      router.refresh();
    } catch {
      setError("تعذر الاتصال بالخدمة. تأكد من اتصالك وحاول مرة أخرى.");
    } finally {
      setLoadingAction(null);
    }
  }

  function handleRefund() {
    const confirmed = window.confirm(
      `تأكيد إن ${formatMoney(total)} اتردت فعليًا للعميل من حساب InstaPay؟${note.trim() ? "" : "\n\nيفضل تكتب ملاحظة للعميل عن طريقة رد المبلغ."}`,
    );
    if (!confirmed) return;
    void review("refund", undefined);
  }

  return (
    <div>
      {paymentStatus === "unpaid" && (
        <div
          className={`flex items-start gap-3 rounded-2xl border p-4 ${TONE_STYLES.amber}`}
        >
          <Clock3 className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
          <div>
            <p className="text-sm font-black">بانتظار دفع العميل</p>
            <p className="mt-1 text-xs leading-6 opacity-80">
              {orderCancelled ? (
                "الطلب ملغي قبل الدفع، فمفيش تحويل مطلوب من العميل."
              ) : (
                <>
                  العميل لازم يحوّل {formatMoney(total)} على{" "}
                  <span className="font-mono font-black" dir="ltr">
                    {INSTAPAY_HANDLE}
                  </span>{" "}
                  ويبعت بيانات التحويل من صفحة الطلب. بعدها هتظهر هنا للمراجعة.
                </>
              )}
            </p>
          </div>
        </div>
      )}

      {paymentStatus === "payment_review" && (
        <div
          className={`flex items-start gap-3 rounded-2xl border p-4 ${TONE_STYLES.sky}`}
        >
          <ShieldCheck className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
          <div>
            <p className="text-sm font-black">
              فيه تحويل بانتظار مراجعتك
            </p>
            <p className="mt-1 text-xs leading-6 opacity-80">
              راجع حساب InstaPay{" "}
              <span className="font-mono font-black" dir="ltr">
                {INSTAPAY_HANDLE}
              </span>{" "}
              وتأكد إن التحويل وصل بالمبلغ {formatMoney(total)} ومن نفس
              المُحوِّل، وبعدها أكّد أو ارفض.
            </p>
          </div>
        </div>
      )}

      {paymentStatus === "paid" && (
        <div
          className={`flex items-start gap-3 rounded-2xl border p-4 ${TONE_STYLES.emerald}`}
        >
          <CheckCircle2 className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
          <div>
            <p className="text-sm font-black">تم تأكيد استلام التحويل</p>
            <p className="mt-1 text-xs leading-6 opacity-80">
              المبلغ {formatMoney(total)} متسجل كمدفوع بعد مراجعة يدوية. لو
              احتجت ترد المبلغ للعميل، اعمله من InstaPay يدويًا وبعدين سجّل
              الرد هنا.
            </p>
          </div>
        </div>
      )}

      {paymentStatus === "rejected" && (
        <div
          className={`flex items-start gap-3 rounded-2xl border p-4 ${TONE_STYLES.red}`}
        >
          <XCircle className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
          <div>
            <p className="text-sm font-black">آخر تحويل مرفوض</p>
            <p className="mt-1 text-xs leading-6 opacity-80">
              العميل يقدر يبعت بيانات تحويل جديدة بعد تصحيح المشكلة.
            </p>
          </div>
        </div>
      )}

      {paymentStatus === "refunded" && (
        <div
          className={`flex items-start gap-3 rounded-2xl border p-4 ${TONE_STYLES.stone}`}
        >
          <RotateCcw className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
          <div>
            <p className="text-sm font-black">تم تسجيل رد المبلغ</p>
            <p className="mt-1 text-xs leading-6 opacity-80">
              المبلغ {formatMoney(total)} اترد للعميل يدويًا من InstaPay.
            </p>
          </div>
        </div>
      )}

      {paymentStatus === "payment_review" && pendingSubmission && (
        <SubmissionDetails submission={pendingSubmission} />
      )}

      {paymentStatus === "paid" && approvedSubmission && (
        <SubmissionDetails submission={approvedSubmission} />
      )}

      {paymentStatus === "rejected" && latestRejected && (
        <SubmissionDetails submission={latestRejected} />
      )}

      {reviewNote && (
        <p className="mt-3 rounded-2xl bg-cream p-3 text-xs leading-6 text-forest-900/65">
          ملاحظة مسجلة على الطلب:{" "}
          <span className="font-bold text-forest-950">{reviewNote}</span>
        </p>
      )}

      {showReviewBox && (
        <div className="mt-4 rounded-2xl border border-forest-900/10 bg-white p-4">
          <label htmlFor="payment-review-note" className={labelClasses}>
            {canApproveOrReject
              ? "ملاحظة المراجعة (مطلوبة عند الرفض)"
              : "ملاحظة رد المبلغ (اختيارية)"}
          </label>
          <textarea
            id="payment-review-note"
            rows={2}
            maxLength={300}
            value={note}
            onChange={(event) => setNote(event.target.value)}
            disabled={loadingAction !== null}
            className={inputClasses}
            placeholder={
              canApproveOrReject
                ? "مثال: التحويل وصل بالمبلغ المطلوب / المرجع غير صحيح..."
                : "مثال: تم رد المبلغ على نفس رقم المحفظة..."
            }
          />

          {error && (
            <p
              role="alert"
              className="mt-3 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs leading-5 text-red-800"
            >
              <AlertCircle
                className="mt-0.5 size-4 shrink-0"
                aria-hidden="true"
              />
              {error}
            </p>
          )}

          {success && (
            <p className="mt-3 flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs leading-5 text-emerald-800">
              <CheckCircle2
                className="mt-0.5 size-4 shrink-0"
                aria-hidden="true"
              />
              {success}
            </p>
          )}

          <div className="mt-4 flex flex-wrap gap-2">
            {canApproveOrReject && pendingSubmission && (
              <>
                <button
                  type="button"
                  onClick={() => void review("approve", pendingSubmission.id)}
                  disabled={loadingAction !== null}
                  className={buttonPrimary}
                >
                  {loadingAction === "approve" ? (
                    <Loader2
                      className="size-4 animate-spin"
                      aria-hidden="true"
                    />
                  ) : (
                    <CheckCircle2 className="size-4" aria-hidden="true" />
                  )}
                  تأكيد استلام التحويل
                </button>
                <button
                  type="button"
                  onClick={() => void review("reject", pendingSubmission.id)}
                  disabled={loadingAction !== null}
                  className={buttonDanger}
                >
                  {loadingAction === "reject" ? (
                    <Loader2
                      className="size-4 animate-spin"
                      aria-hidden="true"
                    />
                  ) : (
                    <XCircle className="size-4" aria-hidden="true" />
                  )}
                  رفض التحويل
                </button>
              </>
            )}

            {canRefund && (
              <button
                type="button"
                onClick={handleRefund}
                disabled={loadingAction !== null}
                className={buttonSecondary}
              >
                {loadingAction === "refund" ? (
                  <Loader2
                    className="size-4 animate-spin"
                    aria-hidden="true"
                  />
                ) : (
                  <RotateCcw className="size-4" aria-hidden="true" />
                )}
                تسجيل رد المبلغ
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
