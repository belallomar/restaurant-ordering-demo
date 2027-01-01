import { ArrowLeft, ExternalLink } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { buttonSecondary } from "@/components/ui/styles";
import { menuScanTitles, menuScans } from "@/lib/images";

export const metadata: Metadata = {
  title: "المنيو الأصلي",
  description:
    "صور صفحات منيو مطعم مسلم الأصلية: برجر، دجاج، لحوم، كبدة، أسماك، ميكسات، وجبات، أطفال، جانبية، كومبو وحلويات.",
  alternates: {
    canonical: "/menu/original",
  },
};

export default function OriginalMenuPage() {
  return (
    <>
      <section className="brand-pattern relative overflow-hidden bg-forest-950 py-14 text-white sm:py-16">
        <div className="absolute -start-24 bottom-0 size-72 rounded-full bg-brand-500/20 blur-3xl" />
        <div className="container-page relative">
          <p
            className="text-xs font-black tracking-[0.25em] text-brand-200"
            dir="ltr"
          >
            ORIGINAL MENU
          </p>
          <div className="mt-3 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <h1 className="text-h1 font-black">صور المنيو الأصلي</h1>
              <p className="measure mt-4 text-lead text-white/80">
                كل صفحات منيو مسلم المطبوعة، من غير تعديل. الصور معروضة هنا
                للمراجعة، والأسعار والمنتجات في صفحة المنيو مأخوذة من نفس
                الصفحات.
              </p>
            </div>
            <Link
              href="/menu"
              className="inline-flex min-h-11 w-fit items-center gap-2 rounded-full border border-white/25 bg-white/10 px-5 py-3 text-sm font-extrabold text-white transition hover:bg-white/15"
            >
              العودة للمنيو
              <ArrowLeft className="size-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      <div className="container-page py-12 sm:py-16">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {menuScans.map((scan, index) => (
            <article
              key={scan.src}
              id={`page-${index + 1}`}
              className="scroll-mt-28 overflow-hidden rounded-[1.75rem] border border-forest-900/10 bg-white shadow-[0_20px_60px_-45px_rgba(11,61,40,0.55)]"
            >
              <div className="flex items-center justify-between gap-3 border-b border-forest-900/10 px-5 py-4">
                <div>
                  <p className="text-xs font-black text-brand-700">
                    صفحة {index + 1}
                  </p>
                  <h2 className="mt-0.5 text-lg font-black text-forest-950">
                    {menuScanTitles[index]}
                  </h2>
                </div>
                <a
                  href={scan.src}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-cream px-4 py-2 text-xs font-bold text-forest-900 transition hover:bg-accent hover:text-on-accent"
                >
                  عرض
                  <ExternalLink className="size-3.5" aria-hidden="true" />
                </a>
              </div>
              <a
                href={scan.src}
                target="_blank"
                rel="noreferrer"
                className="block"
                aria-label={`فتح ${scan.alt} بحجم كامل`}
              >
                <Image
                  src={scan.src}
                  alt={scan.alt}
                  width={scan.width}
                  height={scan.height}
                  sizes="(max-width: 640px) 92vw, (max-width: 1024px) 45vw, 30vw"
                  className="h-auto w-full bg-cream"
                />
              </a>
            </article>
          ))}
        </div>

        <div className="mt-12 flex flex-col items-center gap-4 rounded-[2rem] border border-forest-900/10 bg-white p-8 text-center">
          <p className="measure text-base leading-7 text-forest-900/70">
            الصور الأصلية محفوظة كما هي. لو في صفحة غير واضحة، الأفضل تتأكد
            من الفرع قبل الطلب.
          </p>
          <Link href="/menu" className={buttonSecondary}>
            تصفح المنيو والطلب
            <ArrowLeft className="size-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </>
  );
}
