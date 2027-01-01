"use client";

import { AlertTriangle, RotateCcw } from "lucide-react";
import Link from "next/link";
import { BrandLogo } from "@/components/brand-logo";
import { buttonPrimary, buttonSecondary } from "@/components/ui/styles";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="grid min-h-dvh place-items-center bg-bg px-4 py-16">
      <div className="w-full max-w-lg rounded-[2rem] border border-forest-900/10 bg-white p-8 text-center shadow-xl">
        <div className="flex justify-center">
          <Link href="/" className="inline-flex min-h-11 items-center rounded-xl">
            <BrandLogo />
          </Link>
        </div>
        <span className="mx-auto mt-8 grid size-16 place-items-center rounded-full bg-amber-100 text-amber-700">
          <AlertTriangle className="size-8" aria-hidden="true" />
        </span>
        <h1 className="mt-5 text-h2 font-black text-forest-950">
          حصلت مشكلة غير متوقعة
        </h1>
        <p className="mx-auto mt-2 max-w-sm text-base leading-8 text-forest-900/70">
          جرّب تحديث الصفحة. لو المشكلة استمرت، ارجع للرئيسية أو تواصل مع
          الفرع.
        </p>
        <div className="mt-6 flex flex-col justify-center gap-2 sm:flex-row">
          <button type="button" onClick={reset} className={buttonPrimary}>
            <RotateCcw className="size-4" aria-hidden="true" />
            حاول مرة أخرى
          </button>
          <Link href="/" className={buttonSecondary}>
            الرئيسية
          </Link>
        </div>
      </div>
    </div>
  );
}
