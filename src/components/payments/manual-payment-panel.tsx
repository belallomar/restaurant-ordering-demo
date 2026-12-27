"use client";

import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Clock3,
  Copy,
  CreditCard,
  Loader2,
  RotateCcw,
  Send,
  Smartphone,
  XCircle,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  buttonPrimary,
  buttonSecondary,
  inputClasses,
  labelClasses,
} from "@/components/ui/styles";
import { formatDate, formatMoney } from "@/lib/money";
import type { ManualPaymentSubmissionRow } from "@/lib/orders/types";
import {
  canSubmitTransfer,
  INSTAPAY_HANDLE,
} from "@/lib/payments/manual";

type ManualPaymentPanelProps = {
  orderId: string;
  orderNumber: string;
  total: number;
  paymentStatus: string;
  reviewNote: string | null;
  submissions: ManualPaymentSubmissionRow[];
  cancelled: boolean;
};

export function ManualPaymentPanel({
  orderId,
  orderNumber,
  total,
  paymentStatus,
  reviewNote,
  submissions,
  cancelled,
}: ManualPaymentPanelProps) {
  const router = useRouter();
  const pendingSubmission =
    submissions.find((submission) => submission.status === "pending") ?? null;
  const approvedSubmission =
    submissions.find((submission) => submission.status === "approved") ?? null;
  const latestRejected =
    submissions.find((submission) => submission.status === "rejected") ?? null;

  const [senderName, setSenderName] = useState(
    latestRejected?.sender_name ?? "",
  );
  const [reference, setReference] = useState(latestRejected?.reference ?? "");
  const [note, setNote] = useState(latestRejected?.customer_note ?? "");
  const [copied, setCopied] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const showForm = canSubmitTransfer(paymentStatus) && !cancelled;

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(INSTAPAY_HANDLE);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const response = await fetch(`/api/orders/${orderId}/payment`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          senderName,
          reference,
          note: note.trim() || undefined,
        }),
      });
      const data = (await response.json()) as { error?: string };

      if (!response.ok) {
        setError(data.error ?? "تعذر إرسال بيانات التحويل. حاول مرة أخرى.");
        return;
      }

      router.refresh();
    } catch {
      setError("تعذر الاتصال بالخدمة. تأكد من اتصالك وحاول مرة أخرى.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="overflow-hidden rounded-[1.75rem] border border-forest-900/10 bg-white">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-forest-900/10 px-5 py-4 sm:px-6">
        <h2 className="flex items-center gap-2 text-base font-black text-forest-950">
          <CreditCard className="size-4 text-brand-600" aria-hidden="true" />
          الدفع عبر InstaPay (تحويل يدوي)
        </h2>
        <span className="rounded-full bg-cream px-3 py-1 text-[0.65rem] font-black text-forest-900/50">
          التأكيد من المطعم يدويًا
        </span>
      </div>

      <div className="p-5 sm:p-6">
        {cancelled && (
          <div className="mb-4 flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-xs leading-6 text-red-800">
            <XCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            <p>
              الطلب ده ملغي، فمش مطلوب منك تحويل. لو كنت حوّلت مبلغ قبل
              الإلغاء، تواصل مع الفرع عشان يراجعوه ويردّوه يدويًا لو لازم.
            </p>
          </div>
        )}

        {showForm && (
          <div className="grid gap-5 lg:grid-cols-[1fr_1.1fr]">
            <div className="space-y-3">
              {paymentStatus === "rejected" && (
                <div className="flex items-start gap-2 rounded-2xl border border-red-200 bg-red-50 p-4 text-xs leading-6 text-red-800">
                  <XCircle
                    className="mt-0.5 size-4 shrink-0"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="font-black">بيانات التحويل السابقة مرفوضة</p>
                    <p className="mt-1">
                      {reviewNote ??
                        "راجع بيانات التحويل أو تواصل مع الفرع، وبعدها ابعت البيانات الصحيحة."}
                    </p>
                  </div>
                </div>
              )}

              <div className="rounded-2xl border border-forest-900/10 bg-cream/70 p-4">
                <p className="text-xs font-bold text-forest-900/50">
                  ١ · حوّل المبلغ بالظبط
                </p>
                <p className="mt-1 text-2xl font-black text-forest-950">
                  {formatMoney(total)}
                </p>
                <p className="mt-3 text-xs font-bold text-forest-900/50">
                  ٢ · إلى حساب InstaPay
                </p>
                <div className="mt-1.5 flex flex-wrap items-center gap-2">
                  <span
                    className="select-all break-all rounded-xl border border-forest-900/10 bg-white px-3 py-2 font-mono text-sm font-black text-forest-950"
                    dir="ltr"
                  >
                    {INSTAPAY_HANDLE}
                  </span>
                  <button
                    type="button"
                    onClick={() => void handleCopy()}
                    className={`${buttonSecondary} px-3 py-2 text-xs`}
                  >
                    {copied ? (
                      <Check className="size-3.5" aria-hidden="true" />
                    ) : (
                      <Copy className="size-3.5" aria-hidden="true" />
                    )}
                    {copied ? "تم النسخ" : "نسخ الحساب"}
                  </button>
                </div>
                <p className="mt-3 text-xs font-bold text-forest-900/50">
                  ٣ · اكتب رقم الطلب في ملاحظات التحويل
                </p>
                <p
                  className="mt-1 inline-flex rounded-xl border border-forest-900/10 bg-white px-3 py-2 font-mono text-sm font-black text-forest-950"
                  dir="ltr"
                >
                  {orderNumber}
                </p>
              </div>

              <div className="flex items-start gap-2 rounded-2xl border border-amber-200 bg-amber-50 p-3 text-[0.7rem] leading-5 text-amber-900">
                <AlertTriangle
                  className="mt-0.5 size-4 shrink-0"
                  aria-hidden="true"
                />
                <p>
                  التحويل اليدوي مش بيتأكد تلقائيًا. لو المبلغ مختلف أو التحويل
                  مش ظاهر، فريق المطعم هيراجعه ويتواصل معك، وأي استرداد بيتم
                  يدويًا من المطعم مش من الموقع.
                </p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="rounded-2xl border border-forest-900/10 bg-white p-4">
              <p className="text-sm font-black text-forest-950">
                بعد ما تحوّل، ابعت بيانات التحويل للمراجعة
              </p>
              <div className="mt-4 space-y-3">
                <div>
                  <label htmlFor="senderName" className={labelClasses}>
                    اسم المُحوِّل كما هو في InstaPay
                  </label>
                  <input
                    id="senderName"
                    name="senderName"
                    type="text"
                    required
                    minLength={2}
                    maxLength={80}
                    value={senderName}
                    onChange={(event) => setSenderName(event.target.value)}
                    disabled={submitting}
                    className={inputClasses}
                    placeholder="مثال: أحمد محمد"
                  />
                </div>
                <div>
                  <label htmlFor="reference" className={labelClasses}>
                    رقم أو مرجع العملية
                  </label>
                  <input
                    id="reference"
                    name="reference"
                    type="text"
                    required
                    minLength={4}
                    maxLength={100}
                    value={reference}
                    onChange={(event) => setReference(event.target.value)}
                    disabled={submitting}
                    dir="ltr"
                    className={`${inputClasses} text-left`}
                    placeholder="مثال: 123456789012"
                  />
                </div>
                <div>
                  <label htmlFor="paymentNote" className={labelClasses}>
                    ملاحظة للمطعم{" "}
                    <span className="font-normal text-forest-900/40">
                      (اختياري)
                    </span>
                  </label>
                  <textarea
                    id="paymentNote"
                    name="paymentNote"
                    rows={2}
                    maxLength={300}
                    value={note}
                    onChange={(event) => setNote(event.target.value)}
                    disabled={submitting}
                    className={inputClasses}
                    placeholder="مثال: حوّلت من رقم مختلف..."
                  />
                </div>
              </div>

              {error && (
                <p
                  role="alert"
                  className="mt-3 rounded-2xl border border-red-200 bg-red-50 p-3 text-xs leading-6 text-red-800"
                >
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className={`${buttonPrimary} mt-4 w-full py-3`}
              >
                {submitting ? (
                  <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                ) : (
                  <Send className="size-4" aria-hidden="true" />
                )}
                {submitting
                  ? "جاري إرسال بيانات التحويل..."
                  : "إرسال بيانات التحويل للمراجعة"}
              </button>
              <p className="mt-3 text-center text-[0.65rem] leading-5 text-forest-900/40">
                بيانات التحويل بتوصل لفريق المطعم بس، وبيتم تأكيد الدفع يدويًا.
              </p>
            </form>
          </div>
        )}

        {paymentStatus === "payment_review" && (
          <div>
            <div className="flex items-start gap-3 rounded-2xl border border-sky-200 bg-sky-50 p-4">
              <Clock3
                className="mt-0.5 size-5 shrink-0 text-sky-700"
                aria-hidden="true"
              />
              <div>
                <p className="text-sm font-black text-sky-950">
                  بيانات التحويل مستلمة وبانتظار مراجعة المطعم
                </p>
                <p className="mt-1 text-xs leading-6 text-sky-900/75">
                  فريق المطعم هيراجع التحويل في حساب InstaPay ويأكد الدفع
                  يدويًا. أول ما يتم التأكيد حالة الطلب هتتحدث هنا، ومش محتاج
                  تبعت البيانات تاني.
                </p>
              </div>
            </div>

            {pendingSubmission && (
              <dl className="mt-4 grid gap-2 rounded-2xl bg-cream p-4 text-xs sm:grid-cols-3">
                <div>
                  <dt className="text-forest-900/45">اسم المُحوِّل</dt>
                  <dd className="mt-1 break-words font-black text-forest-950">
                    {pendingSubmission.sender_name}
                  </dd>
                </div>
                <div>
                  <dt className="text-forest-900/45">مرجع العملية</dt>
                  <dd
                    className="mt-1 break-all font-mono font-bold text-forest-950"
                    dir="ltr"
                  >
                    {pendingSubmission.reference}
                  </dd>
                </div>
                <div>
                  <dt className="text-forest-900/45">وقت الإرسال</dt>
                  <dd className="mt-1 font-bold text-forest-950">
                    {formatDate(pendingSubmission.created_at)}
                  </dd>
                </div>
                {pendingSubmission.customer_note && (
                  <div className="sm:col-span-3">
                    <dt className="text-forest-900/45">ملاحظتك</dt>
                    <dd className="mt-1 whitespace-pre-wrap leading-6 text-forest-900/70">
                      {pendingSubmission.customer_note}
                    </dd>
                  </div>
                )}
              </dl>
            )}

            <div className="mt-4 flex flex-wrap items-center gap-2 rounded-2xl border border-forest-900/10 bg-white p-3 text-xs text-forest-900/60">
              <Smartphone className="size-4 shrink-0 text-brand-600" aria-hidden="true" />
              <span>المطلوب كان</span>
              <span className="font-black text-forest-950">
                {formatMoney(total)}
              </span>
              <span>على</span>
              <span className="font-mono font-black text-forest-950" dir="ltr">
                {INSTAPAY_HANDLE}
              </span>
            </div>
          </div>
        )}

        {paymentStatus === "paid" && (
          <div>
            <div className="flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4">
              <CheckCircle2
                className="mt-0.5 size-5 shrink-0 text-emerald-600"
                aria-hidden="true"
              />
              <div>
                <p className="text-sm font-black text-emerald-950">
                  تم تأكيد استلام التحويل
                </p>
                <p className="mt-1 text-xs leading-6 text-emerald-900/75">
                  المطعم أكد استلام {formatMoney(total)} يدويًا. الطلب دلوقتي
                  جاهز للمراجعة والتجهيز.
                </p>
              </div>
            </div>
            {reviewNote && (
              <p className="mt-3 rounded-2xl bg-cream p-3 text-xs leading-6 text-forest-900/65">
                ملاحظة المطعم: {reviewNote}
              </p>
            )}
            {approvedSubmission && (
              <dl className="mt-4 grid gap-2 rounded-2xl bg-cream p-4 text-xs sm:grid-cols-3">
                <div>
                  <dt className="text-forest-900/45">اسم المُحوِّل</dt>
                  <dd className="mt-1 break-words font-black text-forest-950">
                    {approvedSubmission.sender_name}
                  </dd>
                </div>
                <div>
                  <dt className="text-forest-900/45">مرجع العملية</dt>
                  <dd
                    className="mt-1 break-all font-mono font-bold text-forest-950"
                    dir="ltr"
                  >
                    {approvedSubmission.reference}
                  </dd>
                </div>
                <div>
                  <dt className="text-forest-900/45">تم التأكيد</dt>
                  <dd className="mt-1 font-bold text-forest-950">
                    {approvedSubmission.reviewed_at
                      ? formatDate(approvedSubmission.reviewed_at)
                      : "—"}
                  </dd>
                </div>
              </dl>
            )}
          </div>
        )}

        {paymentStatus === "refunded" && (
          <div>
            <div className="flex items-start gap-3 rounded-2xl border border-stone-200 bg-stone-50 p-4">
              <RotateCcw
                className="mt-0.5 size-5 shrink-0 text-stone-600"
                aria-hidden="true"
              />
              <div>
                <p className="text-sm font-black text-stone-900">
                  تم تسجيل رد مبلغ الطلب
                </p>
                <p className="mt-1 text-xs leading-6 text-stone-700">
                  المطعم سجّل إن {formatMoney(total)} اتردت لك يدويًا من حساب
                  InstaPay الخاص بالمطعم. لو لسه واصلش التحويل، تواصل مع الفرع.
                </p>
              </div>
            </div>
            {reviewNote && (
              <p className="mt-3 rounded-2xl bg-cream p-3 text-xs leading-6 text-forest-900/65">
                ملاحظة المطعم: {reviewNote}
              </p>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
