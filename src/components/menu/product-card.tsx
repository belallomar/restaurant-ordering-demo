import { Flame } from "lucide-react";
import Link from "next/link";
import { getMinPrice } from "@/lib/catalog/helpers";
import type { CatalogProduct } from "@/lib/catalog/types";
import { cn } from "@/lib/cn";
import { formatMoney } from "@/lib/money";

const categoryTones: Record<string, string> = {
  burgers: "from-[#e85d04] via-brand-500 to-[#dc2f02]",
  chicken: "from-[#f48c06] via-[#faa307] to-[#d97706]",
  meat: "from-[#9d0208] via-[#dc2f02] to-[#6a040f]",
  liver: "from-[#7f5539] via-[#9c6644] to-[#5c3d2e]",
  fish: "from-[#0077b6] via-[#0096c7] to-[#023e8a]",
  meals: "from-forest-700 via-forest-800 to-[#052e1f]",
  quarter: "from-[#9a3412] via-[#c2410c] to-[#7c2d12]",
  kids: "from-[#d97706] via-[#f59e0b] to-[#b45309]",
  sides: "from-[#ca8a04] via-[#eab308] to-[#a16207]",
  combos: "from-[#7c3aed] via-[#9333ea] to-[#581c87]",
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
    <article className="group h-full overflow-hidden rounded-[1.75rem] border border-forest-900/10 bg-white shadow-[0_20px_60px_-40px_rgba(11,61,40,0.55)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_28px_60px_-32px_rgba(11,61,40,0.45)]">
      <Link
        href={`/menu/${product.slug}`}
        className="flex h-full flex-col focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-600"
      >
        <div
          className={cn(
            "brand-pattern relative flex min-h-44 flex-col justify-between overflow-hidden bg-gradient-to-br p-5 text-white",
            tone,
          )}
        >
          <div className="relative flex items-start justify-between gap-3">
            <span className="rounded-full bg-white/15 px-3 py-1 text-[0.68rem] font-black text-white backdrop-blur-sm">
              {categoryName}
            </span>
            <Flame
              className="size-6 text-white/75 transition group-hover:scale-110 group-hover:text-flame"
              aria-hidden="true"
            />
          </div>
          <div className="relative mt-8">
            <p className="text-[0.65rem] font-bold tracking-[0.2em] text-white/60">
              منيو مسلم
            </p>
            <h3 className="mt-1 text-xl font-black leading-snug sm:text-2xl">
              {product.name}
            </h3>
          </div>
        </div>

        <div className="flex flex-1 flex-col justify-between gap-5 p-5">
          <p className="line-clamp-2 text-sm leading-6 text-forest-900/60">
            {product.description}
          </p>
          <div className="flex items-end justify-between gap-3">
            <div>
              {hasRange && (
                <span className="block text-[0.68rem] font-bold text-forest-900/45">
                  يبدأ من
                </span>
              )}
              <span className="text-lg font-black text-forest-950">
                {formatMoney(minPrice)}
              </span>
            </div>
            <span className="grid size-10 shrink-0 place-items-center rounded-full bg-cream text-forest-900 transition group-hover:bg-brand-500 group-hover:text-white">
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
