import {
  ArrowLeft,
  Bike,
  ChefHat,
  Flame,
  ShieldCheck,
  Store,
  Users,
} from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ProductCard } from "@/components/menu/product-card";
import { SectionHeading } from "@/components/ui/section-heading";
import {
  buttonGhost,
  buttonPrimary,
  buttonSecondary,
} from "@/components/ui/styles";
import { getCatalog } from "@/lib/catalog/server";
import {
  menuScanTitles,
  menuScans,
  restaurantImages,
} from "@/lib/images";

export const metadata: Metadata = {
  title: "مسلم | اطلب برجر ودجاج وسي فود أونلاين",
  description:
    "منيو مسلم كامل أونلاين: برجر، دجاج، لحوم، كبدة، أسماك، وجبات أطفال وحلويات. اطلب للتوصيل أو الاستلام من الفرع.",
};

export const dynamic = "force-dynamic";

const featuredLimit = 8;

export default async function HomePage() {
  const catalog = await getCatalog();
  const categoryName = new Map(
    catalog.categories.map((category) => [category.slug, category.name]),
  );
  const featured = catalog.products
    .filter((product) => product.isFeatured)
    .slice(0, featuredLimit);

  return (
    <>
      <section className="relative overflow-hidden bg-forest-950 text-white">
        <div className="absolute inset-0 brand-pattern opacity-30" />
        <div className="absolute -left-32 top-24 size-96 rounded-full bg-brand-500/20 blur-3xl" />
        <div className="absolute -right-24 bottom-0 size-80 rounded-full bg-flame/10 blur-3xl" />

        <div className="container-page relative grid min-h-[42rem] items-center gap-12 py-14 lg:grid-cols-[1.05fr_0.95fr] lg:py-20">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs font-black tracking-[0.18em] text-white/80">
              <Flame className="size-4 text-flame" aria-hidden="true" />
              منيو مسلم الأصلي
            </p>

            <h1 className="mt-6 max-w-2xl text-balance text-4xl font-black leading-[1.15] sm:text-5xl lg:text-6xl">
              طعم مسلم...
              <span className="mt-2 block text-brand-400">على أصوله.</span>
            </h1>

            <p className="mt-6 max-w-xl text-base leading-8 text-white/70 sm:text-lg">
              برجر، دجاج، لحوم، كبدة وسي فود من منيو مسلم الأصلي. اختار
              طلبك، سجّل دخولك، وخليه توصلك أو استلمه من الفرع.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href="/menu" className={buttonPrimary}>
                اطلب من المنيو
                <ArrowLeft className="size-4" aria-hidden="true" />
              </Link>
              <Link
                href="/menu/original"
                className="inline-flex items-center justify-center gap-2 rounded-full border border-white/20 bg-white/5 px-5 py-3 text-sm font-extrabold text-white transition hover:bg-white/10"
              >
                شوف صور المنيو
              </Link>
            </div>

            <ul className="mt-9 grid gap-3 text-sm text-white/70 sm:grid-cols-3">
              <li className="flex items-center gap-2.5 rounded-2xl border border-white/10 bg-white/5 px-3.5 py-3">
                <Bike className="size-5 shrink-0 text-brand-400" aria-hidden="true" />
                توصيل داخل نطاق الفرع
              </li>
              <li className="flex items-center gap-2.5 rounded-2xl border border-white/10 bg-white/5 px-3.5 py-3">
                <Store className="size-5 shrink-0 text-brand-400" aria-hidden="true" />
                استلام من الفرع
              </li>
              <li className="flex items-center gap-2.5 rounded-2xl border border-white/10 bg-white/5 px-3.5 py-3">
                <ShieldCheck
                  className="size-5 shrink-0 text-brand-400"
                  aria-hidden="true"
                />
                تحويل InstaPay يدوي
              </li>
            </ul>
          </div>

          <div className="relative mx-auto w-full max-w-md lg:max-w-lg">
            <div className="absolute -inset-3 rotate-2 rounded-[2.5rem] border border-white/10 bg-white/5" />
            <div className="relative aspect-[4/5] overflow-hidden rounded-[2rem] border-[6px] border-white/10 shadow-2xl">
              <Image
                src={restaurantImages.storefront.src}
                alt={restaurantImages.storefront.alt}
                fill
                priority
                sizes="(max-width: 1024px) 90vw, 40vw"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-forest-950 via-transparent to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-6">
                <p className="text-xs font-black tracking-[0.2em] text-brand-300">
                  MOUSLIM
                </p>
                <p className="mt-1 text-2xl font-black">فرع مسلم</p>
                <p className="mt-1 text-sm text-white/70">
                  من قلب المطعم... للمنيو الأصلي.
                </p>
              </div>
            </div>

            <div className="absolute -bottom-6 -right-3 hidden rotate-1 rounded-2xl bg-cream p-3.5 text-forest-950 shadow-xl sm:block">
              <div className="flex items-center gap-3">
                <span className="grid size-11 place-items-center rounded-xl bg-brand-500 text-white">
                  <Flame className="size-6" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-xs font-bold text-forest-900/55">منيو متنوع</p>
                  <p className="text-sm font-black">برجر • دجاج • سي فود</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="relative z-10 -mt-6 pb-16 pt-2 sm:-mt-8">
        <div className="container-page">
          <div className="rounded-[2rem] border border-forest-900/10 bg-white p-5 shadow-[0_30px_80px_-55px_rgba(5,46,31,0.65)] sm:p-7">
            <div className="mb-5 flex items-end justify-between gap-4">
              <div>
                <p className="text-xs font-black tracking-[0.22em] text-brand-600">
                  أقسام المنيو
                </p>
                <h2 className="mt-1 text-2xl font-black text-forest-950">
                  اختار اللي على مزاجك
                </h2>
              </div>
              <Link
                href="/menu"
                className="hidden items-center gap-1.5 text-sm font-black text-forest-900 transition hover:text-brand-600 sm:inline-flex"
              >
                كل المنيو
                <ArrowLeft className="size-4" aria-hidden="true" />
              </Link>
            </div>

            <div className="hide-scrollbar flex gap-4 overflow-x-auto pb-2">
              {catalog.categories.map((category) => (
                <Link
                  key={category.slug}
                  href={`/menu#${category.slug}`}
                  className="group relative block w-40 shrink-0 overflow-hidden rounded-2xl border border-forest-900/10 bg-forest-900 sm:w-48"
                >
                  <div className="relative aspect-[4/5]">
                    {category.imagePath ? (
                      <Image
                        src={category.imagePath}
                        alt={`قسم ${category.name}`}
                        fill
                        sizes="192px"
                        className="object-cover object-top transition duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className="absolute inset-0 grid place-items-center bg-gradient-to-br from-brand-500 to-forest-800">
                        <Flame className="size-12 text-white/40" aria-hidden="true" />
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-forest-950 via-forest-950/10 to-transparent" />
                    <div className="absolute inset-x-0 bottom-0 p-4 text-white">
                      <p className="text-base font-black">{category.name}</p>
                      <p className="mt-0.5 text-[0.68rem] font-bold text-white/60">
                        {catalog.products.filter(
                          (product) => product.categorySlug === category.slug,
                        ).length}{" "}
                        صنف
                      </p>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="pb-20">
        <div className="container-page">
          <SectionHeading
            eyebrow="من المنيو"
            title="أطباق تستاهل التجربة"
            description="اختيارات من أقسام المنيو المختلفة، وكل الأسعار والأحجام واضحة قبل ما تضيفها للسلة."
            action={
              <Link href="/menu" className={buttonSecondary}>
                شوف المنيو كامل
                <ArrowLeft className="size-4" aria-hidden="true" />
              </Link>
            }
          />
          <div className="mt-9 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {featured.map((product) => (
              <ProductCard
                key={product.slug}
                product={product}
                categoryName={
                  categoryName.get(product.categorySlug) ?? "منيو مسلم"
                }
              />
            ))}
          </div>
          {featured.length === 0 && (
            <p className="mt-8 rounded-2xl bg-white p-6 text-sm text-forest-900/60">
              المنيو بيتم تجهيزه الآن. ارجع لنا بعد قليل.
            </p>
          )}
        </div>
      </section>

      <section className="overflow-hidden border-y border-forest-900/10 bg-white py-20">
        <div className="container-page grid items-center gap-12 lg:grid-cols-[0.95fr_1.05fr]">
          <div className="relative min-h-[26rem]">
            <div className="absolute inset-x-8 inset-y-0 rotate-2 rounded-[2.5rem] bg-brand-100" />
            <div className="absolute inset-y-0 right-0 w-[78%] overflow-hidden rounded-[2rem] border-4 border-white shadow-xl">
              <Image
                src={restaurantImages.interior.src}
                alt={restaurantImages.interior.alt}
                fill
                sizes="(max-width: 1024px) 80vw, 35vw"
                className="object-cover"
              />
            </div>
            <div className="absolute bottom-6 left-0 w-[52%] overflow-hidden rounded-2xl border-4 border-white shadow-xl">
              <Image
                src={restaurantImages.tray.src}
                alt={restaurantImages.tray.alt}
                width={restaurantImages.tray.width}
                height={restaurantImages.tray.height}
                sizes="(max-width: 1024px) 45vw, 20vw"
                className="h-44 w-full object-cover"
              />
            </div>
          </div>

          <div>
            <p className="text-xs font-black tracking-[0.25em] text-brand-600">
              عن مسلم
            </p>
            <h2 className="mt-2 text-3xl font-black leading-tight text-forest-950 sm:text-4xl">
              منيو متنوع، وجلسة تليق باللمة.
            </h2>
            <p className="mt-4 text-sm leading-8 text-forest-900/65 sm:text-base">
              من سندوتش سريع على الطريق، لوجبة عائلية في الصالة أو ركن
              الأطفال — مسلم جمع لك أقسام المنيو في مكان واحد، وخلّى الطلب
              أونلاين أسهل.
            </p>

            <div className="mt-7 grid gap-3 sm:grid-cols-3">
              {[
                {
                  icon: ChefHat,
                  title: "يتحضّر بعد الطلب",
                  text: "طلبك يبدأ تجهيزه بعد التأكيد.",
                },
                {
                  icon: Users,
                  title: "جلسات عائلية",
                  text: "صالة داخلية وركن مخصص للأطفال.",
                },
                {
                  icon: ShieldCheck,
                  title: "طلب واضح",
                  text: "الأسعار والأحجام ظاهرة قبل الدفع.",
                },
              ].map((item) => (
                <div
                  key={item.title}
                  className="rounded-2xl border border-forest-900/10 bg-cream/70 p-4"
                >
                  <item.icon
                    className="size-5 text-brand-600"
                    aria-hidden="true"
                  />
                  <p className="mt-2 text-sm font-black text-forest-950">
                    {item.title}
                  </p>
                  <p className="mt-1 text-xs leading-5 text-forest-900/55">
                    {item.text}
                  </p>
                </div>
              ))}
            </div>

            <Link href="/about" className={`${buttonGhost} mt-6 px-0`}>
              اعرف أكثر عن المكان
              <ArrowLeft className="size-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      <section className="brand-pattern relative overflow-hidden bg-forest-950 py-20 text-white">
        <div className="absolute -left-20 top-10 size-72 rounded-full bg-brand-500/15 blur-3xl" />
        <div className="container-page relative">
          <SectionHeading
            light
            eyebrow="زي ما هو"
            title="صور المنيو الأصلي"
            description="كل صفحة من منيو مسلم المطبوع، موجودة هنا للمراجعة. اضغط على أي صفحة تشوفها بحجم أكبر."
            action={
              <Link
                href="/menu/original"
                className="inline-flex items-center justify-center gap-2 rounded-full border border-white/20 bg-white/5 px-5 py-3 text-sm font-extrabold text-white transition hover:bg-white/10"
              >
                افتح كل الصفحات
                <ArrowLeft className="size-4" aria-hidden="true" />
              </Link>
            }
          />

          <div className="hide-scrollbar mt-9 flex gap-4 overflow-x-auto pb-4">
            {menuScans.map((scan, index) => (
              <Link
                key={scan.src}
                href={`/menu/original#page-${index + 1}`}
                className="group relative w-40 shrink-0 overflow-hidden rounded-2xl border border-white/10 bg-white/5 sm:w-48"
                aria-label={`${menuScanTitles[index]} — عرض صفحة المنيو`}
              >
                <div className="relative aspect-[3/4]">
                  <Image
                    src={scan.src}
                    alt={scan.alt}
                    fill
                    sizes="192px"
                    className="object-cover object-top transition duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-forest-950 via-transparent to-transparent opacity-80" />
                  <div className="absolute inset-x-0 bottom-0 p-3.5">
                    <p className="text-sm font-black">{menuScanTitles[index]}</p>
                    <p className="mt-0.5 text-[0.65rem] font-bold text-white/55">
                      منيو مسلم
                    </p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20">
        <div className="container-page grid items-center gap-10 lg:grid-cols-2">
          <div className="order-2 lg:order-1">
            <p className="text-xs font-black tracking-[0.25em] text-brand-600">
              للعيلة والصغار
            </p>
            <h2 className="mt-2 text-3xl font-black leading-tight text-forest-950 sm:text-4xl">
              ركن الأطفال جزء من التجربة.
            </h2>
            <p className="mt-4 text-sm leading-8 text-forest-900/65 sm:text-base">
              في فرع مسلم مساحة ألعاب مخصصة للأطفال، عشان تستمتع بوجبتك
              واللمة من غير استعجال. اسأل عن المتاح عند الزيارة.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/menu" className={buttonPrimary}>
                اطلب دلوقتي
                <ArrowLeft className="size-4" aria-hidden="true" />
              </Link>
              <Link href="/about" className={buttonSecondary}>
                صور المكان
              </Link>
            </div>
          </div>

          <div className="order-1 grid grid-cols-2 gap-4 lg:order-2">
            <div className="relative col-span-2 overflow-hidden rounded-[2rem] border-4 border-white shadow-lg">
              <Image
                src={restaurantImages.kidsArea.src}
                alt={restaurantImages.kidsArea.alt}
                width={restaurantImages.kidsArea.width}
                height={restaurantImages.kidsArea.height}
                sizes="(max-width: 1024px) 90vw, 42vw"
                className="h-64 w-full object-cover sm:h-80"
              />
            </div>
            <div className="relative overflow-hidden rounded-2xl border-4 border-white shadow-lg">
              <Image
                src={restaurantImages.brickDining.src}
                alt={restaurantImages.brickDining.alt}
                width={restaurantImages.brickDining.width}
                height={restaurantImages.brickDining.height}
                sizes="(max-width: 1024px) 45vw, 21vw"
                className="h-44 w-full object-cover"
              />
            </div>
            <div className="relative overflow-hidden rounded-2xl border-4 border-white shadow-lg">
              <Image
                src={restaurantImages.tray.src}
                alt={restaurantImages.tray.alt}
                width={restaurantImages.tray.width}
                height={restaurantImages.tray.height}
                sizes="(max-width: 1024px) 45vw, 21vw"
                className="h-44 w-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="container-page pb-20">
        <div className="brand-pattern relative overflow-hidden rounded-[2.25rem] bg-gradient-to-br from-brand-500 via-brand-600 to-brand-700 px-6 py-12 text-white sm:px-12 sm:py-16">
          <div className="absolute -left-10 -top-16 size-56 rounded-full border-[28px] border-white/10" />
          <div className="relative flex flex-col items-start justify-between gap-7 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <p className="text-xs font-black tracking-[0.25em] text-white/65">
                جاهز؟
              </p>
              <h2 className="mt-2 text-3xl font-black leading-tight sm:text-4xl">
                سيبك من الحيرة... اطلب من مسلم.
              </h2>
              <p className="mt-3 text-sm leading-7 text-white/75">
                سجّل دخولك، راجع السلة، واختار توصيل أو استلام. الدفع عبر
                تحويل InstaPay يدوي، وفريق المطعم بيأكد استلام التحويل بعد
                المراجعة.
              </p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Link
                href="/menu"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-forest-950 px-6 py-3.5 text-sm font-black text-white transition hover:bg-forest-900"
              >
                ابدأ الطلب
                <ArrowLeft className="size-4" aria-hidden="true" />
              </Link>
              <Link
                href="/login"
                className="inline-flex items-center justify-center gap-2 rounded-full border border-white/30 bg-white/10 px-6 py-3.5 text-sm font-black text-white transition hover:bg-white/20"
              >
                تسجيل الدخول
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
