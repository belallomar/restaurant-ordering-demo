"use client";

import {
  AlertCircle,
  ArrowLeft,
  Banknote,
  CheckCircle2,
  Loader2,
  LockKeyhole,
  ShoppingBag,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { useCart } from "@/components/cart/cart-provider";
import {
  buttonPrimary,
  buttonSecondary,
  inputClasses,
  labelClasses,
} from "@/components/ui/styles";
import { cn } from "@/lib/cn";
import { formatMoney } from "@/lib/money";
import {
  calculateOrderTotal,
  FREE_DELIVERY_THRESHOLD,
  ORDER_TYPES,
  type OrderType,
} from "@/lib/order-config";

type CheckoutFormProps = {
  defaultName: string;
  defaultPhone: string;
  email: string;
};

type OrderResponse = {
  order?: {
    id: string;
    orderNumber: string;
  };
  error?: string;
};

export function CheckoutForm({
  defaultName,
  defaultPhone,
  email,
}: CheckoutFormProps) {
  const router = useRouter();
  const { items, hydrated, subtotal, clearCart } = useCart();
  const [orderType, setOrderType] = useState<OrderType>("delivery");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const totals = useMemo(
    () => calculateOrderTotal(subtotal, orderType),
    [subtotal, orderType],
  );

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    if (items.length === 0) {
      setError("السلة فارغة. أضف صنف واحد على الأقل.");
      return;
    }

    const formData = new FormData(event.currentTarget);
    const payload = {
      items: items.map((item) => ({
        productSlug: item.productSlug,
        ...(item.variantSlug ? { variantSlug: item.variantSlug } : {}),
        quantity: item.quantity,
      })),
      customerName: String(formData.get("customerName") ?? "").trim(),
      phone: String(formData.get("phone") ?? "").trim(),
      address: String(formData.get("address") ?? "").trim(),
      notes: String(formData.get("notes") ?? "").trim(),
      orderType,
    };

    setLoading(true);
    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = (await response.json()) as OrderResponse;

      if (!response.ok || !data.order) {
        setError(data.error ?? "تعذر تأكيد الطلب. حاول مرة أخرى.");
        return;
      }

      clearCart();
      router.push(`/account/orders/${data.order.id}?new=1`);
      router.refresh();
    } catch {
      setError("تعذر الاتصال بالخدمة. تأكد من اتصالك وحاول مرة أخرى.");
    } finally {
      setLoading(false);
    }
  }

  if (!hydrated) {
    return (
      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_25rem]" aria-busy="true">
        <span className="sr-only">جاري تحميل بيانات الطلب…</span>
        <div className="h-[30rem] animate-pulse rounded-[2rem] bg-white" />
        <div className="h-80 animate-pulse rounded-[2rem] bg-white" />
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto mt-10 max-w-xl rounded-[2rem] border border-forest-900/10 bg-white p-10 text-center">
        <span className="mx-auto grid size-20 place-items-center rounded-full bg-cream text-brand-700">
          <ShoppingBag className="size-9" aria-hidden="true" />
        </span>
        <h2 className="mt-5 text-2xl font-black text-forest-950">
          مفيش حاجة تتأكد
        </h2>
        <p className="mt-2 text-base leading-7 text-forest-900/70">
          السلة فاضية. اختار أطباقك من المنيو الأول وبعدين ارجع هنا.
        </p>
        <Link href="/menu" className={`${buttonPrimary} mt-6`}>
          تصفح المنيو
          <ArrowLeft className="size-4" aria-hidden="true" />
        </Link>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      aria-busy={loading}
      className="mt-8 grid items-start gap-6 lg:grid-cols-[1fr_25rem]"
    >
      <div className="space-y-5">
        <section className="rounded-[1.75rem] border border-forest-900/10 bg-white p-5 sm:p-6">
          <div className="flex items-center gap-2">
            <span className="grid size-8 place-items-center rounded-full bg-brand-700 text-sm font-black text-white">
              ١
            </span>
            <h2 className="text-lg font-black text-forest-950">
              طريقة الاستلام
            </h2>
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {ORDER_TYPES.map((type) => {
              const selected = orderType === type.value;
              return (
                <label
                  key={type.value}
                  className={cn(
                    "relative cursor-pointer rounded-2xl border-2 p-4 transition focus-within:outline-[3px] focus-within:outline-offset-[3px] focus-within:outline-focus",
                    selected
                      ? "border-brand-700 bg-brand-50"
                      : "border-forest-900/10 bg-white hover:border-forest-900/25",
                  )}
                >
                  <input
                    type="radio"
                    name="orderType"
                    value={type.value}
                    checked={selected}
                    onChange={() => setOrderType(type.value)}
                    className="sr-only"
                  />
                  <span className="flex items-center justify-between gap-2">
                    <span className="flex items-center gap-2 text-sm font-black text-forest-950">
                      {selected ? (
                        <CheckCircle2
                          className="size-5 text-brand-700"
                          aria-hidden="true"
                        />
                      ) : (
                        <span
                          className="size-5 rounded-full border-2 border-forest-900/30"
                          aria-hidden="true"
                        />
                      )}
                      {type.label}
                    </span>
                    <span className="text-xs font-bold text-brand-700">
                      {type.value === "delivery"
                        ? subtotal >= FREE_DELIVERY_THRESHOLD
                          ? "مجاني"
                          : formatMoney(1500)
                        : "بدون رسوم"}
                    </span>
                  </span>
                  <span className="mt-1 block ps-7 text-sm leading-6 text-forest-900/75">
                    {type.value === "delivery"
                      ? "مندفع ١٥ ج.م، ومجاني للطلبات من ٢٥٠ ج.م."
                      : "هنبلغك لما الطلب يكون جاهز للاستلام."}
                  </span>
                </label>
              );
            })}
          </div>
        </section>

        <section className="rounded-[1.75rem] border border-forest-900/10 bg-white p-5 sm:p-6">
          <div className="flex items-center gap-2">
            <span className="grid size-8 place-items-center rounded-full bg-brand-700 text-sm font-black text-white">
              ٢
            </span>
            <h2 className="text-lg font-black text-forest-950">
              بيانات التواصل
            </h2>
          </div>

          {error && (
            <div
              role="alert"
              className="mt-4 flex items-start gap-2 rounded-2xl border border-red-200 bg-red-50 p-4 text-base leading-7 text-red-800"
            >
              <AlertCircle
                className="mt-0.5 size-4 shrink-0"
                aria-hidden="true"
              />
              <p>{error}</p>
            </div>
          )}

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="customerName" className={labelClasses}>
                الاسم بالكامل
              </label>
              <input
                id="customerName"
                name="customerName"
                type="text"
                required
                minLength={3}
                maxLength={80}
                defaultValue={defaultName}
                autoComplete="name"
                className={inputClasses}
              />
            </div>
            <div>
              <label htmlFor="phone" className={labelClasses}>
                رقم الهاتف
              </label>
              <input
                id="phone"
                name="phone"
                type="tel"
                required
                defaultValue={defaultPhone}
                autoComplete="tel"
                dir="ltr"
                className={inputClasses}
                placeholder="01xxxxxxxxx"
              />
            </div>
          </div>

          <p className="mt-2 text-sm leading-6 text-forest-900/75">
            هيتواصل معك الفرع على هذا الرقم لو احتاج تأكيد الطلب. الحساب:{" "}
            <span dir="ltr">{email}</span>
          </p>

          {orderType === "delivery" && (
            <div className="mt-4">
              <label htmlFor="address" className={labelClasses}>
                عنوان التوصيل
              </label>
              <textarea
                id="address"
                name="address"
                required
                minLength={10}
                maxLength={250}
                rows={3}
                autoComplete="street-address"
                className={inputClasses}
                placeholder="المحافظة، المنطقة، الشارع، رقم العقار، علامة مميزة..."
              />
            </div>
          )}

          <div className="mt-4">
            <label htmlFor="notes" className={labelClasses}>
              ملاحظات على الطلب{" "}
              <span className="font-normal text-forest-900/70">(اختياري)</span>
            </label>
            <textarea
              id="notes"
              name="notes"
              rows={2}
              maxLength={500}
              className={inputClasses}
              placeholder="مثال: بدون مخلل، صوص زيادة..."
            />
          </div>
        </section>

        <section className="rounded-[1.75rem] border border-forest-900/10 bg-white p-5 sm:p-6">
          <div className="flex items-center gap-2">
            <span className="grid size-8 place-items-center rounded-full bg-brand-700 text-sm font-black text-white">
              ٣
            </span>
            <h2 className="text-lg font-black text-forest-950">
              الدفع كاش
            </h2>
          </div>

          <div className="mt-4 flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4">
            <Banknote
              className="mt-0.5 size-5 shrink-0 text-emerald-700"
              aria-hidden="true"
            />
            <div>
              <p className="text-sm font-black text-emerald-900">
                الدفع كاش — مفيش دفع أونلاين
              </p>
              <p className="mt-1 text-base leading-7 text-emerald-800">
                الطلب هيتسجل ويظهر فورًا لفريق المطعم في لوحة الطلبات.
                هتدفع كاش عند استلام الطلب من الفرع أو عند التوصيل.
              </p>
            </div>
          </div>

          <p className="mt-3 flex items-center gap-1.5 text-sm leading-6 text-forest-900/75">
            <LockKeyhole className="size-3.5 shrink-0" aria-hidden="true" />
            الطلب محمي بتسجيل الدخول وإعادة حساب الأسعار على السيرفر.
          </p>
        </section>
      </div>

      <aside className="lg:sticky lg:top-[calc(var(--header-height)+1rem)]">
        <div className="rounded-[1.75rem] border border-forest-900/10 bg-white p-5 shadow-[0_25px_70px_-50px_rgba(11,61,40,0.6)] sm:p-6">
          <h2 className="text-lg font-black text-forest-950">ملخص الطلب</h2>

          <ul className="mt-4 max-h-72 space-y-3 overflow-y-auto ps-1">
            {items.map((item) => (
              <li
                key={item.key}
                className="flex items-start justify-between gap-3 text-base"
              >
                <div className="min-w-0">
                  <p className="truncate font-bold text-forest-950">
                    {item.productName}
                  </p>
                  <p className="mt-0.5 text-sm text-forest-900/75">
                    {item.variantName ?? "حجم واحد"} × {item.quantity}
                  </p>
                </div>
                <span className="shrink-0 font-black text-forest-950">
                  {formatMoney(item.unitPrice * item.quantity)}
                </span>
              </li>
            ))}
          </ul>

          <dl className="mt-5 space-y-2.5 border-t border-forest-900/10 pt-4 text-base">
            <div className="flex items-center justify-between gap-3">
              <dt className="text-forest-900/70">المجموع الفرعي</dt>
              <dd className="font-bold text-forest-950">
                {formatMoney(totals.subtotal)}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="text-forest-900/70">التوصيل</dt>
              <dd className="font-bold text-forest-950">
                {totals.deliveryFee === 0
                  ? "مجاني"
                  : formatMoney(totals.deliveryFee)}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-3 border-t border-forest-900/10 pt-3">
              <dt className="font-black text-forest-950">الإجمالي</dt>
              <dd className="text-xl font-black text-forest-950">
                {formatMoney(totals.total)}
              </dd>
            </div>
          </dl>

          <button
            type="submit"
            disabled={loading}
            aria-busy={loading}
            className={`${buttonPrimary} mt-5 w-full py-3.5`}
          >
            {loading ? (
              <Loader2 className="size-5 animate-spin" aria-hidden="true" />
            ) : (
              <CheckCircle2 className="size-5" aria-hidden="true" />
            )}
            {loading ? "جاري تأكيد الطلب..." : "تأكيد الطلب"}
          </button>

          <Link href="/cart" className={`${buttonSecondary} mt-2 w-full`}>
            راجع السلة
          </Link>

          <p className="mt-4 text-center text-sm leading-6 text-forest-900/75">
            الإجمالي النهائي يتحسب على السيرفر من أسعار المنيو ومنطق
            التوصيل المعتمد. الدفع كاش عند الاستلام أو التوصيل.
          </p>
        </div>
      </aside>
    </form>
  );
}
