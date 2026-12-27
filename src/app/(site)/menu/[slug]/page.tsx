import { ArrowLeft, Flame, ShieldCheck } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AddToCartForm } from "@/components/menu/add-to-cart-form";
import { ProductCard } from "@/components/menu/product-card";
import { formatMoney } from "@/lib/money";
import { getMinPrice } from "@/lib/catalog/helpers";
import { getCatalog } from "@/lib/catalog/server";
import { getLocalImageSize, menuScans } from "@/lib/images";

export const dynamic = "force-dynamic";

type ProductPageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const catalog = await getCatalog();
  const product = catalog.products.find((item) => item.slug === slug);
  const category = catalog.categories.find(
    (item) => item.slug === product?.categorySlug,
  );

  if (!product) {
    return { title: "المنتج غير موجود" };
  }

  return {
    title: product.name,
    description:
      product.description ||
      `${product.name} من قسم ${category?.name ?? "منيو مسلم"} — اطلب أونلاين.`,
    openGraph: {
      title: `${product.name} | مسلم`,
      description: product.description,
      images: category?.imagePath
        ? [{ url: category.imagePath }]
        : undefined,
    },
  };
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params;
  const catalog = await getCatalog();
  const product = catalog.products.find((item) => item.slug === slug);

  if (!product) notFound();

  const category = catalog.categories.find(
    (item) => item.slug === product.categorySlug,
  );
  const related = catalog.products
    .filter(
      (item) =>
        item.categorySlug === product.categorySlug && item.slug !== product.slug,
    )
    .slice(0, 4);

  const menuPageIndex = category
    ? menuScans.findIndex((scan) => scan.src === category.imagePath)
    : -1;
  const categoryImageSize = category
    ? getLocalImageSize(category.imagePath)
    : { width: 650, height: 700 };

  return (
    <>
      <div className="border-b border-forest-900/10 bg-white/60">
        <div className="container-page py-4">
          <nav className="flex flex-wrap items-center gap-2 text-xs font-bold text-forest-900/55">
            <Link href="/" className="transition hover:text-brand-600">
              الرئيسية
            </Link>
            <span aria-hidden="true">/</span>
            <Link href="/menu" className="transition hover:text-brand-600">
              المنيو
            </Link>
            <span aria-hidden="true">/</span>
            {category && (
              <>
                <Link
                  href={`/menu#${category.slug}`}
                  className="transition hover:text-brand-600"
                >
                  {category.name}
                </Link>
                <span aria-hidden="true">/</span>
              </>
            )}
            <span className="text-forest-950">{product.name}</span>
          </nav>
        </div>
      </div>

      <div className="container-page py-10 sm:py-14">
        <div className="grid gap-8 lg:grid-cols-[0.92fr_1.08fr] lg:gap-12">
          <div className="space-y-5">
            <div className="brand-pattern relative flex min-h-[24rem] flex-col justify-between overflow-hidden rounded-[2rem] bg-gradient-to-br from-brand-500 via-brand-600 to-forest-800 p-7 text-white shadow-xl sm:min-h-[29rem]">
              <div className="absolute -left-12 -top-12 size-48 rounded-full border-[24px] border-white/10" />
              <div className="absolute -bottom-16 -right-10 size-56 rotate-12 rounded-[2.5rem] border-[24px] border-white/10" />
              <div className="flex items-start justify-between gap-4">
                <span className="rounded-full bg-white/15 px-3.5 py-1.5 text-xs font-black backdrop-blur-sm">
                  {category?.name ?? "منيو مسلم"}
                </span>
                <Flame className="size-8 text-flame" aria-hidden="true" />
              </div>
              <div>
                <p className="text-xs font-black tracking-[0.25em] text-white/60">
                  MOUSLIM
                </p>
                <h2 className="mt-2 max-w-md text-4xl font-black leading-tight sm:text-5xl">
                  {product.name}
                </h2>
                <p className="mt-4 text-sm font-bold text-white/75">
                  {product.variants.length > 0 ? "يبدأ من " : "السعر "}
                  {formatMoney(getMinPrice(product))}
                </p>
              </div>
            </div>

            {category && (
              <div className="flex items-center gap-4 rounded-[1.5rem] border border-forest-900/10 bg-white p-4">
                <div className="relative h-20 w-16 shrink-0 overflow-hidden rounded-xl border border-forest-900/10 bg-cream">
                  <Image
                    src={category.imagePath}
                    alt={`صفحة ${category.name} من المنيو الأصلي`}
                    width={categoryImageSize.width}
                    height={categoryImageSize.height}
                    sizes="64px"
                    className="h-full w-full object-cover object-top"
                  />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-black text-forest-950">
                    من المنيو الأصلي
                  </p>
                  <p className="mt-1 text-xs leading-5 text-forest-900/55">
                    راجع صفحة {category.name} في صور المنيو.
                  </p>
                </div>
                <Link
                  href={`/menu/original${menuPageIndex >= 0 ? `#page-${menuPageIndex + 1}` : ""}`}
                  className="shrink-0 rounded-full bg-cream px-3.5 py-2 text-xs font-black text-forest-900 transition hover:bg-brand-500 hover:text-white"
                >
                  الصفحة
                </Link>
              </div>
            )}
          </div>

          <div>
            <p className="text-xs font-black tracking-[0.22em] text-brand-600">
              {category?.name ?? "منيو مسلم"}
            </p>
            <h1 className="mt-2 text-3xl font-black leading-tight text-forest-950 sm:text-4xl">
              {product.name}
            </h1>
            <p className="mt-4 max-w-xl text-sm leading-8 text-forest-900/65 sm:text-base">
              {product.description}
            </p>

            <div className="mt-7 rounded-[1.75rem] border border-forest-900/10 bg-white p-5 shadow-[0_20px_60px_-45px_rgba(11,61,40,0.6)] sm:p-6">
              <AddToCartForm
                product={product}
                categoryName={category?.name ?? "منيو مسلم"}
              />
            </div>

            <ul className="mt-5 grid gap-2 text-xs text-forest-900/55 sm:grid-cols-2">
              <li className="flex items-center gap-2 rounded-xl bg-white px-3 py-2.5">
                <ShieldCheck className="size-4 text-forest-600" aria-hidden="true" />
                الدفع كاش عند الاستلام أو التوصيل
              </li>
              <li className="flex items-center gap-2 rounded-xl bg-white px-3 py-2.5">
                <Flame className="size-4 text-brand-600" aria-hidden="true" />
                من منيو مسلم الأصلي
              </li>
            </ul>
          </div>
        </div>

        {related.length > 0 && (
          <section className="mt-16 border-t border-forest-900/10 pt-10">
            <div className="flex items-end justify-between gap-4">
              <div>
                <p className="text-xs font-black tracking-[0.2em] text-brand-600">
                  كمان من القسم
                </p>
                <h2 className="mt-2 text-2xl font-black text-forest-950">
                  جرّب كمان
                </h2>
              </div>
              <Link
                href={`/menu#${product.categorySlug}`}
                className="inline-flex items-center gap-1.5 text-sm font-black text-forest-900 transition hover:text-brand-600"
              >
                كل {category?.name ?? "القسم"}
                <ArrowLeft className="size-4" aria-hidden="true" />
              </Link>
            </div>
            <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {related.map((item) => (
                <ProductCard
                  key={item.slug}
                  product={item}
                  categoryName={category?.name ?? "منيو مسلم"}
                />
              ))}
            </div>
          </section>
        )}
      </div>
    </>
  );
}
