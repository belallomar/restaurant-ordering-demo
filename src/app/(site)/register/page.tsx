import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AuthShell } from "@/components/auth/auth-shell";
import { RegisterForm } from "@/components/auth/register-form";
import { getAuthContext } from "@/lib/auth";
import { safeInternalPath } from "@/lib/navigation";

export const metadata: Metadata = {
  title: "إنشاء حساب",
  description: "أنشئ حسابك في مطعم مسلم لتأكيد الطلب ومتابعة الطلبات.",
};

type RegisterPageProps = {
  searchParams: Promise<{ next?: string | string[] }>;
};

export default async function RegisterPage({
  searchParams,
}: RegisterPageProps) {
  const params = await searchParams;
  const rawNext = Array.isArray(params.next) ? params.next[0] : params.next;
  const next = safeInternalPath(rawNext);
  const auth = await getAuthContext();

  if (auth.user) {
    redirect(next);
  }

  return (
    <AuthShell
      title="اعمل حسابك"
      subtitle="بيانات بسيطة، وطلبك بيبقى أسهل وأسرع في كل مرة."
      footer={
        <p>
          عندك سؤال قبل التسجيل؟{" "}
          <Link href="/about" className="inline-flex min-h-11 items-center font-black text-brand-700 underline-offset-4 hover:underline">
            اعرف أكثر عن مسلم
          </Link>
        </p>
      }
    >
      <RegisterForm configured={auth.configured} next={next} />
    </AuthShell>
  );
}
