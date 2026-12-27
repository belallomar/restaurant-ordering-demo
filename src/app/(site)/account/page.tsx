import {
  ArrowLeft,
  ClipboardList,
  LayoutDashboard,
  LogOut,
  MapPin,
  Phone,
  ShoppingBag,
  UserRound,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { OrderStatusBadge } from "@/components/orders/order-status-badge";
import { SetupNotice } from "@/components/setup-notice";
import { buttonPrimary, buttonSecondary } from "@/components/ui/styles";
import { getAuthContext, isAdmin } from "@/lib/auth";
import { formatDate, formatMoney } from "@/lib/money";
import { getMyOrders } from "@/lib/orders/server";

export const metadata: Metadata = {
  title: "حسابي",
  description: "بيانات حسابك وآخر طلباتك من مطعم مسلم.",
};

export default async function AccountPage() {
  const auth = await getAuthContext();

  if (!auth.configured) {
    return <SetupNotice />;
  }
  if (!auth.user) {
    redirect("/login?next=/account");
  }

  const { orders, error } = await getMyOrders(auth.user.id);
  const name =
    auth.profile?.full_name ?? auth.user.email?.split("@")[0] ?? "عميل مسلم";
  const recentOrders = orders.slice(0, 3);

  return (
    <>
      <section className="brand-pattern relative overflow-hidden bg-forest-950 py-12 text-white sm:py-14">
        <div className="absolute -left-16 top-0 size-64 rounded-full bg-brand-500/20 blur-3xl" />
        <div className="container-page relative flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <span className="grid size-16 shrink-0 place-items-center rounded-2xl bg-brand-500 text-2xl font-black text-white shadow-lg">
              {name.trim().charAt(0)}
            </span>
            <div>
              <p className="text-xs font-black tracking-[0.22em] text-brand-300">
                حسابي
              </p>
              <h1 className="mt-1 text-3xl font-black leading-tight">
                أهلًا، {name}
              </h1>
              <p className="mt-1 text-sm text-white/55" dir="ltr">
                {auth.user.email}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              href="/menu"
              className="inline-flex items-center gap-2 rounded-full bg-brand-500 px-5 py-3 text-sm font-black text-white transition hover:bg-brand-600"
            >
              <ShoppingBag className="size-4" aria-hidden="true" />
              اطلب جديد
            </Link>
            <form action="/auth/signout" method="post">
              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-5 py-3 text-sm font-bold text-white transition hover:bg-white/10"
              >
                <LogOut className="size-4" aria-hidden="true" />
                خروج
              </button>
            </form>
          </div>
        </div>
      </section>

      <div className="container-page py-10 sm:py-14">
        <div className="grid items-start gap-6 lg:grid-cols-[21rem_1fr]">
          <aside className="space-y-4">
            <section className="rounded-[1.75rem] border border-forest-900/10 bg-white p-5">
              <h2 className="flex items-center gap-2 text-base font-black text-forest-950">
                <UserRound className="size-4 text-brand-600" aria-hidden="true" />
                بيانات الحساب
              </h2>
              <dl className="mt-4 space-y-4 text-sm">
                <div>
                  <dt className="text-[0.68rem] font-bold text-forest-900/45">
                    الاسم
                  </dt>
                  <dd className="mt-0.5 font-bold text-forest-950">
                    {auth.profile?.full_name ?? "غير مسجل"}
                  </dd>
                </div>
                <div>
                  <dt className="flex items-center gap-1 text-[0.68rem] font-bold text-forest-900/45">
                    <Phone className="size-3" aria-hidden="true" />
                    الهاتف
                  </dt>
                  <dd className="mt-0.5 font-bold text-forest-950" dir="ltr">
                    {auth.profile?.phone ?? "غير مسجل"}
                  </dd>
                </div>
                <div>
                  <dt className="text-[0.68rem] font-bold text-forest-900/45">
                    البريد الإلكتروني
                  </dt>
                  <dd className="mt-0.5 break-all font-bold text-forest-950" dir="ltr">
                    {auth.user.email}
                  </dd>
                </div>
              </dl>
              {isAdmin(auth) && (
                <Link
                  href="/admin"
                  className={`${buttonSecondary} mt-5 w-full`}
                >
                  <LayoutDashboard className="size-4" aria-hidden="true" />
                  لوحة التحكم
                </Link>
              )}
            </section>

            <section className="rounded-[1.75rem] border border-forest-900/10 bg-white p-5">
              <h2 className="text-base font-black text-forest-950">
                روابط سريعة
              </h2>
              <div className="mt-3 grid gap-2">
                <Link
                  href="/account/orders"
                  className="flex items-center justify-between rounded-xl bg-cream px-4 py-3 text-sm font-bold text-forest-900 transition hover:bg-brand-50"
                >
                  كل الطلبات
                  <ArrowLeft className="size-4" aria-hidden="true" />
                </Link>
                <Link
                  href="/cart"
                  className="flex items-center justify-between rounded-xl bg-cream px-4 py-3 text-sm font-bold text-forest-900 transition hover:bg-brand-50"
                >
                  السلة
                  <ArrowLeft className="size-4" aria-hidden="true" />
                </Link>
                <Link
                  href="/menu/original"
                  className="flex items-center justify-between rounded-xl bg-cream px-4 py-3 text-sm font-bold text-forest-900 transition hover:bg-brand-50"
                >
                  المنيو الأصلي
                  <ArrowLeft className="size-4" aria-hidden="true" />
                </Link>
              </div>
            </section>
          </aside>

          <section>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-black tracking-[0.2em] text-brand-600">
                  سجل الطلبات
                </p>
                <h2 className="mt-1 text-2xl font-black text-forest-950">
                  آخر طلباتك
                </h2>
              </div>
              <Link
                href="/account/orders"
                className="inline-flex items-center gap-1.5 text-sm font-black text-forest-900 transition hover:text-brand-600"
              >
                كل الطلبات
                <ArrowLeft className="size-4" aria-hidden="true" />
              </Link>
            </div>

            {error ? (
              <div className="mt-5 rounded-[1.75rem] border border-red-200 bg-red-50 p-6 text-sm text-red-800">
                تعذر تحميل الطلبات الآن. حاول تحديث الصفحة بعد قليل.
              </div>
            ) : recentOrders.length === 0 ? (
              <div className="mt-5 rounded-[1.75rem] border border-forest-900/10 bg-white p-8 text-center">
                <ClipboardList
                  className="mx-auto size-10 text-forest-900/25"
                  aria-hidden="true"
                />
                <h3 className="mt-3 text-lg font-black text-forest-950">
                  لسه مفيش طلبات
                </h3>
                <p className="mt-1 text-sm text-forest-900/55">
                  أول طلب ليك هيظهر هنا مع حالته وتفاصيله.
                </p>
                <Link href="/menu" className={`${buttonPrimary} mt-5`}>
                  ابدأ أول طلب
                  <ArrowLeft className="size-4" aria-hidden="true" />
                </Link>
              </div>
            ) : (
              <div className="mt-5 space-y-3">
                {recentOrders.map((order) => (
                  <Link
                    key={order.id}
                    href={`/account/orders/${order.id}`}
                    className="block rounded-[1.5rem] border border-forest-900/10 bg-white p-5 transition hover:-translate-y-0.5 hover:border-brand-300 hover:shadow-lg"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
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
                      </div>
                      <div className="flex items-center gap-3">
                        <OrderStatusBadge status={order.status} />
                        <span className="text-base font-black text-forest-950">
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

            <div className="mt-6 flex items-start gap-3 rounded-[1.5rem] border border-forest-900/10 bg-cream p-5">
              <MapPin className="mt-0.5 size-5 shrink-0 text-brand-600" aria-hidden="true" />
              <p className="text-xs leading-6 text-forest-900/55">
                عنوان التوصيل بيتسجل مع كل طلب، ويمكنك متابعة الحالة من صفحة
                تفاصيل الطلب. الدفع بيتم بتحويل InstaPay يدوي لفريق المطعم،
                وتأكيد استلام التحويل بيتسجل من الإدارة بعد المراجعة.
              </p>
            </div>
          </section>
        </div>
      </div>
    </>
  );
}
