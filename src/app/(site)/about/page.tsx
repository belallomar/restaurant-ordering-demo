import {
  ArrowLeft,
  ChefHat,
  Flame,
  ShieldCheck,
  Users,
} from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { SectionHeading } from "@/components/ui/section-heading";
import { buttonPrimary, buttonSecondary } from "@/components/ui/styles";
import { menuScans, restaurantImages } from "@/lib/images";

export const metadata: Metadata = {
  title: "عن مسلم",
  description:
    "تعرّف على مطعم مسلم: الصالة، ركن الأطفال، منيو البرجر والدجاج والسي فود، وتجربة الطلب أونلاين.",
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
    text: "صالة للجلوس وركن ألعاب للأطفال، زي ما هو واضح في صور المكان.",
  },
  {
    icon: ShieldCheck,
    title: "طلب واضح",
    text: "سعر كل حجم ظاهر، والدفع عبر تحويل InstaPay يدوي بتأكيد من فريق المطعم بعد المراجعة.",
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
          <p className="text-xs font-black tracking-[0.25em] text-brand-300">
            عن مسلم
          </p>
          <h1 className="mt-3 max-w-3xl text-4xl font-black leading-tight sm:text-5xl lg:text-6xl">
            المنيو كبير... والمكان معمول لللمة.
          </h1>
          <p className="mt-5 max-w-2xl text-sm leading-8 text-white/70 sm:text-base">
            مسلم جمع لك أقسام المنيو اللي بتحبها في مكان واحد: برجر، دجاج،
            لحوم، كبدة، أسماك، وجبات أطفال وحلويات. والموقع نفسه فيه صالة
            وركن أطفال، عشان الزيارة تبقى تجربة كاملة مش مجرد وجبة.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link href="/menu" className={buttonPrimary}>
              اطلب من المنيو
              <ArrowLeft className="size-4" aria-hidden="true" />
            </Link>
            <Link href="/menu/original" className={buttonSecondary}>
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
            <div className="absolute -bottom-6 left-4 hidden w-48 overflow-hidden rounded-2xl border-4 border-white shadow-xl sm:block">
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
            <div className="mt-6 space-y-4 text-sm leading-8 text-forest-900/65 sm:text-base">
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
            align="center"
          />
          <div className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {values.map((value) => (
              <div
                key={value.title}
                className="rounded-[1.5rem] border border-forest-900/10 bg-cream/60 p-5"
              >
                <span className="grid size-11 place-items-center rounded-2xl bg-brand-500 text-white">
                  <value.icon className="size-5" aria-hidden="true" />
                </span>
                <h3 className="mt-4 text-base font-black text-forest-950">
                  {value.title}
                </h3>
                <p className="mt-2 text-xs leading-6 text-forest-900/55">
                  {value.text}
                </p>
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
                <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-forest-950/85 to-transparent px-4 pb-3 pt-10 text-sm font-bold text-white">
                  {image.alt}
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      <section className="brand-pattern relative overflow-hidden bg-forest-950 py-16 text-white sm:py-20">
        <div className="container-page grid items-center gap-10 lg:grid-cols-2">
          <div>
            <p className="text-xs font-black tracking-[0.25em] text-brand-300">
              المنيو الأصلي
            </p>
            <h2 className="mt-2 text-3xl font-black leading-tight sm:text-4xl">
              الأكل اللي شوفته في الصور... موجود في المنيو.
            </h2>
            <p className="mt-4 text-sm leading-8 text-white/65">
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
          <Flame className="size-9 text-brand-600" aria-hidden="true" />
          <h2 className="text-2xl font-black text-forest-950 sm:text-3xl">
            جاهز تجرب؟
          </h2>
          <p className="max-w-xl text-sm leading-7 text-forest-900/55">
            اختار من المنيو، أكّد طلبك، وتابعه من حسابك. الدفع عبر تحويل
            InstaPay يدوي وبيتأكد بعد مراجعة المطعم.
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
