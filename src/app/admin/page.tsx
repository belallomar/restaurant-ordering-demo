import {
  ArrowLeft,
  Banknote,
  CheckCircle2,
  ClipboardList,
  Flame,
  Package,
  Plus,
  ShoppingBag,
  Tags,
  Timer,
} from "lucide-react";
import Link from "next/link";
import { OrderStatusBadge } from "@/components/orders/order-status-badge";
import { buttonPrimary, buttonSecondary } from "@/components/ui/styles";
import { getAdminDashboard } from "@/lib/admin/queries";
import { formatDate, formatMoney } from "@/lib/money";
import {
  getPaymentStatusClass,
  getPaymentStatusLabel,
} from "@/lib/order-config";

export const metadata = { title: "نظرة عامة" };

export default async function AdminDashboardPage() {
  const { data, error } = await getAdminDashboard();

  if (error || !data) {
    return (
      <div className="rounded-[1.75rem] border border-red-200 bg-red-50 p-6 text-sm text-red-800">
        تعذر تحميل بيانات لوحة التحكم. تأكد من تطبيق الترحيل والبيانات الأولية
        على مشروع Supabase ثم حدّث الصفحة.
      </div>
    );
  }

  const stats = [
    {
      label: "إجمالي الطلبات",
      value: data.orderCount.toLocaleString("ar-EG"),
      icon: ClipboardList,
      tone: "bg-forest-950 text-white",
      href: "/admin/orders",
    },
    {
      label: "بانتظار المراجعة",
      value: data.pendingOrders.toLocaleString("ar-EG"),
      icon: Timer,
      tone: "bg-amber-100 text-amber-700",
      href: "/admin/orders?status=pending",
    },
    {
      label: "طلبات نشطة",
      value: data.activeOrders.toLocaleString("ar-EG"),
      icon: Flame,
      tone: "bg-brand-100 text-brand-700",
      href: "/admin/orders",
    },
    {
      label: "طلبات مكتملة",
      value: data.completedOrders.toLocaleString("ar-EG"),
      icon: CheckCircle2,
      tone: "bg-emerald-100 text-emerald-700",
      href: "/admin/orders?status=completed",
    },
  ];

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-black tracking-[0.22em] text-brand-600">
            لوحة مسلم
          </p>
          <h1 className="mt-2 text-3xl font-black text-forest-950">
            نظرة عامة
          </h1>
          <p className="mt-1 text-sm text-forest-900/50">
            متابعة الطلبات والمنيو من مكان واحد.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/admin/products/new" className={buttonPrimary}>
            <Plus className="size-4" aria-hidden="true" />
            منتج جديد
          </Link>
          <Link href="/admin/orders" className={buttonSecondary}>
            كل الطلبات
            <ArrowLeft className="size-4" aria-hidden="true" />
          </Link>
        </div>
      </header>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <Link
            key={stat.label}
            href={stat.href}
            className="group rounded-[1.5rem] border border-forest-900/10 bg-white p-5 transition hover:-translate-y-0.5 hover:border-brand-300 hover:shadow-lg"
          >
            <div className="flex items-start justify-between gap-3">
              <span
                className={`grid size-11 place-items-center rounded-2xl ${stat.tone}`}
              >
                <stat.icon className="size-5" aria-hidden="true" />
              </span>
              <ArrowLeft
                className="size-4 text-forest-900/20 transition group-hover:text-brand-600"
                aria-hidden="true"
              />
            </div>
            <p className="mt-4 text-2xl font-black text-forest-950">
              {stat.value}
            </p>
            <p className="mt-1 text-xs font-bold text-forest-900/50">
              {stat.label}
            </p>
          </Link>
        ))}
      </div>

      <div className="grid items-start gap-6 xl:grid-cols-[1fr_21rem]">
        <section className="overflow-hidden rounded-[1.75rem] border border-forest-900/10 bg-white">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-forest-900/10 px-5 py-4">
            <div>
              <p className="text-xs font-black tracking-[0.18em] text-brand-600">
                آخر النشاط
              </p>
              <h2 className="mt-0.5 text-lg font-black text-forest-950">
                أحدث الطلبات
              </h2>
            </div>
            <Link
              href="/admin/orders"
              className="inline-flex items-center gap-1.5 text-xs font-black text-forest-900/60 transition hover:text-brand-600"
            >
              عرض الكل
              <ArrowLeft className="size-3.5" aria-hidden="true" />
            </Link>
          </div>

          {data.recentOrders.length === 0 ? (
            <div className="grid place-items-center px-6 py-14 text-center">
              <ShoppingBag
                className="size-10 text-forest-900/20"
                aria-hidden="true"
              />
              <p className="mt-3 text-sm font-black text-forest-950">
                لسه مفيش طلبات
              </p>
              <p className="mt-1 text-xs text-forest-900/50">
                أول طلب جديد من الموقع هيظهر هنا فورًا.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[48rem] text-sm">
                <thead>
                  <tr className="border-b border-forest-900/10 text-right text-[0.68rem] font-black uppercase tracking-wide text-forest-900/40">
                    <th className="px-5 py-3">الطلب</th>
                    <th className="px-5 py-3">العميل</th>
                    <th className="px-5 py-3">النوع</th>
                    <th className="px-5 py-3">الحالة</th>
                    <th className="px-5 py-3">الدفع</th>
                    <th className="px-5 py-3">الإجمالي</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-forest-900/5">
                  {data.recentOrders.map((order) => (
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
                        {order.order_type === "delivery"
                          ? "توصيل"
                          : "استلام"}
                      </td>
                      <td className="px-5 py-4">
                        <OrderStatusBadge status={order.status} />
                      </td>
                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-[0.65rem] font-black ${getPaymentStatusClass(order.payment_status)}`}
                        >
                          {getPaymentStatusLabel(order.payment_status)}
                        </span>
                      </td>
                      <td className="px-5 py-4 font-black text-forest-950">
                        {formatMoney(order.total)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <aside className="space-y-4">
          <section className="brand-pattern overflow-hidden rounded-[1.75rem] bg-forest-950 p-5 text-white">
            <Banknote className="size-6 text-flame" aria-hidden="true" />
            <p className="mt-4 text-xs font-bold text-white/55">
              إجمالي المدفوعات المؤكدة يدويًا
            </p>
            <p className="mt-1 text-3xl font-black">
              {formatMoney(data.revenue)}
            </p>
            <p className="mt-3 text-[0.68rem] leading-5 text-white/45">
              بيشمل الطلبات اللي فريق المطعم أكد استلام تحويل InstaPay بتاعها
              فقط. الطلبات غير المدفوعة أو المرفوضة أو المستردة مش محسوبة.
            </p>
          </section>

          <section className="rounded-[1.75rem] border border-forest-900/10 bg-white p-5">
            <h2 className="text-sm font-black text-forest-950">المنيو</h2>
            <dl className="mt-4 space-y-3 text-sm">
              <div className="flex items-center justify-between gap-3">
                <dt className="flex items-center gap-2 text-forest-900/55">
                  <Package className="size-4" aria-hidden="true" />
                  المنتجات
                </dt>
                <dd className="font-black text-forest-950">
                  {data.productCount.toLocaleString("ar-EG")}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="flex items-center gap-2 text-forest-900/55">
                  <Tags className="size-4" aria-hidden="true" />
                  الأقسام
                </dt>
                <dd className="font-black text-forest-950">
                  {data.categoryCount.toLocaleString("ar-EG")}
                </dd>
              </div>
            </dl>
            <div className="mt-4 grid gap-2">
              <Link href="/admin/products" className={`${buttonSecondary} w-full`}>
                إدارة المنتجات
              </Link>
              <Link
                href="/admin/categories"
                className={`${buttonSecondary} w-full`}
              >
                إدارة الأقسام
              </Link>
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}
