import { ArrowLeft, Flame } from "lucide-react";
import Link from "next/link";
import { BrandLogo } from "@/components/brand-logo";

export default function NotFound() {
  return (
    <div className="brand-pattern grid min-h-dvh place-items-center overflow-hidden bg-forest-950 px-4 py-16 text-white">
      <div className="relative w-full max-w-lg text-center">
        <div className="flex justify-center">
          <Link href="/" aria-label="مسلم — الرئيسية">
            <BrandLogo variant="light" />
          </Link>
        </div>
        <p className="mt-10 text-7xl font-black text-brand-400">٤٠٤</p>
        <h1 className="mt-4 text-3xl font-black">الصفحة مش موجودة</h1>
        <p className="mt-3 text-sm leading-8 text-white/60">
          يمكن الرابط اتغير أو الصفحة اتشالت. تقدر ترجع للرئيسية أو تبدأ من
          المنيو على طول.
        </p>
        <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
          <Link
            href="/menu"
            className="inline-flex items-center justify-center gap-2 rounded-full bg-brand-500 px-6 py-3.5 text-sm font-black text-white transition hover:bg-brand-600"
          >
            <Flame className="size-4" aria-hidden="true" />
            افتح المنيو
          </Link>
          <Link
            href="/"
            className="inline-flex items-center justify-center gap-2 rounded-full border border-white/20 bg-white/5 px-6 py-3.5 text-sm font-bold text-white transition hover:bg-white/10"
          >
            الرئيسية
            <ArrowLeft className="size-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </div>
  );
}
