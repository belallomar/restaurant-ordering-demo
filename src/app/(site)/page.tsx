import {
  ArrowLeft,
  Bike,
  ChefHat,
  Clock,
  ExternalLink,
  Facebook,
  Flame,
  MapPin,
  Phone,
  ShieldCheck,
  Store,
  Users,
} from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { FacebookPromos } from "@/components/facebook-promos";
import { ProductCard } from "@/components/menu/product-card";
import { SectionHeading } from "@/components/ui/section-heading";
import {
  buttonGhost,
  buttonPrimary,
  buttonSecondary,
} from "@/components/ui/styles";
import { businessContact, facebookUrl, telHref } from "@/lib/business";
import { getCatalog } from "@/lib/catalog/server";
import {
  facebookImages,
  menuScanTitles,
  menuScans,
  restaurantImages,
} from "@/lib/images";
import { siteUrl } from "@/lib/site";

export const metadata: Metadata = {
  title: "اطلب برجر ودجاج وسي فود أونلاين",
  description:
    "منيو مسلم كامل أونلاين: برجر، دجاج، لحوم، كبدة، أسماك، وجبات أطفال وحلويات. اطلب للتوصيل أو الاستلام من الفرع.",
  alternates: {
    canonical: "/",
  },
};

export const dynamic = "force-dynamic";

const featuredLimit = 8;

const restaurantJsonLd = {
  "@context": "https://schema.org",
  "@type": "Restaurant",
  name: "مسلم",
  alternateName: "Mouslim Sandwich",
  url: siteUrl,
  image: `${siteUrl}${facebookImages.cover.src}`,
  telephone: businessContact.phoneDisplay,
  email: businessContact.email,
  priceRange: businessContact.priceRange,
  servesCuisine: ["برجر", "دجاج", "لحوم", "سي فود"],
  hasMenu: `${siteUrl}/menu`,
  sameAs: [facebookUrl],
  address: {
    "@type": "PostalAddress",
    streetAddress: "91 شارع خالد بن الوليد",
    addressLocality: "الإسكندرية",
    addressCountry: "EG",
    postalCode: "00203",
  },
  geo: {
    "@type": "GeoCoordinates",
    latitude: 31.2162895,
    longitude: 30.0128899,
  },
};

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
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(restaurantJsonLd),
        }}
      />

      <section className="relative overflow-hidden bg-forest-950 text-white">
        <div className="absolute inset-0 brand-pattern opacity-30" />
        <div className="absolute -start-32 top-24 size-96 rounded-full bg-brand-500/20 blur-3xl" />
        <div className="absolute -end-24 bottom-0 size-80 rounded-full bg-flame/10 blur-3xl" />

        <div className="container-page relative grid min-h-[42rem] items-center gap-12 py-14 lg:grid-cols-[1.05fr_0.95fr] lg:py-20">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs font-black text-white/85">
              <Flame className="size-4 text-flame" aria-hidden="true" />
              منيو مسلم الأصلي
            </p>

            <h1 className="mt-6 max-w-2xl text-h1 font-black">
              طعم مسلم...
              <span className="mt-2 block text-brand-300">على أصوله.</span>
            </h1>

            <p className="measure mt-6 text-lead text-white/80">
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
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-white/25 bg-white/10 px-5 py-3 text-sm font-extrabold text-white transition hover:bg-white/15"
              >
                شوف صور المنيو
              </Link>
            </div>

            <ul className="mt-9 flex flex-wrap items-center gap-x-5 gap-y-3 text-sm font-bold text-white/80">
              <li className="inline-flex min-h-11 items-center gap-2">
                <Bike className="size-5 shrink-0 text-brand-300" aria-hidden="true" />
                توصيل داخل نطاق الفرع
              </li>
              <li aria-hidden="true" className="hidden h-4 w-px bg-white/20 sm:block" />
              <li className="inline-flex min-h-11 items-center gap-2">
                <Store className="size-5 shrink-0 text-brand-300" aria-hidden="true" />
                استلام من الفرع
              </li>
              <li aria-hidden="true" className="hidden h-4 w-px bg-white/20 sm:block" />
              <li className="inline-flex min-h-11 items-center gap-2">
                <ShieldCheck
                  className="size-5 shrink-0 text-brand-300"
                  aria-hidden="true"
                />
                الدفع كاش عند الاستلام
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
                <p className="text-xs font-black tracking-[0.2em] text-brand-200" dir="ltr">
                  MOUSLIM
                </p>
                <p className="mt-1 text-2xl font-black">فرع مسلم</p>
                <p className="mt-1 text-base text-white/85">
                  من قلب المطعم... للمنيو الأصلي.
                </p>
              </div>
            </div>

            <div className="absolute -bottom-6 -end-3 hidden rotate-1 rounded-2xl bg-cream p-3.5 text-forest-950 shadow-xl sm:block">
              <div className="flex items-center gap-3">
                <span className="grid size-11 place-items-center rounded-xl bg-brand-700 text-white">
                  <Flame className="size-6" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-xs font-bold text-forest-900/70">منيو متنوع</p>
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
                <p className="text-xs font-black text-brand-700">
                  أقسام المنيو
                </p>
                <h2 className="mt-1 text-h3 font-black text-forest-950">
                  اختار اللي على مزاجك
                </h2>
              </div>
              <Link
                href="/menu"
                className="hidden min-h-11 items-center gap-1.5 text-sm font-black text-forest-900 transition hover:text-brand-700 sm:inline-flex"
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
                        className="object-cover object-top motion-safe:transition motion-safe:duration-500 motion-safe:group-hover:scale-105"
                      />
                    ) : (
                      <div className="absolute inset-0 grid place-items-center bg-gradient-to-br from-brand-500 to-forest-800">
                        <Flame className="size-12 text-white/40" aria-hidden="true" />
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-forest-950 via-forest-950/10 to-transparent" />
                    <div className="absolute inset-x-0 bottom-0 p-4 text-white">
                      <p className="text-base font-black">{category.name}</p>
                      <p className="mt-0.5 text-xs font-bold text-white/85">
                        {
                          catalog.products.filter(
                            (product) =>
                              product.categorySlug === category.slug,
                          ).length
                        }{" "}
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
            <p className="mt-8 rounded-2xl bg-white p-6 text-base text-forest-900/70">
              المنيو بيتم تجهيزه الآن. ارجع لنا بعد قليل.
            </p>
          )}
        </div>
      </section>

      <section className="overflow-hidden border-y border-forest-900/10 bg-white py-20">
        <div className="container-page grid items-center gap-12 lg:grid-cols-[0.95fr_1.05fr]">
          <div className="relative min-h-[26rem]">
            <div className="absolute inset-x-8 inset-y-0 rotate-2 rounded-[2.5rem] bg-brand-100" />
            <div className="absolute inset-y-0 end-0 w-[78%] overflow-hidden rounded-[2rem] border-4 border-white shadow-xl">
              <Image
                src={restaurantImages.interior.src}
                alt={restaurantImages.interior.alt}
                fill
                sizes="(max-width: 1024px) 80vw, 35vw"
                className="object-cover"
              />
            </div>
            <div className="absolute bottom-6 start-0 w-[52%] overflow-hidden rounded-2xl border-4 border-white shadow-xl">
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
            <p className="text-xs font-black text-brand-700">عن مسلم</p>
            <h2 className="mt-2 text-h2 font-black text-forest-950">
              منيو متنوع، وجلسة تليق باللمة.
            </h2>
            <p className="measure mt-4 text-base leading-8 text-forest-900/70">
              من سندوتش سريع على الطريق، لوجبة عائلية في الصالة أو ركن
              الأطفال — مسلم جمع لك أقسام المنيو في مكان واحد، وخلّى الطلب
              أونلاين أسهل.
            </p>

            <ul className="mt-7 divide-y divide-forest-900/10 border-y border-forest-900/10">
              {[
                {
                  icon: ChefHat,
                  title: "يتحضّر بعد الطلب",
                  text: "طلبك يبدأ تجهيزه بعد التأكيد.",
                },
                {
                  icon: Users,
                  title: "جلسات عائلية",
                  text: "صالة داخلية وركن أُعلن عنه للأطفال في فرع سيدي بشر.",
                },
                {
                  icon: ShieldCheck,
                  title: "طلب واضح",
                  text: "الأسعار والأحجام ظاهرة قبل تأكيد الطلب.",
                },
              ].map((item) => (
                <li
                  key={item.title}
                  className="flex items-start gap-3 py-4"
                >
                  <item.icon
                    className="mt-0.5 size-5 shrink-0 text-brand-700"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="text-base font-black text-forest-950">
                      {item.title}
                    </p>
                    <p className="mt-1 text-base leading-7 text-forest-900/75">
                      {item.text}
                    </p>
                  </div>
                </li>
              ))}
            </ul>

            <Link href="/about" className={`${buttonGhost} mt-6`}>
              اعرف أكثر عن المكان
              <ArrowLeft className="size-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      <section className="brand-pattern relative overflow-hidden bg-forest-950 py-20 text-white">
        <div className="absolute -start-20 top-10 size-72 rounded-full bg-brand-500/15 blur-3xl" />
        <div className="container-page relative">
          <SectionHeading
            light
            eyebrow="زي ما هو"
            title="صور المنيو الأصلي"
            description="كل صفحة من منيو مسلم المطبوع، موجودة هنا للمراجعة. اضغط على أي صفحة تشوفها بحجم أكبر."
            action={
              <Link
                href="/menu/original"
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-white/25 bg-white/10 px-5 py-3 text-sm font-extrabold text-white transition hover:bg-white/15"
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
              >
                <div className="relative aspect-[3/4]">
                  <Image
                    src={scan.src}
                    alt={scan.alt}
                    fill
                    sizes="192px"
                    className="object-cover object-top motion-safe:transition motion-safe:duration-500 motion-safe:group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-forest-950 via-transparent to-transparent opacity-80" />
                  <div className="absolute inset-x-0 bottom-0 p-3.5">
                    <p className="text-sm font-black">{menuScanTitles[index]}</p>
                    <p className="mt-0.5 text-xs font-bold text-white/80">
                      منيو مسلم
                    </p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="border-b border-forest-900/10 bg-white py-20">
        <div className="container-page">
          <SectionHeading
            eyebrow="من صفحة فيسبوك"
            title="عروض ومنشورات من الصفحة الرسمية"
            description="صور وأسعار من منشورات صفحة مسلم على فيسبوك. العروض دي منشورة على الصفحة ومش ضمن المنيو الأونلاين، فاسأل الفرع عن التوفر والسعر الحالي."
            action={
              <a
                href={facebookUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={buttonSecondary}
              >
                الصفحة على فيسبوك
                <ExternalLink className="size-4" aria-hidden="true" />
              </a>
            }
          />
          <FacebookPromos className="mt-9" />
        </div>
      </section>

      <section className="py-20">
        <div className="container-page grid items-center gap-10 lg:grid-cols-2">
          <div className="order-2 lg:order-1">
            <p className="text-xs font-black text-brand-700">
              للعيلة والصغار
            </p>
            <h2 className="mt-2 text-h2 font-black text-forest-950">
              ركن الأطفال جزء من التجربة.
            </h2>
            <p className="measure mt-4 text-base leading-8 text-forest-900/70">
              في فرع سيدي بشر Kids Area مخصصة للأطفال، زي ما أُعلن على صفحة
              مسلم على فيسبوك، عشان تستمتع بوجبتك واللمة من غير استعجال. اسأل
              عن المتاح عند الزيارة.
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

      <section className="pb-20">
        <div className="container-page">
          <div className="rounded-[2rem] border border-forest-900/10 bg-white p-6 shadow-[0_30px_80px_-55px_rgba(5,46,31,0.55)] sm:p-8">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <p className="text-xs font-black text-brand-700">
                  الفرع والتواصل
                </p>
                <h2 className="mt-2 text-h2 font-black text-forest-950">
                  زورنا أو كلمنا.
                </h2>
                <p className="measure mt-2 text-base leading-7 text-forest-900/70">
                  العنوان ورقم التواصل ومواعيد التوصيل من الصفحة الرسمية على
                  فيسبوك.
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <Link href="/about#contact" className={buttonSecondary}>
                  بيانات التواصل
                </Link>
                <Link href="/about#branches" className={buttonSecondary}>
                  أرقام الفروع
                </Link>
              </div>
            </div>

            <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-2xl bg-cream/70 p-4">
                <MapPin className="size-5 text-brand-700" aria-hidden="true" />
                <p className="mt-3 text-xs font-bold text-forest-900/70">
                  العنوان
                </p>
                <a
                  href={businessContact.mapUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1 inline-flex min-h-11 items-start gap-1.5 py-2 text-sm font-black leading-6 text-forest-950 transition hover:text-brand-700"
                >
                  {businessContact.addressShort}
                  <ExternalLink
                    className="mt-1 size-3.5 shrink-0"
                    aria-hidden="true"
                  />
                </a>
              </div>

              <div className="rounded-2xl bg-cream/70 p-4">
                <Phone className="size-5 text-brand-700" aria-hidden="true" />
                <p className="mt-3 text-xs font-bold text-forest-900/70">
                  الهاتف
                </p>
                <a
                  href={telHref(businessContact.phoneDisplay)}
                  dir="ltr"
                  className="mt-1 inline-flex min-h-11 items-center text-base font-black text-forest-950 transition hover:text-brand-700"
                >
                  {businessContact.phoneDisplay}
                </a>
                <p className="mt-1 text-xs leading-5 text-forest-900/70">
                  ونفس الرقم ضمن أرقام فرع سيدي بشر.
                </p>
              </div>

              <div className="rounded-2xl bg-cream/70 p-4">
                <Clock className="size-5 text-brand-700" aria-hidden="true" />
                <p className="mt-3 text-xs font-bold text-forest-900/70">
                  مواعيد التوصيل
                </p>
                <p className="mt-1 text-sm font-black leading-6 text-forest-950">
                  {businessContact.deliveryHours}
                </p>
                <p className="mt-1 text-xs leading-5 text-forest-900/70">
                  حسب منشورات الصفحة؛ مش مواعيد الصالة.
                </p>
              </div>

              <div className="rounded-2xl bg-cream/70 p-4">
                <Facebook
                  className="size-5 text-brand-700"
                  aria-hidden="true"
                />
                <p className="mt-3 text-xs font-bold text-forest-900/70">
                  فيسبوك
                </p>
                <a
                  href={facebookUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1 inline-flex min-h-11 items-center gap-1.5 text-sm font-black text-forest-950 transition hover:text-brand-700"
                >
                  صفحة مسلم على فيسبوك
                  <ExternalLink className="size-3.5" aria-hidden="true" />
                </a>
                <a
                  href={`mailto:${businessContact.email}`}
                  dir="ltr"
                  className="mt-1 inline-flex min-h-11 items-center break-all text-xs font-bold text-forest-900/70 transition hover:text-brand-700"
                >
                  {businessContact.email}
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="container-page pb-20">
        <div className="brand-pattern relative overflow-hidden rounded-[2.25rem] bg-gradient-to-br from-brand-600 via-brand-700 to-brand-800 px-6 py-12 text-white sm:px-12 sm:py-16">
          <div className="absolute -start-10 -top-16 size-56 rounded-full border-[28px] border-white/10" />
          <div className="relative flex flex-col items-start justify-between gap-7 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <p className="text-xs font-black text-white/80">جاهز؟</p>
              <h2 className="mt-2 text-h2 font-black">
                سيبك من الحيرة... اطلب من مسلم.
              </h2>
              <p className="measure mt-3 text-base leading-8 text-white/85">
                سجّل دخولك، راجع السلة، واختار توصيل أو استلام. الطلب يوصل
                لفريق المطعم فورًا والدفع كاش عند الاستلام أو التوصيل.
              </p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Link
                href="/menu"
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-forest-950 px-6 py-3.5 text-sm font-black text-white transition hover:bg-forest-900"
              >
                ابدأ الطلب
                <ArrowLeft className="size-4" aria-hidden="true" />
              </Link>
              <Link
                href="/login"
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-white/40 bg-white/15 px-6 py-3.5 text-sm font-black text-white transition hover:bg-white/25"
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
