import {
  ArrowLeft,
  ChefHat,
  Clock,
  ExternalLink,
  Facebook,
  Flame,
  Mail,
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
import { SectionHeading } from "@/components/ui/section-heading";
import { buttonPrimary, buttonSecondary } from "@/components/ui/styles";
import {
  branches,
  businessContact,
  businessSourceNote,
  facebookPageName,
  facebookUrl,
  telHref,
} from "@/lib/business";
import { menuScans, restaurantImages } from "@/lib/images";

export const metadata: Metadata = {
  title: "عن مسلم",
  description:
    "تعرّف على مطعم مسلم: المكان، الصالة وركن الأطفال، بيانات التواصل والفروع، عروض صفحة فيسبوك، ومنيو البرجر والدجاج والسي فود.",
  alternates: {
    canonical: "/about",
  },
};

const values = [
  {
    icon: Flame,
    title: "منيو متنوع",
    text: "برجر، دجاج، لحوم، كبدة، أسماك، وجبات وحلويات — أقسام مختلفة في منيو واحد.",
  },
  {
    icon: ChefHat,
    title: "تحضير بعد الطلب",
    text: "الطلب بيدخل المطبخ بعد التأكيد، وبيتحدث بحالته أول بأول.",
  },
  {
    icon: Users,
    title: "مناسب للعيلة",
    text: "صالة للجلوس، وركن ألعاب أطفال أُعلن عنه على صفحة فيسبوك لفرع سيدي بشر.",
  },
  {
    icon: ShieldCheck,
    title: "طلب واضح",
    text: "سعر كل حجم ظاهر، والدفع كاش عند الاستلام أو التوصيل.",
  },
];

const gallery = [
  restaurantImages.storefront,
  restaurantImages.interior,
  restaurantImages.tray,
  restaurantImages.kidsArea,
  restaurantImages.brickDining,
];

export default function AboutPage() {
  return (
    <>
      <section className="relative overflow-hidden bg-forest-950 text-white">
        <div className="absolute inset-0">
          <Image
            src={restaurantImages.interior.src}
            alt={restaurantImages.interior.alt}
            fill
            priority
            sizes="100vw"
            className="object-cover opacity-35"
          />
          <div className="absolute inset-0 bg-gradient-to-l from-forest-950 via-forest-950/75 to-forest-950/35" />
        </div>
        <div className="container-page relative py-20 sm:py-28">
          <p className="text-xs font-black text-brand-200">عن مسلم</p>
          <h1 className="mt-3 max-w-3xl text-h1 font-black">
            المنيو كبير... والمكان معمول لللمة.
          </h1>
          <p className="measure mt-5 text-lead text-white/80">
            مسلم جمع لك أقسام المنيو اللي بتحبها في مكان واحد: برجر، دجاج،
            لحوم، كبدة، أسماك، وجبات أطفال وحلويات. والموقع نفسه فيه صالة،
            وكمان ركن أطفال أُعلن عنه لفرع سيدي بشر على صفحة فيسبوك، عشان
            الزيارة تبقى تجربة كاملة مش مجرد وجبة.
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
              شوف المنيو الأصلي
            </Link>
          </div>
        </div>
      </section>

      <section className="py-16 sm:py-20">
        <div className="container-page grid items-center gap-10 lg:grid-cols-2">
          <div className="relative">
            <div className="relative aspect-[5/4] overflow-hidden rounded-[2rem] border-4 border-white shadow-xl">
              <Image
                src={restaurantImages.storefront.src}
                alt={restaurantImages.storefront.alt}
                fill
                sizes="(max-width: 1024px) 92vw, 44vw"
                className="object-cover"
              />
            </div>
            <div className="absolute -bottom-6 start-4 hidden w-48 overflow-hidden rounded-2xl border-4 border-white shadow-xl sm:block">
              <Image
                src={restaurantImages.tray.src}
                alt={restaurantImages.tray.alt}
                width={restaurantImages.tray.width}
                height={restaurantImages.tray.height}
                sizes="192px"
                className="h-36 w-full object-cover"
              />
            </div>
          </div>

          <div>
            <SectionHeading
              eyebrow="المكان"
              title="واجهة بتعرفها من بعيد."
              description="الشعار البرتقالي والأخضر، الصالة اللي فيها جلسات خشب وطوب، وركن الأطفال — كل ده جزء من هوية مسلم."
            />
            <div className="measure mt-6 space-y-4 text-base leading-8 text-forest-900/70">
              <p>
                الصور هنا من الفرع نفسه: الواجهة، الصالة الداخلية، جلسات
                الطوب، صينية الطلبات، وركن الألعاب. مفيش صور بديلة أو
                تجريبية.
              </p>
              <p>
                تحب تشوف المنيو قبل ما تجي؟ كل صفحات المنيو الأصلي متاحة
                أونلاين، وتقدر تطلب مباشرة من نفس الموقع.
              </p>
            </div>
            <Link href="/menu/original" className={`${buttonSecondary} mt-6`}>
              كل صفحات المنيو
              <ArrowLeft className="size-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      <section className="border-y border-forest-900/10 bg-white py-16 sm:py-20">
        <div className="container-page">
          <SectionHeading
            eyebrow="تجربة مسلم"
            title="أربع حاجات بنركز عليها."
          />
          <div className="mt-9 grid gap-x-10 gap-y-7 sm:grid-cols-2">
            {values.map((value) => (
              <div
                key={value.title}
                className="flex items-start gap-4 border-t border-forest-900/10 pt-5"
              >
                <value.icon
                  className="mt-0.5 size-5 shrink-0 text-brand-700"
                  aria-hidden="true"
                />
                <div>
                  <h3 className="text-lg font-black text-forest-950">
                    {value.title}
                  </h3>
                  <p className="measure mt-1.5 text-base leading-8 text-forest-900/75">
                    {value.text}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 sm:py-20">
        <div className="container-page">
          <SectionHeading
            eyebrow="صور المكان"
            title="من جوّا مسلم"
            description="خمس صور أصلية من الفرع، بنستخدمها في الموقع زي ما هي."
          />
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {gallery.map((image, index) => (
              <figure
                key={image.src}
                className={
                  index === 0
                    ? "relative overflow-hidden rounded-[1.75rem] border-4 border-white shadow-lg sm:col-span-2 sm:row-span-2"
                    : "relative overflow-hidden rounded-[1.75rem] border-4 border-white shadow-lg"
                }
              >
                <Image
                  src={image.src}
                  alt={image.alt}
                  width={image.width}
                  height={image.height}
                  sizes={
                    index === 0
                      ? "(max-width: 1024px) 92vw, 60vw"
                      : "(max-width: 1024px) 92vw, 30vw"
                  }
                  className={
                    index === 0
                      ? "h-72 w-full object-cover sm:h-[34rem]"
                      : "h-56 w-full object-cover sm:h-64"
                  }
                />
                <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-forest-950/90 to-transparent px-4 pb-3 pt-10 text-sm font-bold text-white">
                  {image.alt}
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      <section
        id="contact"
        className="scroll-mt-28 border-y border-forest-900/10 bg-white py-16 sm:py-20"
      >
        <div className="container-page">
          <SectionHeading
            eyebrow="الفرع والتواصل"
            title="بيانات من الصفحة الرسمية."
            description="العنوان ورقم التواصل والبريد ومواعيد التوصيل المعلنة على صفحة مسلم الرسمية على فيسبوك."
          />
          <div className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <article className="flex flex-col rounded-[1.5rem] border border-forest-900/10 bg-cream/60 p-5">
              <span className="grid size-11 place-items-center rounded-2xl bg-brand-700 text-white">
                <MapPin className="size-5" aria-hidden="true" />
              </span>
              <h3 className="mt-4 text-base font-black text-forest-950">
                العنوان
              </h3>
              <p className="mt-2 text-base leading-8 text-forest-900/75">
                {businessContact.address}
              </p>
              <a
                href={businessContact.mapUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 inline-flex min-h-11 w-fit items-center gap-1.5 text-sm font-black text-brand-700 transition hover:text-brand-800"
              >
                افتح الموقع على الخريطة
                <ExternalLink className="size-4" aria-hidden="true" />
              </a>
            </article>

            <article className="flex flex-col rounded-[1.5rem] border border-forest-900/10 bg-cream/60 p-5">
              <span className="grid size-11 place-items-center rounded-2xl bg-brand-700 text-white">
                <Phone className="size-5" aria-hidden="true" />
              </span>
              <h3 className="mt-4 text-base font-black text-forest-950">
                الهاتف
              </h3>
              <a
                href={telHref(businessContact.phoneDisplay)}
                dir="ltr"
                className="mt-1 inline-flex min-h-11 w-fit items-center text-xl font-black text-forest-950 transition hover:text-brand-700"
              >
                {businessContact.phoneDisplay}
              </a>
              <p className="mt-1 text-sm leading-7 text-forest-900/75">
                {businessContact.phoneNote}
              </p>
            </article>

            <article className="flex flex-col rounded-[1.5rem] border border-forest-900/10 bg-cream/60 p-5">
              <span className="grid size-11 place-items-center rounded-2xl bg-brand-700 text-white">
                <Mail className="size-5" aria-hidden="true" />
              </span>
              <h3 className="mt-4 text-base font-black text-forest-950">
                البريد الإلكتروني
              </h3>
              <a
                href={`mailto:${businessContact.email}`}
                dir="ltr"
                className="mt-1 inline-flex min-h-11 w-fit items-center break-all text-base font-black text-forest-950 transition hover:text-brand-700"
              >
                {businessContact.email}
              </a>
            </article>

            <article className="flex flex-col rounded-[1.5rem] border border-forest-900/10 bg-cream/60 p-5">
              <span className="grid size-11 place-items-center rounded-2xl bg-brand-700 text-white">
                <Clock className="size-5" aria-hidden="true" />
              </span>
              <h3 className="mt-4 text-base font-black text-forest-950">
                مواعيد التوصيل
              </h3>
              <p className="mt-2 text-base font-black leading-7 text-forest-950">
                {businessContact.deliveryHours}
              </p>
              <p className="mt-2 text-sm leading-7 text-forest-900/75">
                {businessContact.deliveryHoursNote}
              </p>
            </article>

            <article className="flex flex-col rounded-[1.5rem] border border-forest-900/10 bg-cream/60 p-5">
              <span className="grid size-11 place-items-center rounded-2xl bg-brand-700 text-white">
                <Facebook className="size-5" aria-hidden="true" />
              </span>
              <h3 className="mt-4 text-base font-black text-forest-950">
                فيسبوك
              </h3>
              <p className="mt-2 text-base font-black leading-7 text-forest-950">
                {facebookPageName}
              </p>
              <a
                href={facebookUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-1 inline-flex min-h-11 w-fit items-center gap-1.5 text-sm font-black text-brand-700 transition hover:text-brand-800"
              >
                زيارة الصفحة الرسمية
                <ExternalLink className="size-4" aria-hidden="true" />
              </a>
            </article>

            <article className="flex flex-col rounded-[1.5rem] border border-forest-900/10 bg-cream/60 p-5">
              <span className="grid size-11 place-items-center rounded-2xl bg-brand-700 text-white">
                <Store className="size-5" aria-hidden="true" />
              </span>
              <h3 className="mt-4 text-base font-black text-forest-950">
                معلومات الصفحة
              </h3>
              <ul className="mt-2 space-y-1.5 text-base leading-8 text-forest-900/75">
                <li>التصنيف: {businessContact.category}</li>
                <li>نطاق الخدمة: {businessContact.serviceArea}</li>
                <li>الخدمات المعلنة: {businessContact.services}</li>
              </ul>
            </article>
          </div>
          <p className="measure mt-5 text-base leading-8 text-forest-900/75">
            {businessSourceNote}
          </p>
        </div>
      </section>

      <section id="branches" className="scroll-mt-28 py-16 sm:py-20">
        <div className="container-page">
          <SectionHeading
            eyebrow="الفروع"
            title="أرقام فروع مسلم."
            description="أرقام الفروع زي ما هي مكتوبة في منشورات الصفحة الرسمية على فيسبوك. اتصل بالفرع مباشرة للاستفسار عن الطلب."
          />
          <div className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {branches.map((branch) => (
              <article
                key={branch.name}
                className="flex flex-col rounded-[1.5rem] border border-forest-900/10 bg-white p-5 shadow-[0_18px_45px_-35px_rgba(11,61,40,0.5)]"
              >
                <h3 className="flex items-center gap-2.5 text-lg font-black text-forest-950">
                  <span className="grid size-9 place-items-center rounded-xl bg-brand-700 text-white">
                    <Store className="size-5" aria-hidden="true" />
                  </span>
                  {branch.name}
                </h3>
                <ul className="mt-4 space-y-2">
                  {branch.phones.map((phone) => (
                    <li key={phone}>
                      <a
                        href={telHref(phone)}
                        dir="ltr"
                        className="inline-flex min-h-11 items-center gap-2 rounded-full bg-cream px-4 py-2 text-sm font-bold text-forest-900 transition hover:bg-accent hover:text-on-accent"
                      >
                        <Phone className="size-3.5" aria-hidden="true" />
                        {phone}
                      </a>
                    </li>
                  ))}
                </ul>
                {branch.note && (
                  <p className="mt-4 rounded-xl bg-cream px-3.5 py-3 text-base leading-7 text-forest-900/75">
                    {branch.note}
                  </p>
                )}
              </article>
            ))}
          </div>
        </div>
      </section>

      <section
        id="facebook"
        className="scroll-mt-28 border-y border-forest-900/10 bg-white py-16 sm:py-20"
      >
        <div className="container-page">
          <SectionHeading
            eyebrow="من الصفحة الرسمية"
            title="عروض ومنشورات من فيسبوك."
            description="صور حقيقية من منشورات صفحة مسلم على فيسبوك. الأسعار المكتوبة هنا من المنشورات نفسها ومش جزء من المنيو الأونلاين."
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

      <section className="brand-pattern relative overflow-hidden bg-forest-950 py-16 text-white sm:py-20">
        <div className="container-page grid items-center gap-10 lg:grid-cols-2">
          <div>
            <p className="text-xs font-black text-brand-200">المنيو الأصلي</p>
            <h2 className="mt-2 text-h2 font-black">
              الأكل اللي شوفته في الصور... موجود في المنيو.
            </h2>
            <p className="measure mt-4 text-base leading-8 text-white/80">
              من البرجر والدجاج لحد الأسماك والوجبات والحلويات، كل قسم له
              صفحة أصلية تقدر تراجعها. الأسعار والأحجام المنشورة في الموقع
              مأخوذة من نفس الصفحات، والصفحات اللي فيها أسعار غير واضحة
              اتخطّت بدون تخمين.
            </p>
            <Link href="/menu" className={`${buttonPrimary} mt-6`}>
              تصفح المنيو والطلب
              <ArrowLeft className="size-4" aria-hidden="true" />
            </Link>
          </div>
          <div className="grid grid-cols-3 gap-3">
            {menuScans.slice(0, 6).map((scan) => (
              <div
                key={scan.src}
                className="relative aspect-[3/4] overflow-hidden rounded-xl border border-white/10"
              >
                <Image
                  src={scan.src}
                  alt={scan.alt}
                  fill
                  sizes="(max-width: 1024px) 30vw, 15vw"
                  className="object-cover object-top"
                />
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="container-page py-16">
        <div className="flex flex-col items-center gap-4 rounded-[2rem] border border-forest-900/10 bg-white p-8 text-center sm:p-12">
          <Flame className="size-9 text-brand-700" aria-hidden="true" />
          <h2 className="text-h2 font-black text-forest-950">جاهز تجرب؟</h2>
          <p className="measure text-base leading-7 text-forest-900/70">
            اختار من المنيو، أكّد طلبك، وتابعه من حسابك. الدفع كاش عند
            الاستلام أو التوصيل.
          </p>
          <Link href="/menu" className={buttonPrimary}>
            اطلب دلوقتي
            <ArrowLeft className="size-4" aria-hidden="true" />
          </Link>
        </div>
      </section>
    </>
  );
}
