import {
  ArrowLeft,
  Check,
  CheckCircle2,
  ClipboardList,
  CreditCard,
  MapPin,
  MessageSquareText,
  Phone,
  UserRound,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { OrderStatusBadge } from "@/components/orders/order-status-badge";
import { SetupNotice } from "@/components/setup-notice";
import { buttonPrimary, buttonSecondary } from "@/components/ui/styles";
import { getAuthContext } from "@/lib/auth";
import { cn } from "@/lib/cn";
import { formatDate, formatMoney } from "@/lib/money";
import { getMyOrder } from "@/lib/orders/server";
import {
  isOrderStatus,
  ORDER_STATUS_LABELS,
  type OrderStatus,
} from "@/lib/order-config";

export const metadata: Metadata = {
  title: "تفاصيل الطلب",
  description: "تفاصيل وحالة طلبك من مطعم مسلم.",
};

const allSteps: { status: OrderStatus; label: string }[] = [
  { status: "pending", label: "مراجعة" },
  { status: "confirmed", label: "تأكيد" },
  { status: "preparing", label: "تحضير" },
  { status: "ready", label: "جاهز" },
  { status: "out_for_delivery", label: "في الطريق" },
  { status: "completed", label: "تم التسليم" },
];

type OrderPageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ new?: string | string[] }>;
};

export default async function OrderDetailPage({
  params,
  searchParams,
}: OrderPageProps) {
  const { id } = await params;
  const search = await searchParams;
  const auth = await getAuthContext();

  if (!auth.configured) {
    return <SetupNotice />;
  }
  if (!auth.user) {
    redirect(`/login?next=/account/orders/${id}`);
  }

  const order = await getMyOrder(auth.user.id, id);
  if (!order) notFound();

  const isNew = Array.isArray(search.new)
    ? search.new[0] === "1"
    : search.new === "1";

  const steps =
    order.order_type === "delivery"
      ? allSteps
      : allSteps.filter((step) => step.status !== "out_for_delivery");

  const currentIndex = steps.findIndex((step) => step.status === order.status);
  const cancelled = order.status === "cancelled";

  return (
    <div className="container-page py-10 sm:py-14">
      <nav className="flex flex-wrap items-center gap-2 text-xs font-bold text-forest-900/50">
        <Link href="/account" className="transition hover:text-brand-600">
          حسابي
        </Link>
        <span aria-hidden="true">/</span>
        <Link
          href="/account/orders"
          className="transition hover:text-brand-600"
        >
          طلباتي
        </Link>
        <span aria-hidden="true">/</span>
        <span className="text-forest-950">طلب {order.order_number}</span>
      </nav>

      {isNew && (
        <div className="mt-5 flex items-start gap-3 rounded-[1.5rem] border border-emerald-200 bg-emerald-50 p-5">
          <CheckCircle2
            className="mt-0.5 size-6 shrink-0 text-emerald-600"
            aria-hidden="true"
          />
          <div>
            <p className="text-sm font-black text-emerald-900">
              تم استلام طلبك بنجاح
            </p>
            <p className="mt-1 text-xs leading-6 text-emerald-800/75">
              الطلب اتسجل بحالة «{ORDER_STATUS_LABELS.pending}». تابع الحالة
              من الصفحة دي.
            </p>
          </div>
        </div>
      )}

      <div className="mt-5 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-black tracking-[0.22em] text-brand-600">
            {order.order_type === "delivery"
              ? "طلب توصيل"
              : "استلام من الفرع"}
          </p>
          <h1 className="mt-2 text-3xl font-black text-forest-950 sm:text-4xl">
            طلب {order.order_number}
          </h1>
          <p className="mt-2 text-sm text-forest-900/50">
            {formatDate(order.created_at)}
          </p>
        </div>
        <OrderStatusBadge status={order.status} className="w-fit text-sm" />
      </div>

      <section className="mt-7 rounded-[1.75rem] border border-forest-900/10 bg-white p-5 sm:p-6">
        <h2 className="text-base font-black text-forest-950">حالة الطلب</h2>
        {cancelled ? (
          <p className="mt-4 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm font-bold text-red-800">
            تم إلغاء هذا الطلب. لو في استفسار، تواصل مع الفرع.
          </p>
        ) : (
          <div className="hide-scrollbar mt-5 overflow-x-auto pb-1">
            <ol className="flex min-w-max items-start">
              {steps.map((step, index) => {
                const done = currentIndex >= index && !cancelled;
                const current = currentIndex === index;
                return (
                  <li key={step.status} className="flex items-start">
                    <div className="flex w-20 flex-col items-center text-center sm:w-24">
                      <span
                        className={cn(
                          "grid size-9 place-items-center rounded-full border-2 text-xs font-black transition",
                          done
                            ? "border-brand-500 bg-brand-500 text-white"
                            : "border-forest-900/15 bg-white text-forest-900/35",
                          current && "ring-4 ring-brand-500/15",
                        )}
                      >
                        {done ? (
                          <Check className="size-4" aria-hidden="true" />
                        ) : (
                          index + 1
                        )}
                      </span>
                      <span
                        className={cn(
                          "mt-2 text-[0.68rem] font-bold leading-5",
                          done ? "text-forest-950" : "text-forest-900/40",
                        )}
                      >
                        {step.label}
                      </span>
                    </div>
                    {index < steps.length - 1 && (
                      <span
                        className={cn(
                          "mt-4 h-0.5 w-6 sm:w-10",
                          currentIndex > index
                            ? "bg-brand-500"
                            : "bg-forest-900/10",
                        )}
                        aria-hidden="true"
                      />
                    )}
                  </li>
                );
              })}
            </ol>
          </div>
        )}
        {!cancelled && isOrderStatus(order.status) && (
          <p className="mt-4 text-xs leading-6 text-forest-900/45">
            الحالة الحالية:{" "}
            <span className="font-black text-forest-950">
              {ORDER_STATUS_LABELS[order.status]}
            </span>
            . الحالة بتتحدث من إدارة المطعم.
          </p>
        )}
      </section>

      <div className="mt-6 grid items-start gap-6 lg:grid-cols-[1fr_23rem]">
        <div className="space-y-5">
          <section className="rounded-[1.75rem] border border-forest-900/10 bg-white p-5 sm:p-6">
            <h2 className="flex items-center gap-2 text-base font-black text-forest-950">
              <ClipboardList className="size-4 text-brand-600" aria-hidden="true" />
              أصناف الطلب
            </h2>
            <ul className="mt-4 divide-y divide-forest-900/10">
              {order.order_items.map((item) => (
                <li
                  key={item.id}
                  className="flex items-start justify-between gap-4 py-3 first:pt-0 last:pb-0"
                >
                  <div>
                    <p className="text-sm font-black text-forest-950">
                      {item.product_name}
                    </p>
                    <p className="mt-1 text-xs text-forest-900/45">
                      {item.variant_name ?? "حجم واحد"} × {item.quantity} ·{" "}
                      {formatMoney(item.unit_price)}
                    </p>
                  </div>
                  <span className="shrink-0 text-sm font-black text-forest-950">
                    {formatMoney(item.line_total)}
                  </span>
                </li>
              ))}
            </ul>
          </section>

          <div className="grid gap-5 sm:grid-cols-2">
            <section className="rounded-[1.75rem] border border-forest-900/10 bg-white p-5">
              <h2 className="flex items-center gap-2 text-base font-black text-forest-950">
                <UserRound className="size-4 text-brand-600" aria-hidden="true" />
                بيانات المستلم
              </h2>
              <ul className="mt-4 space-y-3 text-sm text-forest-900/65">
                <li className="flex items-start gap-2">
                  <UserRound className="mt-0.5 size-4 shrink-0 text-forest-900/35" aria-hidden="true" />
                  <span>{order.customer_name}</span>
                </li>
                <li className="flex items-start gap-2">
                  <Phone className="mt-0.5 size-4 shrink-0 text-forest-900/35" aria-hidden="true" />
                  <span dir="ltr">{order.phone}</span>
                </li>
                <li className="flex items-start gap-2">
                  <MapPin className="mt-0.5 size-4 shrink-0 text-forest-900/35" aria-hidden="true" />
                  <span>
                    {order.order_type === "delivery"
                      ? order.address
                      : "استلام من فرع مسلم"}
                  </span>
                </li>
              </ul>
            </section>

            <section className="rounded-[1.75rem] border border-forest-900/10 bg-white p-5">
              <h2 className="flex items-center gap-2 text-base font-black text-forest-950">
                <CreditCard className="size-4 text-brand-600" aria-hidden="true" />
                الدفع
              </h2>
              <div className="mt-4 rounded-2xl bg-cream p-4 text-xs leading-6 text-forest-900/60">
                <p className="font-black text-forest-950">
                  {order.payment_status === "mock_paid"
                    ? "مدفوع تجريبيًا"
                    : "غير مدفوع"}
                </p>
                <p className="mt-1">
                  النوع: {order.payments[0]?.provider ?? "mock"} ·{" "}
                  {formatMoney(order.total)}
                </p>
                {order.payments[0]?.provider_reference && (
                  <p className="mt-1 break-all font-mono text-[0.62rem] text-forest-900/40" dir="ltr">
                    {order.payments[0].provider_reference}
                  </p>
                )}
                <p className="mt-2 text-forest-900/40">
                  مفيش معاملة مالية حقيقية في هذه النسخة.
                </p>
              </div>
            </section>
          </div>

          {order.notes && (
            <section className="rounded-[1.75rem] border border-forest-900/10 bg-white p-5">
              <h2 className="flex items-center gap-2 text-base font-black text-forest-950">
                <MessageSquareText
                  className="size-4 text-brand-600"
                  aria-hidden="true"
                />
                ملاحظاتك
              </h2>
              <p className="mt-3 text-sm leading-7 text-forest-900/60">
                {order.notes}
              </p>
            </section>
          )}
        </div>

        <aside className="lg:sticky lg:top-28">
          <div className="rounded-[1.75rem] border border-forest-900/10 bg-white p-5 shadow-[0_25px_70px_-50px_rgba(11,61,40,0.6)] sm:p-6">
            <h2 className="text-base font-black text-forest-950">
              ملخص الحساب
            </h2>
            <dl className="mt-4 space-y-2.5 text-sm">
              <div className="flex items-center justify-between gap-3">
                <dt className="text-forest-900/55">المجموع الفرعي</dt>
                <dd className="font-bold text-forest-950">
                  {formatMoney(order.subtotal)}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-forest-900/55">التوصيل</dt>
                <dd className="font-bold text-forest-950">
                  {order.delivery_fee === 0
                    ? "مجاني"
                    : formatMoney(order.delivery_fee)}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3 border-t border-forest-900/10 pt-3">
                <dt className="font-black text-forest-950">الإجمالي</dt>
                <dd className="text-xl font-black text-forest-950">
                  {formatMoney(order.total)}
                </dd>
              </div>
            </dl>

            <Link href="/menu" className={`${buttonPrimary} mt-5 w-full`}>
              اطلب تاني
              <ArrowLeft className="size-4" aria-hidden="true" />
            </Link>
            <Link
              href="/account/orders"
              className={`${buttonSecondary} mt-2 w-full`}
            >
              كل الطلبات
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
