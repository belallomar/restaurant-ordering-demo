import { Flame } from "lucide-react";
import Link from "next/link";
import { getMinPrice } from "@/lib/catalog/helpers";
import type { CatalogProduct } from "@/lib/catalog/types";
import { cn } from "@/lib/cn";
import { formatMoney } from "@/lib/money";

// One cohesive brand family (forest + burnt orange) so product cards stay
// readable with white text while keeping subtle per-category variation.
const categoryTones: Record<string, string> = {
  burgers: "from-brand-700 via-brand-800 to-forest-900",
  chicken: "from-brand-700 via-brand-700 to-forest-800",
  meat: "from-brand-800 via-brand-900 to-forest-950",
  liver: "from-forest-700 via-forest-800 to-forest-950",
  fish: "from-forest-600 via-forest-800 to-forest-950",
  meals: "from-forest-700 via-forest-900 to-forest-950",
  quarter: "from-brand-700 via-brand-900 to-forest-950",
  kids: "from-brand-700 via-brand-700 to-brand-900",
  sides: "from-brand-700 via-brand-800 to-forest-900",
  combos: "from-forest-800 via-brand-800 to-forest-950",
};

export function ProductCard({
  product,
  categoryName,
}: {
  product: CatalogProduct;
  categoryName: string;
}) {
  const minPrice = getMinPrice(product);
  const hasRange = product.variants.length > 1;
  const tone = categoryTones[product.categorySlug] ?? categoryTones.burgers;

  return (
    <article className="group h-full overflow-hidden rounded-[1.75rem] border border-forest-900/10 bg-white shadow-[0_20px_60px_-40px_rgba(11,61,40,0.55)] transition duration-300 hover:shadow-[0_28px_60px_-32px_rgba(11,61,40,0.45)] motion-safe:hover:-translate-y-1">
      <Link href={`/menu/${product.slug}`} className="flex h-full flex-col">
        <div
          className={cn(
            "brand-pattern relative flex min-h-44 flex-col justify-between overflow-hidden bg-gradient-to-br p-5 text-white",
            tone,
          )}
        >
          <div className="relative flex items-start justify-between gap-3">
            <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-black text-white backdrop-blur-sm">
              {categoryName}
            </span>
            <Flame
              className="size-6 text-white/85 transition group-hover:text-flame motion-safe:group-hover:scale-110"
              aria-hidden="true"
            />
          </div>
          <div className="relative mt-8">
            <p className="text-xs font-bold text-white/85">منيو مسلم</p>
            <h3 className="mt-1 text-xl font-black leading-snug sm:text-2xl">
              {product.name}
            </h3>
          </div>
        </div>

        <div className="flex flex-1 flex-col justify-between gap-5 p-5">
          <p className="line-clamp-2 text-base leading-7 text-forest-900/75">
            {product.description}
          </p>
          <div className="flex items-end justify-between gap-3">
            <div>
              {hasRange && (
                <span className="block text-xs font-bold text-forest-900/70">
                  يبدأ من
                </span>
              )}
              <span className="text-lg font-black text-forest-950">
                {formatMoney(minPrice)}
              </span>
            </div>
            <span className="grid size-11 shrink-0 place-items-center rounded-full bg-cream text-forest-900 transition group-hover:bg-accent group-hover:text-on-accent">
              <svg
                viewBox="0 0 24 24"
                className="size-4 fill-none stroke-current stroke-2"
                aria-hidden="true"
              >
                <path d="M15 6l-6 6 6 6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
          </div>
        </div>
      </Link>
    </article>
  );
}
