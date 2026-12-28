import Image from "next/image";
import { facebookPromos, facebookPromosNote } from "@/lib/business";

export function FacebookPromos({ className }: { className?: string }) {
  return (
    <div className={className}>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {facebookPromos.map((promo) => (
          <article
            key={promo.key}
            className="overflow-hidden rounded-[1.5rem] border border-forest-900/10 bg-white shadow-[0_18px_45px_-30px_rgba(11,61,40,0.45)]"
          >
            <div className="relative aspect-square overflow-hidden bg-cream">
              <Image
                src={promo.image.src}
                alt={promo.image.alt}
                width={promo.image.width}
                height={promo.image.height}
                sizes="(max-width: 640px) 92vw, (max-width: 1024px) 45vw, (max-width: 1280px) 30vw, 20vw"
                className="h-full w-full object-cover transition duration-500 hover:scale-105"
              />
            </div>
            <div className="p-4">
              <h3 className="text-sm font-black leading-6 text-forest-950 sm:text-base">
                {promo.title}
              </h3>
              <p className="mt-1.5 text-xs font-bold leading-5 text-brand-600 sm:text-sm">
                {promo.price}
              </p>
            </div>
          </article>
        ))}
      </div>
      <p className="mt-5 text-xs leading-6 text-forest-900/55">
        {facebookPromosNote}
      </p>
    </div>
  );
}
