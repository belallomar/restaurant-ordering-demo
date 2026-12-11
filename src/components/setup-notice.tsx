import { DatabaseZap } from "lucide-react";
import Link from "next/link";

export function SetupNotice({
  title = "إعدادات الخدمة مطلوبة",
  description = "أضف متغيرات Supabase في بيئة التشغيل عشان تشغيل الحسابات والطلبات ولوحة التحكم. راجع .env.example وREADME.",
  actionHref = "/",
  actionLabel = "العودة للرئيسية",
}: {
  title?: string;
  description?: string;
  actionHref?: string;
  actionLabel?: string;
}) {
  return (
    <div className="container-page py-16">
      <div className="mx-auto max-w-xl rounded-[2rem] border border-amber-200 bg-amber-50 p-8 text-center">
        <DatabaseZap
          className="mx-auto size-10 text-amber-600"
          aria-hidden="true"
        />
        <h1 className="mt-4 text-2xl font-black text-forest-950">{title}</h1>
        <p className="mt-3 text-sm leading-7 text-forest-900/60">
          {description}
        </p>
        <Link
          href={actionHref}
          className="mt-6 inline-flex items-center justify-center rounded-full bg-forest-950 px-5 py-3 text-sm font-bold text-white transition hover:bg-forest-900"
        >
          {actionLabel}
        </Link>
      </div>
    </div>
  );
}
