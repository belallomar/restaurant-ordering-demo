import {
  ArrowLeft,
  ClipboardList,
  CreditCard,
  MapPin,
  MessageSquareText,
  Phone,
  Store,
  UserRound,
} from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ManualPaymentReviewForm } from "@/components/admin/manual-payment-review-form";
import { OrderStatusForm } from "@/components/admin/order-status-form";
import { OrderStatusBadge } from "@/components/orders/order-status-badge";
import { buttonSecondary } from "@/components/ui/styles";
import { formatDate, formatMoney } from "@/lib/money";
import {
  getPaymentStatusClass,
  getPaymentStatusLabel,
  PAYMENT_METHOD_LABEL,
} from "@/lib/order-config";
import { getAdminOrder } from "@/lib/orders/server";

export const metadata = { title: "تفاصيل الطلب" };

type AdminOrderPageProps = {
  params: Promise<{ id: string }>;
};

export default async function AdminOrderPage({ params }: AdminOrderPageProps) {
  const { id } = await params;
  const order = await getAdminOrder(id);

  if (!order) notFound();

  return (
    <div className="space-y-5">
      <nav className="flex flex-wrap items-center gap-2 text-xs font-bold text-forest-900/50">
        <Link href="/admin" className="transition hover:text-brand-600">
          لوحة التحكم
        </Link>
        <span aria-hidden="true">/</span>
        <Link
          href="/admin/orders"
          className="transition hover:text-brand-600"
        >
          الطلبات
        </Link>
        <span aria-hidden="true">/</span>
        <span className="text-forest-950">{order.order_number}</span>
      </nav>

      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-black tracking-[0.22em] text-brand-600">
            {order.order_type === "delivery"
              ? "طلب توصيل"
              : "استلام من الفرع"}
          </p>
          <h1 className="mt-2 text-3xl font-black text-forest-950">
            طلب {order.order_number}
          </h1>
          <p className="mt-1 text-sm text-forest-900/50">
            {formatDate(order.created_at)}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <OrderStatusBadge status={order.status} className="text-sm" />
          <Link href="/admin/orders" className={buttonSecondary}>
            كل الطلبات
            <ArrowLeft className="size-4" aria-hidden="true" />
          </Link>
        </div>
      </header>

      <div className="grid items-start gap-5 xl:grid-cols-[1fr_21rem]">
        <div className="space-y-5">
          <section className="overflow-hidden rounded-[1.75rem] border border-forest-900/10 bg-white">
            <div className="flex items-center gap-2 border-b border-forest-900/10 px-5 py-4">
              <ClipboardList
                className="size-4 text-brand-600"
                aria-hidden="true"
              />
              <h2 className="text-base font-black text-forest-950">
                أصناف الطلب
              </h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[34rem] text-sm">
                <thead>
                  <tr className="border-b border-forest-900/10 text-right text-[0.68rem] font-black uppercase tracking-wide text-forest-900/40">
                    <th className="px-5 py-3">الصنف</th>
                    <th className="px-5 py-3">الحجم</th>
                    <th className="px-5 py-3">الكمية</th>
                    <th className="px-5 py-3">سعر الوحدة</th>
                    <th className="px-5 py-3">الإجمالي</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-forest-900/5">
                  {order.order_items.map((item) => (
                    <tr key={item.id}>
                      <td className="px-5 py-4 font-bold text-forest-950">
                        {item.product_name}
                      </td>
                      <td className="px-5 py-4 text-xs text-forest-900/55">
                        {item.variant_name ?? "حجم واحد"}
                      </td>
                      <td className="px-5 py-4 font-bold text-forest-950">
                        {item.quantity}
                      </td>
                      <td className="px-5 py-4 text-forest-900/60">
                        {formatMoney(item.unit_price)}
                      </td>
                      <td className="px-5 py-4 font-black text-forest-950">
                        {formatMoney(item.line_total)}
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="border-t border-forest-900/10 text-sm">
                    <td colSpan={4} className="px-5 py-3 text-forest-900/55">
                      المجموع الفرعي
                    </td>
                    <td className="px-5 py-3 font-bold text-forest-950">
                      {formatMoney(order.subtotal)}
                    </td>
                  </tr>
                  <tr className="text-sm">
                    <td colSpan={4} className="px-5 py-1 text-forest-900/55">
                      التوصيل
                    </td>
                    <td className="px-5 py-1 font-bold text-forest-950">
                      {order.delivery_fee === 0
                        ? "مجاني"
                        : formatMoney(order.delivery_fee)}
                    </td>
                  </tr>
                  <tr className="text-base">
                    <td
                      colSpan={4}
                      className="px-5 py-3 font-black text-forest-950"
                    >
                      الإجمالي
                    </td>
                    <td className="px-5 py-3 font-black text-forest-950">
                      {formatMoney(order.total)}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </section>

          <div className="grid gap-5 lg:grid-cols-2">
            <section className="rounded-[1.75rem] border border-forest-900/10 bg-white p-5">
              <h2 className="flex items-center gap-2 text-base font-black text-forest-950">
                <UserRound className="size-4 text-brand-600" aria-hidden="true" />
                بيانات العميل
              </h2>
              <ul className="mt-4 space-y-3 text-sm text-forest-900/65">
                <li className="flex items-start gap-2">
                  <UserRound
                    className="mt-0.5 size-4 shrink-0 text-forest-900/35"
                    aria-hidden="true"
                  />
                  <span>{order.customer_name}</span>
                </li>
                <li className="flex items-start gap-2">
                  <Phone
                    className="mt-0.5 size-4 shrink-0 text-forest-900/35"
                    aria-hidden="true"
                  />
                  <a
                    href={`tel:${order.phone}`}
                    className="hover:text-brand-600"
                    dir="ltr"
                  >
                    {order.phone}
                  </a>
                </li>
                <li className="flex items-start gap-2">
                  {order.order_type === "delivery" ? (
                    <MapPin
                      className="mt-0.5 size-4 shrink-0 text-forest-900/35"
                      aria-hidden="true"
                    />
                  ) : (
                    <Store
                      className="mt-0.5 size-4 shrink-0 text-forest-900/35"
                      aria-hidden="true"
                    />
                  )}
                  <span>
                    {order.order_type === "delivery"
                      ? order.address
                      : "استلام من فرع مسلم"}
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="mt-0.5 shrink-0 text-[0.62rem] font-black text-forest-900/35">
                    ID
                  </span>
                  <span
                    className="break-all font-mono text-[0.65rem] text-forest-900/40"
                    dir="ltr"
                  >
                    {order.user_id}
                  </span>
                </li>
              </ul>
            </section>

            <section className="rounded-[1.75rem] border border-forest-900/10 bg-white p-5">
              <h2 className="flex items-center gap-2 text-base font-black text-forest-950">
                <CreditCard
                  className="size-4 text-brand-600"
                  aria-hidden="true"
                />
                ملخص الدفع
              </h2>
              <div className="mt-4 rounded-2xl bg-cream p-4 text-xs leading-6 text-forest-900/60">
                <span
                  className={`inline-flex rounded-full px-2.5 py-1 text-[0.65rem] font-black ${getPaymentStatusClass(order.payment_status)}`}
                >
                  {getPaymentStatusLabel(order.payment_status)}
                </span>
                <p className="mt-3 text-sm font-black text-forest-950">
                  {formatMoney(order.total)}
                </p>
                <p className="mt-1">{PAYMENT_METHOD_LABEL}</p>
                <p className="mt-2 text-forest-900/45">
                  طريقة الدفع: تحويل يدوي من العميل على حساب InstaPay الخاص
                  بالمطعم. تأكيد الدفع بيتم من فريق المطعم هنا بعد مراجعة
                  التحويل.
                </p>
              </div>
            </section>
          </div>

          <section className="rounded-[1.75rem] border border-forest-900/10 bg-white p-5">
            <h2 className="flex items-center gap-2 text-base font-black text-forest-950">
              <CreditCard className="size-4 text-brand-600" aria-hidden="true" />
              مراجعة تحويل InstaPay
            </h2>
            <div className="mt-4">
              <ManualPaymentReviewForm
                key={`${order.payment_status}:${order.manual_payment_submissions[0]?.id ?? "none"}`}
                orderId={order.id}
                total={order.total}
                paymentStatus={order.payment_status}
                reviewNote={order.payment_review_note}
                submissions={order.manual_payment_submissions}
                orderCancelled={order.status === "cancelled"}
              />
            </div>
          </section>

          {order.notes && (
            <section className="rounded-[1.75rem] border border-forest-900/10 bg-white p-5">
              <h2 className="flex items-center gap-2 text-base font-black text-forest-950">
                <MessageSquareText
                  className="size-4 text-brand-600"
                  aria-hidden="true"
                />
                ملاحظات العميل
              </h2>
              <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-forest-900/60">
                {order.notes}
              </p>
            </section>
          )}
        </div>

        <aside className="space-y-4 xl:sticky xl:top-6">
          <section className="rounded-[1.75rem] border border-forest-900/10 bg-white p-5">
            <h2 className="text-base font-black text-forest-950">
              تحديث الحالة
            </h2>
            <p className="mt-1 text-xs leading-5 text-forest-900/45">
              الحالة بتظهر للعميل مباشرة في صفحة تتبع الطلب. لازم تأكيد استلام
              التحويل الأول قبل بدء التجهيز.
            </p>
            <div className="mt-4">
              <OrderStatusForm
                key={`${order.status}:${order.payment_status}`}
                orderId={order.id}
                currentStatus={order.status}
                paymentStatus={order.payment_status}
              />
            </div>
          </section>

          <section className="rounded-[1.75rem] border border-forest-900/10 bg-white p-5">
            <h2 className="text-sm font-black text-forest-950">بيانات مسجلة</h2>
            <dl className="mt-3 space-y-3 text-xs">
              <div>
                <dt className="text-forest-900/40">نوع الاستلام</dt>
                <dd className="mt-0.5 font-bold text-forest-950">
                  {order.order_type === "delivery"
                    ? "توصيل للعنوان"
                    : "استلام من الفرع"}
                </dd>
              </div>
              <div>
                <dt className="text-forest-900/40">آخر تحديث</dt>
                <dd className="mt-0.5 font-bold text-forest-950">
                  {formatDate(order.updated_at)}
                </dd>
              </div>
              <div>
                <dt className="text-forest-900/40">رقم الطلب</dt>
                <dd className="mt-0.5 font-mono font-bold text-forest-950" dir="ltr">
                  {order.order_number}
                </dd>
              </div>
            </dl>
          </section>
        </aside>
      </div>
    </div>
  );
}
