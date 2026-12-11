import { ShieldX } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AdminShell } from "@/components/admin/admin-shell";
import { SetupNotice } from "@/components/setup-notice";
import { getAuthContext, isAdmin } from "@/lib/auth";

export const metadata: Metadata = {
  title: {
    default: "لوحة التحكم",
    template: "%s | لوحة مسلم",
  },
  description: "إدارة طلبات ومنتجات وأقسام مطعم مسلم.",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const auth = await getAuthContext();

  if (!auth.configured) {
    return (
      <SetupNotice
        title="لوحة التحكم تحتاج إعدادات Supabase"
        description="أضف متغيرات البيئة الخاصة بـ Supabase ثم طبّق ملفات الترحيل والبيانات الأولية. راجع docs/DEPLOYMENT.md للتفاصيل."
        actionHref="/"
        actionLabel="العودة للرئيسية"
      />
    );
  }

  if (!auth.user) {
    redirect("/login?next=/admin");
  }

  if (!isAdmin(auth)) {
    return (
      <div className="grid min-h-dvh place-items-center bg-cream px-4 py-16">
        <div className="w-full max-w-md rounded-[2rem] border border-red-200 bg-white p-8 text-center shadow-xl">
          <span className="mx-auto grid size-16 place-items-center rounded-full bg-red-50 text-red-600">
            <ShieldX className="size-8" aria-hidden="true" />
          </span>
          <h1 className="mt-5 text-2xl font-black text-forest-950">
            الصفحة للمشرفين فقط
          </h1>
          <p className="mt-2 text-sm leading-7 text-forest-900/55">
            الحساب الحالي مسجّل كعميل. لو المفروض يكون عندك صلاحية إدارة،
            راجع مسؤول النظام لإضافة دور المشرف للحساب.
          </p>
          <Link
            href="/account"
            className="mt-6 inline-flex items-center justify-center rounded-full bg-forest-950 px-5 py-3 text-sm font-bold text-white transition hover:bg-forest-900"
          >
            العودة لحسابي
          </Link>
        </div>
      </div>
    );
  }

  const name =
    auth.profile?.full_name ?? auth.user.email?.split("@")[0] ?? "مشرف مسلم";

  return (
    <AdminShell name={name} email={auth.user.email ?? ""}>
      {children}
    </AdminShell>
  );
}
