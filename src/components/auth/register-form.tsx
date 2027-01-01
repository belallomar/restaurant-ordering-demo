"use client";

import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  MailCheck,
  UserPlus,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  buttonPrimary,
  inputClasses,
  labelClasses,
} from "@/components/ui/styles";
import { createClient } from "@/lib/supabase/client";

type RegisterFormProps = {
  configured: boolean;
  next: string;
};

export function RegisterForm({ configured, next }: RegisterFormProps) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [needsConfirmation, setNeedsConfirmation] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    if (!configured) {
      setError("إعدادات Supabase غير موجودة. راجع دليل التشغيل أولًا.");
      return;
    }

    const formData = new FormData(event.currentTarget);
    const fullName = String(formData.get("fullName") ?? "").trim();
    const phone = String(formData.get("phone") ?? "").trim();
    const email = String(formData.get("email") ?? "").trim();
    const password = String(formData.get("password") ?? "");
    const confirmPassword = String(formData.get("confirmPassword") ?? "");

    if (fullName.length < 3) {
      setError("اكتب الاسم بالكامل.");
      return;
    }
    if (!/^\+?[0-9\s-]{8,16}$/.test(phone)) {
      setError("رقم الهاتف غير صالح.");
      return;
    }
    if (password.length < 8) {
      setError("كلمة المرور لازم تكون ٨ أحرف على الأقل.");
      return;
    }
    if (password !== confirmPassword) {
      setError("كلمتا المرور غير متطابقتين.");
      return;
    }

    setLoading(true);
    try {
      const supabase = createClient();
      const { data, error: signUpError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: { full_name: fullName, phone },
          emailRedirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}`,
        },
      });

      if (signUpError) {
        setError(
          signUpError.message.toLowerCase().includes("already registered")
            ? "البريد مستخدم بالفعل. جرّب تسجيل الدخول."
            : "تعذر إنشاء الحساب. راجع البيانات وحاول مرة أخرى.",
        );
        return;
      }

      if (data.session) {
        router.push(next);
        router.refresh();
        return;
      }

      setNeedsConfirmation(true);
    } catch {
      setError("تعذر الاتصال بالخدمة. حاول مرة أخرى.");
    } finally {
      setLoading(false);
    }
  }

  if (needsConfirmation) {
    return (
      <div className="rounded-[1.5rem] border border-emerald-200 bg-emerald-50 p-6 text-center">
        <MailCheck className="mx-auto size-10 text-emerald-600" aria-hidden="true" />
        <h2 className="mt-4 text-xl font-black text-forest-950">
          راجع بريدك الإلكتروني
        </h2>
        <p className="mt-2 text-base leading-8 text-forest-900/75">
          بعتنا لك رابط تأكيد الحساب. اضغط على الرابط وبعدها سجّل الدخول.
        </p>
        <Link href="/login" className={`${buttonPrimary} mt-5`}>
          العودة لتسجيل الدخول
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {!configured && (
        <div className="flex items-start gap-2 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-base leading-7 text-amber-900">
          <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <p>
            نسخة العرض محتاجة إعدادات Supabase لتشغيل الحسابات. راجع{" "}
            <code className="font-mono">.env.example</code> وREADME.
          </p>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-2xl border border-red-200 bg-red-50 p-4 text-base leading-7 text-red-800"
        >
          <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <p>{error}</p>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="fullName" className={labelClasses}>
            الاسم بالكامل
          </label>
          <input
            id="fullName"
            name="fullName"
            type="text"
            autoComplete="name"
            required
            minLength={3}
            className={inputClasses}
            placeholder="مثال: أحمد محمد"
          />
        </div>
        <div>
          <label htmlFor="phone" className={labelClasses}>
            رقم الهاتف
          </label>
          <input
            id="phone"
            name="phone"
            type="tel"
            autoComplete="tel"
            required
            dir="ltr"
            className={inputClasses}
            placeholder="01xxxxxxxxx"
          />
        </div>
      </div>

      <div>
        <label htmlFor="email" className={labelClasses}>
          البريد الإلكتروني
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          dir="ltr"
          className={inputClasses}
          placeholder="you@example.com"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="password" className={labelClasses}>
            كلمة المرور
          </label>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete="new-password"
            required
            minLength={8}
            className={inputClasses}
            placeholder="٨ أحرف على الأقل"
          />
        </div>
        <div>
          <label htmlFor="confirmPassword" className={labelClasses}>
            تأكيد كلمة المرور
          </label>
          <input
            id="confirmPassword"
            name="confirmPassword"
            type="password"
            autoComplete="new-password"
            required
            minLength={8}
            className={inputClasses}
            placeholder="أعد كتابة كلمة المرور"
          />
        </div>
      </div>

      <button
        type="submit"
        disabled={loading || !configured}
        className={`${buttonPrimary} w-full py-3.5`}
      >
        {loading ? (
          <Loader2 className="size-4 animate-spin" aria-hidden="true" />
        ) : (
          <UserPlus className="size-4" aria-hidden="true" />
        )}
        {loading ? "جاري إنشاء الحساب..." : "إنشاء الحساب"}
      </button>

      <p className="flex items-start gap-1.5 text-sm leading-6 text-forest-900/70">
        <CheckCircle2
          className="mt-0.5 size-3.5 shrink-0 text-forest-600"
          aria-hidden="true"
        />
        بإنشاء الحساب أنت موافق على استخدام بياناتك لإتمام الطلب ومتابعته
        فقط.
      </p>

      <p className="text-center text-sm leading-7 text-forest-900/70">
        عندك حساب بالفعل؟{" "}
        <Link
          href={`/login${next !== "/account" ? `?next=${encodeURIComponent(next)}` : ""}`}
          className="inline-flex min-h-11 items-center font-black text-brand-700 underline-offset-4 hover:underline"
        >
          سجّل الدخول
        </Link>
      </p>
    </form>
  );
}
