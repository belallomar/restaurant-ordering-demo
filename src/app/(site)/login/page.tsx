import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AuthShell } from "@/components/auth/auth-shell";
import { LoginForm } from "@/components/auth/login-form";
import { getAuthContext } from "@/lib/auth";
import { safeInternalPath } from "@/lib/navigation";

export const metadata: Metadata = {
  title: "تسجيل الدخول",
  description: "سجّل الدخول لحسابك في مطعم مسلم لتأكيد الطلب ومتابعته.",
};

type LoginPageProps = {
  searchParams: Promise<{ next?: string | string[] }>;
};

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const params = await searchParams;
  const rawNext = Array.isArray(params.next) ? params.next[0] : params.next;
  const next = safeInternalPath(rawNext);
  const auth = await getAuthContext();

  if (auth.user) {
    redirect(next);
  }

  return (
    <AuthShell
      title="أهلًا بعودتك"
      subtitle="سجّل دخولك عشان تكمل طلبك وتتابع كل طلباتك من مكان واحد."
      footer={
        <p>
          بتواجه مشكلة في الدخول؟{" "}
          <Link href="/about" className="inline-flex min-h-11 items-center font-black text-brand-700 underline-offset-4 hover:underline">
            تواصل معنا
          </Link>
        </p>
      }
    >
      <LoginForm configured={auth.configured} next={next} />
    </AuthShell>
  );
}
