import { ArrowLeft, ClipboardList } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { OrderStatusBadge } from "@/components/orders/order-status-badge";
import { SetupNotice } from "@/components/setup-notice";
import { buttonPrimary } from "@/components/ui/styles";
import { getAuthContext } from "@/lib/auth";
import { formatDate, formatMoney } from "@/lib/money";
import {
  getPaymentStatusClass,
  getPaymentStatusLabel,
} from "@/lib/order-config";
import { getMyOrders } from "@/lib/orders/server";

export const metadata: Metadata = {
  title: "طلباتي",
  description: "كل طلباتك من مطعم مسلم وحالتها.",
};

export default async function MyOrdersPage() {
  const auth = await getAuthContext();

  if (!auth.configured) {
    return <SetupNotice />;
  }
  if (!auth.user) {
    redirect("/login?next=/account/orders");
  }

  const { orders, error } = await getMyOrders(auth.user.id);

  return (
    <div className="container-page py-10 sm:py-14">
      <nav className="flex items-center gap-2 text-xs font-bold text-forest-900/50">
        <Link href="/account" className="transition hover:text-brand-600">
          حسابي
        </Link>
        <span aria-hidden="true">/</span>
        <span className="text-forest-950">طلباتي</span>
      </nav>

      <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-black tracking-[0.22em] text-brand-600">
            سجل الطلبات
          </p>
          <h1 className="mt-2 text-3xl font-black text-forest-950 sm:text-4xl">
            طلباتي
          </h1>
        </div>
        <Link href="/menu" className={buttonPrimary}>
          طلب جديد
          <ArrowLeft className="size-4" aria-hidden="true" />
        </Link>
      </div>

      {error ? (
        <div className="mt-8 rounded-[1.75rem] border border-red-200 bg-red-50 p-6 text-sm text-red-800">
          تعذر تحميل الطلبات الآن. حدّث الصفحة أو حاول بعد قليل.
        </div>
      ) : orders.length === 0 ? (
        <div className="mt-8 rounded-[2rem] border border-forest-900/10 bg-white p-12 text-center">
          <ClipboardList
            className="mx-auto size-12 text-forest-900/20"
            aria-hidden="true"
          />
          <h2 className="mt-4 text-xl font-black text-forest-950">
            لسه مفيش طلبات
          </h2>
          <p className="mt-2 text-sm text-forest-900/55">
            اختار أطباقك من المنيو وأول طلب ليك هيظهر هنا.
          </p>
          <Link href="/menu" className={`${buttonPrimary} mt-6`}>
            تصفح المنيو
          </Link>
        </div>
      ) : (
        <div className="mt-8 space-y-3">
          {orders.map((order) => (
            <Link
              key={order.id}
              href={`/account/orders/${order.id}`}
              className="block rounded-[1.5rem] border border-forest-900/10 bg-white p-5 transition hover:border-brand-300 hover:shadow-lg"
            >
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-black text-forest-950">
                    طلب {order.order_number}
                  </p>
                  <p className="mt-1 text-xs text-forest-900/45">
                    {formatDate(order.created_at)} ·{" "}
                    {order.order_type === "delivery"
                      ? "توصيل"
                      : "استلام من الفرع"}
                  </p>
                  <span
                    className={`mt-2 inline-flex rounded-full px-2.5 py-1 text-[0.65rem] font-black ${getPaymentStatusClass(order.payment_status)}`}
                  >
                    {getPaymentStatusLabel(order.payment_status)}
                  </span>
                </div>
                <div className="flex items-center gap-4">
                  <OrderStatusBadge status={order.status} />
                  <span className="text-lg font-black text-forest-950">
                    {formatMoney(order.total)}
                  </span>
                  <ArrowLeft
                    className="size-4 text-forest-900/40"
                    aria-hidden="true"
                  />
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
