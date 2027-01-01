"use client";

import {
  ArrowLeft,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
} from "lucide-react";
import Link from "next/link";
import { useCart } from "@/components/cart/cart-provider";
import {
  buttonGhost,
  buttonPrimary,
  buttonSecondary,
} from "@/components/ui/styles";
import { formatMoney } from "@/lib/money";
import {
  FREE_DELIVERY_THRESHOLD,
  MAX_LINE_QUANTITY,
} from "@/lib/order-config";

export default function CartPage() {
  const {
    items,
    hydrated,
    itemCount,
    subtotal,
    updateQuantity,
    removeItem,
    clearCart,
  } = useCart();

  const remainingForFreeDelivery = Math.max(
    0,
    FREE_DELIVERY_THRESHOLD - subtotal,
  );

  return (
    <div className="container-page py-10 sm:py-14">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-black text-brand-700">
            خطوة واحدة قبل الطلب
          </p>
          <h1 className="mt-2 text-h1 font-black text-forest-950">
            سلة الطلبات
          </h1>
        </div>
        <Link href="/menu" className={buttonGhost}>
          أكمل التسوق
          <ArrowLeft className="size-4" aria-hidden="true" />
        </Link>
      </div>

      {!hydrated ? (
        <div
          className="mt-8 grid gap-6 lg:grid-cols-[1fr_24rem]"
          aria-busy="true"
        >
          <span className="sr-only">جاري تحميل السلة…</span>
          <div className="space-y-4">
            {[0, 1].map((item) => (
              <div
                key={item}
                className="h-32 animate-pulse rounded-[1.75rem] bg-white"
              />
            ))}
          </div>
          <div className="h-64 animate-pulse rounded-[1.75rem] bg-white" />
        </div>
      ) : items.length === 0 ? (
        <div className="mt-10 grid place-items-center rounded-[2rem] border border-forest-900/10 bg-white px-6 py-16 text-center">
          <span className="grid size-20 place-items-center rounded-full bg-cream text-brand-700">
            <ShoppingBag className="size-9" aria-hidden="true" />
          </span>
          <h2 className="mt-5 text-2xl font-black text-forest-950">
            سلتك لسه فاضية
          </h2>
          <p className="measure mt-2 text-base leading-7 text-forest-900/70">
            ابدأ من المنيو، اختار الأطباق اللي على مزاجك، وبعدها كمّل الطلب
            من هنا.
          </p>
          <Link href="/menu" className={`${buttonPrimary} mt-6`}>
            تصفح المنيو
            <ArrowLeft className="size-4" aria-hidden="true" />
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid items-start gap-6 lg:grid-cols-[1fr_24rem]">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-3 rounded-2xl bg-forest-950 px-5 py-2 ps-5 pe-3 text-sm text-white">
              <span className="font-bold">
                {itemCount} عنصر في السلة
              </span>
              <button
                type="button"
                onClick={() => {
                  if (window.confirm("تفريغ السلة بالكامل؟")) clearCart();
                }}
                className="inline-flex min-h-11 items-center rounded-full px-2 text-xs font-bold text-white/85 underline-offset-4 transition hover:text-white hover:underline"
              >
                تفريغ السلة
              </button>
            </div>

            {items.map((item) => (
              <article
                key={item.key}
                className="flex flex-col gap-4 rounded-[1.75rem] border border-forest-900/10 bg-white p-4 sm:flex-row sm:items-center sm:p-5"
              >
                <div className="brand-pattern flex h-24 w-full shrink-0 flex-col justify-between rounded-2xl bg-gradient-to-br from-brand-700 to-forest-900 p-3 text-white sm:w-28">
                  <span className="text-xs font-black text-white/85">
                    {item.categoryName}
                  </span>
                  <span className="text-lg font-black">مسلم</span>
                </div>

                <div className="min-w-0 flex-1">
                  <h2 className="truncate text-base font-black text-forest-950">
                    {item.productName}
                  </h2>
                  <p className="mt-1 text-sm font-bold text-forest-900/75">
                    {item.variantName ?? "حجم واحد"} ·{" "}
                    {formatMoney(item.unitPrice)}
                  </p>
                  <button
                    type="button"
                    onClick={() => removeItem(item.key)}
                    className="mt-1 inline-flex min-h-11 items-center gap-1.5 rounded-full px-2 -ms-2 text-xs font-bold text-red-700 transition hover:text-red-900"
                  >
                    <Trash2 className="size-3.5" aria-hidden="true" />
                    إزالة
                  </button>
                </div>

                <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        updateQuantity(item.key, item.quantity - 1)
                      }
                      className="grid size-11 place-items-center rounded-full border border-forest-900/15 bg-white transition hover:bg-cream"
                      aria-label={`تقليل كمية ${item.productName}`}
                    >
                      <Minus className="size-4" aria-hidden="true" />
                    </button>
                    <span className="min-w-8 text-center text-sm font-black text-forest-950">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        updateQuantity(item.key, item.quantity + 1)
                      }
                      disabled={item.quantity >= MAX_LINE_QUANTITY}
                      className="grid size-11 place-items-center rounded-full border border-forest-900/15 bg-white transition hover:bg-cream disabled:cursor-not-allowed disabled:opacity-40"
                      aria-label={`زيادة كمية ${item.productName}`}
                    >
                      <Plus className="size-4" aria-hidden="true" />
                    </button>
                  </div>
                  <p className="text-base font-black text-forest-950">
                    {formatMoney(item.unitPrice * item.quantity)}
                  </p>
                </div>
              </article>
            ))}
          </div>

          <aside className="lg:sticky lg:top-[calc(var(--header-height)+1rem)]">
            <div className="rounded-[1.75rem] border border-forest-900/10 bg-white p-6 shadow-[0_25px_70px_-50px_rgba(11,61,40,0.6)]">
              <h2 className="text-lg font-black text-forest-950">ملخص الطلب</h2>

              <dl className="mt-5 space-y-3 text-base">
                <div className="flex items-center justify-between gap-4">
                  <dt className="text-forest-900/70">المجموع الفرعي</dt>
                  <dd className="font-black text-forest-950">
                    {formatMoney(subtotal)}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <dt className="text-forest-900/70">التوصيل</dt>
                  <dd className="text-sm font-bold text-forest-900/75">
                    يتحسب في الخطوة التالية
                  </dd>
                </div>
              </dl>

              <div className="mt-5 rounded-2xl bg-cream p-4 text-base leading-7 text-forest-900/75">
                {remainingForFreeDelivery > 0 ? (
                  <>
                    فاضل{" "}
                    <span className="font-black text-brand-700">
                      {formatMoney(remainingForFreeDelivery)}
                    </span>{" "}
                    وتوصيل طلبك يبقى مجاني (للطلبات من{" "}
                    {formatMoney(FREE_DELIVERY_THRESHOLD)}).
                  </>
                ) : (
                  <>
                    طلبك مؤهل لتوصيل مجاني عند اختيار التوصيل من صفحة
                    إتمام الطلب.
                  </>
                )}
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-forest-900/10 pt-5">
                <span className="text-base font-bold text-forest-900/75">
                  الإجمالي المبدئي
                </span>
                <span className="text-xl font-black text-forest-950">
                  {formatMoney(subtotal)}
                </span>
              </div>

              <Link href="/checkout" className={`${buttonPrimary} mt-5 w-full`}>
                إتمام الطلب
                <ArrowLeft className="size-4" aria-hidden="true" />
              </Link>
              <Link
                href="/menu"
                className={`${buttonSecondary} mt-2 w-full`}
              >
                أضف أصناف تانية
              </Link>

              <p className="mt-4 text-center text-sm leading-6 text-forest-900/75">
                الدفع كاش عند الاستلام أو التوصيل. مفيش أي دفع أونلاين.
              </p>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
