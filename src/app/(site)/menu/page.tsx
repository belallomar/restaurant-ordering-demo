import { Search, X } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ProductCard } from "@/components/menu/product-card";
import { buttonPrimary, inputClasses } from "@/components/ui/styles";
import { getCatalog } from "@/lib/catalog/server";
import { cn } from "@/lib/cn";
import { getLocalImageSize } from "@/lib/images";

export const metadata: Metadata = {
  title: "المنيو",
  description:
    "تصفح منيو مسلم: برجر، دجاج، لحوم، كبدة، أسماك، وجبات مسلم، وجبات الربع، أطفال، جانبية، كومبو وحلويات.",
};

export const dynamic = "force-dynamic";

type MenuPageProps = {
  searchParams: Promise<{ q?: string | string[] }>;
};

export default async function MenuPage({ searchParams }: MenuPageProps) {
  const params = await searchParams;
  const rawQuery = Array.isArray(params.q) ? params.q[0] : params.q;
  const query = rawQuery?.trim() ?? "";
  const catalog = await getCatalog();
  const categoryNames = new Map(
    catalog.categories.map((category) => [category.slug, category.name]),
  );

  const normalized = query.toLowerCase();
  const filteredProducts = normalized
    ? catalog.products.filter((product) => {
        const category = categoryNames.get(product.categorySlug) ?? "";
        return [product.name, product.description, category]
          .join(" ")
          .toLowerCase()
          .includes(normalized);
      })
    : catalog.products;

  return (
    <>
      <section className="brand-pattern relative overflow-hidden bg-forest-950 py-14 text-white sm:py-16">
        <div className="absolute -left-20 top-0 size-72 rounded-full bg-brand-500/20 blur-3xl" />
        <div className="container-page relative">
          <p className="text-xs font-black tracking-[0.25em] text-brand-300">
            MOUSLIM MENU
          </p>
          <div className="mt-3 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <h1 className="text-4xl font-black leading-tight sm:text-5xl">
                منيو مسلم
              </h1>
              <p className="mt-4 text-sm leading-8 text-white/65 sm:text-base">
                كل الأقسام والأسعار في مكان واحد. اختار القسم أو ابحث باسم
                الطبق، وافتح المنتج تشوف أحجامه وتفاصيله.
              </p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/5 px-5 py-4 text-sm text-white/70">
              <span className="font-black text-white">
                {catalog.products.length}
              </span>{" "}
              صنف في {catalog.categories.length} أقسام
            </div>
          </div>

          <form
            action="/menu"
            method="get"
            className="mt-8 flex max-w-2xl flex-col gap-3 rounded-[1.5rem] bg-white/10 p-2.5 backdrop-blur-sm sm:flex-row"
          >
            <label htmlFor="menu-search" className="sr-only">
              ابحث في المنيو
            </label>
            <div className="relative flex-1">
              <Search
                className="pointer-events-none absolute right-4 top-1/2 size-5 -translate-y-1/2 text-forest-900/40"
                aria-hidden="true"
              />
              <input
                id="menu-search"
                name="q"
                type="search"
                defaultValue={query}
                placeholder="ابحث باسم الطبق أو القسم..."
                className={cn(inputClasses, "border-transparent py-3 pr-12")}
              />
            </div>
            <button type="submit" className={buttonPrimary}>
              ابحث
            </button>
            {query && (
              <Link
                href="/menu"
                className="inline-flex items-center justify-center gap-1 rounded-full px-4 py-3 text-sm font-bold text-white/75 transition hover:bg-white/10 hover:text-white"
              >
                <X className="size-4" aria-hidden="true" />
                مسح
              </Link>
            )}
          </form>
        </div>
      </section>

      {!normalized && (
        <div className="sticky top-[4.75rem] z-30 border-b border-forest-900/10 bg-cream/95 backdrop-blur-xl">
          <div className="container-page">
            <nav
              className="hide-scrollbar flex gap-2 overflow-x-auto py-3"
              aria-label="أقسام المنيو"
            >
              {catalog.categories.map((category) => (
                <Link
                  key={category.slug}
                  href={`#${category.slug}`}
                  className="shrink-0 rounded-full border border-forest-900/10 bg-white px-4 py-2 text-sm font-bold text-forest-900/70 transition hover:border-brand-300 hover:text-brand-700"
                >
                  {category.name}
                </Link>
              ))}
            </nav>
          </div>
        </div>
      )}

      <div className="container-page py-12 sm:py-16">
        {normalized ? (
          <section aria-labelledby="search-results-heading">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-xs font-black tracking-[0.2em] text-brand-600">
                  نتائج البحث
                </p>
                <h2
                  id="search-results-heading"
                  className="mt-2 text-2xl font-black text-forest-950 sm:text-3xl"
                >
                  «{query}»
                </h2>
              </div>
              <p className="text-sm text-forest-900/55">
                {filteredProducts.length} نتيجة
              </p>
            </div>

            {filteredProducts.length > 0 ? (
              <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {filteredProducts.map((product) => (
                  <ProductCard
                    key={product.slug}
                    product={product}
                    categoryName={
                      categoryNames.get(product.categorySlug) ?? "منيو مسلم"
                    }
                  />
                ))}
              </div>
            ) : (
              <div className="mt-8 rounded-[2rem] border border-forest-900/10 bg-white p-10 text-center">
                <p className="text-lg font-black text-forest-950">
                  مفيش نتائج لـ «{query}»
                </p>
                <p className="mt-2 text-sm text-forest-900/55">
                  جرّب اسم تاني، أو ارجع لكل المنيو.
                </p>
                <Link href="/menu" className={`${buttonPrimary} mt-6`}>
                  كل المنيو
                </Link>
              </div>
            )}
          </section>
        ) : (
          <div className="space-y-16">
            {catalog.categories.map((category) => {
              const categoryProducts = catalog.products
                .filter((product) => product.categorySlug === category.slug)
                .sort((a, b) => a.sortOrder - b.sortOrder);

              if (categoryProducts.length === 0) return null;

              const imageSize = getLocalImageSize(category.imagePath);

              return (
                <section
                  key={category.slug}
                  id={category.slug}
                  className="scroll-mt-36"
                  aria-labelledby={`${category.slug}-heading`}
                >
                  <div className="flex flex-col gap-4 border-b border-forest-900/10 pb-5 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-4">
                      {category.imagePath && (
                        <div className="relative size-14 shrink-0 overflow-hidden rounded-2xl border border-forest-900/10 bg-white">
                          <Image
                            src={category.imagePath}
                            alt={`صفحة ${category.name} من منيو مسلم`}
                            width={imageSize.width}
                            height={imageSize.height}
                            sizes="56px"
                            className="size-full object-cover object-top"
                          />
                        </div>
                      )}
                      <div>
                        <h2
                          id={`${category.slug}-heading`}
                          className="text-2xl font-black text-forest-950"
                        >
                          {category.name}
                        </h2>
                        <p className="mt-1 text-sm text-forest-900/55">
                          {category.description}
                        </p>
                      </div>
                    </div>
                    <span className="w-fit rounded-full bg-forest-900/5 px-3 py-1.5 text-xs font-bold text-forest-900/60">
                      {categoryProducts.length} صنف
                    </span>
                  </div>

                  <div className="mt-7 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                    {categoryProducts.map((product) => (
                      <ProductCard
                        key={product.slug}
                        product={product}
                        categoryName={category.name}
                      />
                    ))}
                  </div>
                </section>
              );
            })}
          </div>
        )}
      </div>
    </>
  );
}
