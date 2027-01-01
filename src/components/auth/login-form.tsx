"use client";

import { AlertCircle, Loader2, LogIn } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  buttonPrimary,
  inputClasses,
  labelClasses,
} from "@/components/ui/styles";
import { createClient } from "@/lib/supabase/client";

type LoginFormProps = {
  configured: boolean;
  next: string;
};

export function LoginForm({ configured, next }: LoginFormProps) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    if (!configured) {
      setError("إعدادات Supabase غير موجودة. راجع دليل التشغيل أولًا.");
      return;
    }

    const formData = new FormData(event.currentTarget);
    const email = String(formData.get("email") ?? "").trim();
    const password = String(formData.get("password") ?? "");

    setLoading(true);
    try {
      const supabase = createClient();
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (signInError) {
        setError(
          signInError.message.toLowerCase().includes("invalid login")
            ? "البريد الإلكتروني أو كلمة المرور غير صحيحة."
            : "تعذر تسجيل الدخول. تأكد من بياناتك وحاول مرة أخرى.",
        );
        return;
      }

      router.push(next);
      router.refresh();
    } catch {
      setError("تعذر الاتصال بالخدمة. حاول مرة أخرى.");
    } finally {
      setLoading(false);
    }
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

      <div>
        <label htmlFor="password" className={labelClasses}>
          كلمة المرور
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          minLength={6}
          className={inputClasses}
          placeholder="••••••••"
        />
      </div>

      <button
        type="submit"
        disabled={loading || !configured}
        className={`${buttonPrimary} w-full py-3.5`}
      >
        {loading ? (
          <Loader2 className="size-4 animate-spin" aria-hidden="true" />
        ) : (
          <LogIn className="size-4" aria-hidden="true" />
        )}
        {loading ? "جاري الدخول..." : "تسجيل الدخول"}
      </button>

      <p className="text-center text-sm leading-7 text-forest-900/70">
        لسه معندكش حساب؟{" "}
        <Link
          href={`/register${next !== "/account" ? `?next=${encodeURIComponent(next)}` : ""}`}
          className="inline-flex min-h-11 items-center font-black text-brand-700 underline-offset-4 hover:underline"
        >
          أنشئ حساب جديد
        </Link>
      </p>
    </form>
  );
}
