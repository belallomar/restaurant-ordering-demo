"use client";

import { AlertCircle, CheckCircle2, Loader2, Save } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { buttonPrimary, labelClasses } from "@/components/ui/styles";
import {
  ORDER_STATUSES,
  ORDER_STATUS_LABELS,
  type OrderStatus,
} from "@/lib/order-config";

type OrderStatusFormProps = {
  orderId: string;
  currentStatus: string;
  paymentStatus: string;
};

export function OrderStatusForm({
  orderId,
  currentStatus,
  paymentStatus,
}: OrderStatusFormProps) {
  const router = useRouter();
  const allowedStatuses: readonly OrderStatus[] =
    paymentStatus === "paid"
      ? ORDER_STATUSES
      : paymentStatus === "refunded"
        ? ["cancelled"]
        : ["pending", "cancelled"];
  const currentAllowed = allowedStatuses.includes(currentStatus as OrderStatus);
  const currentKnown = ORDER_STATUSES.includes(currentStatus as OrderStatus);
  const [status, setStatus] = useState<string>(currentStatus);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  const paymentBlocksProgress = paymentStatus !== "paid";

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSaved(false);
    setLoading(true);

    try {
      const response = await fetch(`/api/admin/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const data = (await response.json()) as { error?: string };

      if (!response.ok) {
        setError(data.error ?? "تعذر تحديث حالة الطلب.");
        return;
      }

      setSaved(true);
      router.refresh();
    } catch {
      setError("تعذر الاتصال بالخدمة. حاول مرة أخرى.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div>
        <label htmlFor="order-status" className={labelClasses}>
          حالة الطلب
        </label>
        <select
          id="order-status"
          value={status}
          onChange={(event) => {
            setStatus(event.target.value);
            setSaved(false);
          }}
          className="w-full rounded-2xl border border-forest-900/15 bg-white px-4 py-3 text-sm font-bold text-forest-950 shadow-sm outline-none transition focus:border-brand-500 focus:ring-4 focus:ring-brand-500/15"
        >
          {!currentAllowed && currentKnown && (
            <option value={currentStatus} disabled>
              {ORDER_STATUS_LABELS[currentStatus as OrderStatus]} (الحالة
              الحالية)
            </option>
          )}
          {allowedStatuses.map((item) => (
            <option key={item} value={item}>
              {ORDER_STATUS_LABELS[item]}
            </option>
          ))}
        </select>
        {paymentBlocksProgress && (
          <p className="mt-2 text-[0.68rem] leading-5 text-forest-900/45">
            {paymentStatus === "refunded"
              ? "تم رد مبلغ الطلب، فمش متاح غير الإلغاء."
              : "تأكيد استلام التحويل مطلوب قبل نقل الطلب لحالة التجهيز."}
          </p>
        )}
      </div>

      {error && (
        <p
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs leading-5 text-red-800"
        >
          <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          {error}
        </p>
      )}

      {saved && (
        <p className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs leading-5 text-emerald-800">
          <CheckCircle2
            className="mt-0.5 size-4 shrink-0"
            aria-hidden="true"
          />
          تم تحديث الحالة.
        </p>
      )}

      <button
        type="submit"
        disabled={loading || status === currentStatus}
        className={`${buttonPrimary} w-full py-3`}
      >
        {loading ? (
          <Loader2 className="size-4 animate-spin" aria-hidden="true" />
        ) : (
          <Save className="size-4" aria-hidden="true" />
        )}
        {loading ? "جاري الحفظ..." : "حفظ الحالة"}
      </button>
      {status === currentStatus && (
        <p className="text-center text-[0.65rem] text-forest-900/40">
          اختر حالة مختلفة لتفعيل الحفظ.
        </p>
      )}
    </form>
  );
}
