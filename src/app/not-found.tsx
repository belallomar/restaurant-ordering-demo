import { ArrowLeft, Flame } from "lucide-react";
import Link from "next/link";
import { BrandLogo } from "@/components/brand-logo";
import { buttonPrimary } from "@/components/ui/styles";

export default function NotFound() {
  return (
    <div className="brand-pattern grid min-h-dvh place-items-center overflow-hidden bg-forest-950 px-4 py-16 text-white">
      <div className="relative w-full max-w-lg text-center">
        <div className="flex justify-center">
          <Link href="/" className="inline-flex min-h-11 items-center rounded-xl">
            <BrandLogo variant="light" />
          </Link>
        </div>
        <p className="mt-10 text-7xl font-black text-brand-300">٤٠٤</p>
        <h1 className="mt-4 text-h2 font-black">الصفحة مش موجودة</h1>
        <p className="mx-auto mt-3 max-w-sm text-base leading-8 text-white/80">
          يمكن الرابط اتغير أو الصفحة اتشالت. تقدر ترجع للرئيسية أو تبدأ من
          المنيو على طول.
        </p>
        <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
          <Link href="/menu" className={buttonPrimary}>
            <Flame className="size-4" aria-hidden="true" />
            افتح المنيو
          </Link>
          <Link
            href="/"
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-white/25 bg-white/10 px-6 py-3.5 text-sm font-bold text-white transition hover:bg-white/15 active:scale-[0.98]"
          >
            الرئيسية
            <ArrowLeft className="size-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </div>
  );
}
