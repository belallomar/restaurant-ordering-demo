import { ArrowLeft, ClipboardList, Search, X } from "lucide-react";
import Link from "next/link";
import { OrderStatusBadge } from "@/components/orders/order-status-badge";
import { buttonSecondary, inputClasses } from "@/components/ui/styles";
import { cn } from "@/lib/cn";
import { formatDate, formatMoney } from "@/lib/money";
import { getAdminOrders } from "@/lib/orders/server";
import {
  getPaymentStatusClass,
  getPaymentStatusLabel,
  isOrderStatus,
  ORDER_STATUSES,
  ORDER_STATUS_LABELS,
} from "@/lib/order-config";

export const metadata = { title: "الطلبات" };

type AdminOrdersPageProps = {
  searchParams: Promise<{ status?: string | string[]; q?: string | string[] }>;
};

export default async function AdminOrdersPage({
  searchParams,
}: AdminOrdersPageProps) {
  const params = await searchParams;
  const rawStatus = Array.isArray(params.status)
    ? params.status[0]
    : params.status;
  const rawQuery = Array.isArray(params.q) ? params.q[0] : params.q;
  const status = rawStatus && isOrderStatus(rawStatus) ? rawStatus : null;
  const query = rawQuery?.trim() ?? "";

  const { orders, error } = await getAdminOrders();

  const normalized = query.toLowerCase();
  const filtered = orders.filter((order) => {
    if (status && order.status !== status) return false;
    if (!normalized) return true;
    return [order.order_number, order.customer_name, order.phone]
      .join(" ")
      .toLowerCase()
      .includes(normalized);
  });

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-black tracking-[0.22em] text-brand-600">
            إدارة الطلبات
          </p>
          <h1 className="mt-2 text-3xl font-black text-forest-950">الطلبات</h1>
          <p className="mt-1 text-sm text-forest-900/50">
            الطلبات الجديدة بتظهر هنا فورًا بحالة الدفع. راجع تحويلات InstaPay
            اليدوية، أكّد أو ارفض الدفع، وبعدها تابع حالة الطلب.
          </p>
        </div>
        <Link href="/admin" className={buttonSecondary}>
          لوحة التحكم
          <ArrowLeft className="size-4" aria-hidden="true" />
        </Link>
      </header>

      <div className="rounded-[1.5rem] border border-forest-900/10 bg-white p-4">
        <form
          action="/admin/orders"
          method="get"
          className="flex flex-col gap-2 sm:flex-row"
        >
          {status && <input type="hidden" name="status" value={status} />}
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute right-4 top-1/2 size-4 -translate-y-1/2 text-forest-900/35"
              aria-hidden="true"
            />
            <label htmlFor="order-search" className="sr-only">
              ابحث برقم الطلب أو اسم العميل
            </label>
            <input
              id="order-search"
              name="q"
              type="search"
              defaultValue={query}
              placeholder="رقم الطلب، اسم العميل، أو الهاتف..."
              className={cn(inputClasses, "py-2.5 pr-11")}
            />
          </div>
          <button type="submit" className={buttonSecondary}>
            بحث
          </button>
          {(query || status) && (
            <Link
              href="/admin/orders"
              className="inline-flex items-center justify-center gap-1 rounded-full px-3 py-2 text-sm font-bold text-forest-900/55 transition hover:bg-cream hover:text-forest-950"
            >
              <X className="size-4" aria-hidden="true" />
              مسح
            </Link>
          )}
        </form>

        <div className="hide-scrollbar mt-3 flex gap-2 overflow-x-auto border-t border-forest-900/10 pt-3">
          <Link
            href={`/admin/orders${query ? `?q=${encodeURIComponent(query)}` : ""}`}
            className={cn(
              "shrink-0 rounded-full px-3.5 py-1.5 text-xs font-black transition",
              !status
                ? "bg-forest-950 text-white"
                : "bg-cream text-forest-900/60 hover:text-forest-950",
            )}
          >
            الكل
          </Link>
          {ORDER_STATUSES.map((item) => (
            <Link
              key={item}
              href={`/admin/orders?status=${item}${query ? `&q=${encodeURIComponent(query)}` : ""}`}
              className={cn(
                "shrink-0 rounded-full px-3.5 py-1.5 text-xs font-black transition",
                status === item
                  ? "bg-forest-950 text-white"
                  : "bg-cream text-forest-900/60 hover:text-forest-950",
              )}
            >
              {ORDER_STATUS_LABELS[item]}
            </Link>
          ))}
        </div>
      </div>

      <section className="overflow-hidden rounded-[1.75rem] border border-forest-900/10 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-forest-900/10 px-5 py-3.5 text-xs">
          <p className="font-bold text-forest-900/55">
            {filtered.length.toLocaleString("ar-EG")} طلب
            {status ? ` بحالة «${ORDER_STATUS_LABELS[status]}»` : ""}
            {query ? ` ونتيجة البحث «${query}»` : ""}
          </p>
          <p className="text-forest-900/35">آخر ١٠٠ طلب</p>
        </div>

        {error ? (
          <div className="p-8 text-center text-sm text-red-700">
            تعذر تحميل الطلبات. حدّث الصفحة أو راجع إعدادات قاعدة البيانات.
          </div>
        ) : filtered.length === 0 ? (
          <div className="grid place-items-center px-6 py-16 text-center">
            <ClipboardList
              className="size-11 text-forest-900/20"
              aria-hidden="true"
            />
            <p className="mt-3 text-lg font-black text-forest-950">
              مفيش طلبات مطابقة
            </p>
            <p className="mt-1 text-sm text-forest-900/50">
              جرّب تغيير الحالة أو كلمة البحث. الطلبات الجديدة بتظهر هنا حتى
              قبل تأكيد الدفع.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[58rem] text-sm">
              <thead>
                <tr className="border-b border-forest-900/10 text-right text-[0.68rem] font-black uppercase tracking-wide text-forest-900/40">
                  <th className="px-5 py-3">الطلب</th>
                  <th className="px-5 py-3">العميل</th>
                  <th className="px-5 py-3">النوع</th>
                  <th className="px-5 py-3">الحالة</th>
                  <th className="px-5 py-3">الدفع</th>
                  <th className="px-5 py-3">الإجمالي</th>
                  <th className="px-5 py-3">
                    <span className="sr-only">فتح</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-forest-900/5">
                {filtered.map((order) => (
                  <tr key={order.id} className="transition hover:bg-cream/60">
                    <td className="px-5 py-4">
                      <Link
                        href={`/admin/orders/${order.id}`}
                        className="font-black text-forest-950 hover:text-brand-600"
                      >
                        {order.order_number}
                      </Link>
                      <p className="mt-0.5 text-[0.65rem] text-forest-900/40">
                        {formatDate(order.created_at)}
                      </p>
                    </td>
                    <td className="px-5 py-4">
                      <p className="font-bold text-forest-950">
                        {order.customer_name}
                      </p>
                      <p
                        className="mt-0.5 text-[0.65rem] text-forest-900/40"
                        dir="ltr"
                      >
                        {order.phone}
                      </p>
                    </td>
                    <td className="px-5 py-4 text-xs font-bold text-forest-900/60">
                      {order.order_type === "delivery" ? "توصيل" : "استلام"}
                    </td>
                    <td className="px-5 py-4">
                      <OrderStatusBadge status={order.status} />
                    </td>
                    <td className="px-5 py-4 text-xs font-bold text-forest-900/60">
                      <span
                        className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-[0.65rem] font-black ${getPaymentStatusClass(order.payment_status)}`}
                      >
                        {getPaymentStatusLabel(order.payment_status)}
                      </span>
                    </td>
                    <td className="px-5 py-4 font-black text-forest-950">
                      {formatMoney(order.total)}
                    </td>
                    <td className="px-5 py-4 text-left">
                      <Link
                        href={`/admin/orders/${order.id}`}
                        className="inline-flex size-9 items-center justify-center rounded-full bg-cream text-forest-900 transition hover:bg-forest-950 hover:text-white"
                        aria-label={`فتح الطلب ${order.order_number}`}
                      >
                        <ArrowLeft className="size-4" aria-hidden="true" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
