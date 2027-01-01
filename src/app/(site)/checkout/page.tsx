import { AlertTriangle, ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { CheckoutForm } from "@/components/checkout/checkout-form";
import { buttonSecondary } from "@/components/ui/styles";
import { getAuthContext } from "@/lib/auth";

export const metadata: Metadata = {
  title: "إتمام الطلب",
  description: "راجع بيانات التوصيل وأكّد طلبك من مطعم مسلم.",
};

export default async function CheckoutPage() {
  const auth = await getAuthContext();

  if (!auth.configured) {
    return (
      <div className="container-page py-16">
        <div className="mx-auto max-w-xl rounded-[2rem] border border-amber-200 bg-amber-50 p-8 text-center">
          <AlertTriangle className="mx-auto size-10 text-amber-700" aria-hidden="true" />
          <h1 className="mt-4 text-h2 font-black text-forest-950">
            إتمام الطلب غير مهيأ
          </h1>
          <p className="mt-2 text-base leading-7 text-forest-900/70">
            أضف إعدادات Supabase في متغيرات البيئة لتشغيل الحسابات والطلبات.
            راجع <code className="font-mono">.env.example</code> وREADME.
          </p>
          <Link href="/menu" className={`${buttonSecondary} mt-5`}>
            العودة للمنيو
            <ArrowLeft className="size-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    );
  }

  if (!auth.user) {
    redirect("/login?next=/checkout");
  }

  return (
    <div className="container-page py-10 sm:py-14">
      <nav
        aria-label="مسار التنقل"
        className="flex flex-wrap items-center gap-1 text-xs font-bold text-forest-900/70"
      >
        <Link
          href="/cart"
          className="inline-flex min-h-11 min-w-11 items-center justify-center px-2 transition hover:text-brand-700"
        >
          السلة
        </Link>
        <span aria-hidden="true">/</span>
        <span className="text-forest-950" aria-current="page">
          إتمام الطلب
        </span>
      </nav>

      <div className="mt-4">
        <p className="text-xs font-black text-brand-700">كله جاهز؟</p>
        <h1 className="mt-2 text-h1 font-black text-forest-950">
          إتمام الطلب
        </h1>
        <p className="measure mt-2 text-base leading-7 text-forest-900/70">
          راجع بياناتك، اختار توصيل أو استلام، وسيبلنا ملاحظاتك. الطلب
          هيتسجل فورًا ويوصل لفريق المطعم، والدفع كاش عند الاستلام أو
          التوصيل.
        </p>
      </div>

      <CheckoutForm
        defaultName={auth.profile?.full_name ?? ""}
        defaultPhone={auth.profile?.phone ?? ""}
        email={auth.user.email ?? ""}
      />
    </div>
  );
}
