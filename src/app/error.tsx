"use client";

import { AlertTriangle, RotateCcw } from "lucide-react";
import Link from "next/link";
import { BrandLogo } from "@/components/brand-logo";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="grid min-h-dvh place-items-center bg-cream px-4 py-16">
      <div className="w-full max-w-lg rounded-[2rem] border border-forest-900/10 bg-white p-8 text-center shadow-xl">
        <div className="flex justify-center">
          <Link href="/" aria-label="مسلم — الرئيسية">
            <BrandLogo />
          </Link>
        </div>
        <span className="mx-auto mt-8 grid size-16 place-items-center rounded-full bg-amber-100 text-amber-700">
          <AlertTriangle className="size-8" aria-hidden="true" />
        </span>
        <h1 className="mt-5 text-2xl font-black text-forest-950">
          حصلت مشكلة غير متوقعة
        </h1>
        <p className="mt-2 text-sm leading-7 text-forest-900/55">
          جرّب تحديث الصفحة. لو المشكلة استمرت، ارجع للرئيسية أو تواصل مع
          الفرع.
        </p>
        <div className="mt-6 flex flex-col justify-center gap-2 sm:flex-row">
          <button
            type="button"
            onClick={reset}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-brand-500 px-5 py-3 text-sm font-black text-white transition hover:bg-brand-600"
          >
            <RotateCcw className="size-4" aria-hidden="true" />
            حاول مرة أخرى
          </button>
          <Link
            href="/"
            className="inline-flex items-center justify-center rounded-full border border-forest-900/15 bg-white px-5 py-3 text-sm font-bold text-forest-900 transition hover:bg-cream"
          >
            الرئيسية
          </Link>
        </div>
      </div>
    </div>
  );
}
