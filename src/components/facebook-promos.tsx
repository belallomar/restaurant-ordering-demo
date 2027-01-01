import { ExternalLink } from "lucide-react";
import Image from "next/image";
import { facebookPromos, facebookPromosNote } from "@/lib/business";

export function FacebookPromos({ className }: { className?: string }) {
  return (
    <div className={className}>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {facebookPromos.map((promo) => (
          <article
            key={promo.key}
            className="group overflow-hidden rounded-[1.5rem] border border-forest-900/10 bg-white shadow-[0_18px_45px_-30px_rgba(11,61,40,0.45)]"
          >
            <a
              href={promo.image.src}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`عرض صورة ${promo.title} بحجم كامل`}
              className="relative block aspect-square overflow-hidden bg-cream"
            >
              <Image
                src={promo.image.src}
                alt={promo.image.alt}
                width={promo.image.width}
                height={promo.image.height}
                sizes="(max-width: 640px) 92vw, (max-width: 1024px) 45vw, (max-width: 1280px) 30vw, 20vw"
                className="h-full w-full object-cover motion-safe:transition motion-safe:duration-500 group-hover:scale-105"
              />
              <span className="absolute bottom-3 end-3 inline-flex items-center gap-1 rounded-full bg-forest-950/85 px-2.5 py-1.5 text-xs font-bold text-white opacity-0 transition group-hover:opacity-100 group-focus-within:opacity-100">
                عرض الصورة
                <ExternalLink className="size-3" aria-hidden="true" />
              </span>
            </a>
            <div className="p-4">
              <h3 className="text-base font-black leading-6 text-forest-950">
                {promo.title}
              </h3>
              <p className="mt-1.5 text-base font-bold leading-7 text-brand-700">
                {promo.price}
              </p>
            </div>
          </article>
        ))}
      </div>
      <p className="measure mt-5 text-base leading-8 text-forest-900/75">
        {facebookPromosNote}
      </p>
    </div>
  );
}
