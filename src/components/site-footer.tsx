import {
  Clock,
  Facebook,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
} from "lucide-react";
import Link from "next/link";
import { BrandLogo } from "@/components/brand-logo";
import { businessContact, facebookUrl, telHref } from "@/lib/business";

const footerLink =
  "inline-flex min-h-11 min-w-11 items-center rounded-md transition hover:text-white";

export function SiteFooter() {
  return (
    <footer className="brand-pattern bg-forest-950 text-white">
      <div className="container-page py-14">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-[1.25fr_0.7fr_1.05fr_0.95fr]">
          <div>
            <BrandLogo variant="light" />
            <p className="measure mt-5 text-base leading-7 text-white/75">
              منيو مسلم كامل أونلاين: برجر، دجاج، لحوم، سي فود، وجبات أطفال
              وحلويات. اطلب واستلم من الفرع أو خليها توصلك.
            </p>
            <p className="mt-5 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-bold text-white/85">
              <ShieldCheck className="size-4 text-flame" aria-hidden="true" />
              الدفع كاش عند الاستلام أو التوصيل
            </p>
          </div>

          <nav aria-label="روابط سريعة">
            <h2 className="text-sm font-black text-white">روابط سريعة</h2>
            <ul className="mt-3 space-y-1 text-base text-white/80">
              <li>
                <Link href="/menu" className={footerLink}>
                  المنيو
                </Link>
              </li>
              <li>
                <Link href="/menu/original" className={footerLink}>
                  صور المنيو الأصلي
                </Link>
              </li>
              <li>
                <Link href="/about" className={footerLink}>
                  عن مسلم
                </Link>
              </li>
              <li>
                <Link href="/cart" className={footerLink}>
                  السلة
                </Link>
              </li>
              <li>
                <Link href="/account/orders" className={footerLink}>
                  متابعة الطلبات
                </Link>
              </li>
            </ul>
          </nav>

          <div>
            <h2 className="text-sm font-black text-white">الفرع والتواصل</h2>
            <ul className="mt-3 space-y-2 text-base text-white/80">
              <li className="flex items-start gap-2.5">
                <MapPin
                  className="mt-3 size-4 shrink-0 text-flame"
                  aria-hidden="true"
                />
                <a
                  href={businessContact.mapUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center leading-6 transition hover:text-white"
                >
                  {businessContact.address}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone
                  className="size-4 shrink-0 text-flame"
                  aria-hidden="true"
                />
                <a
                  href={telHref(businessContact.phoneDisplay)}
                  dir="ltr"
                  className="inline-flex min-h-11 items-center font-bold text-white transition hover:text-brand-200"
                >
                  {businessContact.phoneDisplay}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail
                  className="size-4 shrink-0 text-flame"
                  aria-hidden="true"
                />
                <a
                  href={`mailto:${businessContact.email}`}
                  dir="ltr"
                  className="inline-flex min-h-11 items-center break-all transition hover:text-white"
                >
                  {businessContact.email}
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <Clock
                  className="mt-3 size-4 shrink-0 text-flame"
                  aria-hidden="true"
                />
                <span className="py-2 leading-6">
                  التوصيل {businessContact.deliveryHours}
                  <span className="mt-0.5 block text-xs leading-5 text-white/65">
                    حسب منشورات صفحة فيسبوك
                  </span>
                </span>
              </li>
              <li className="flex items-center gap-2.5">
                <Facebook
                  className="size-4 shrink-0 text-flame"
                  aria-hidden="true"
                />
                <a
                  href={facebookUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center transition hover:text-white"
                >
                  صفحة مسلم على فيسبوك
                </a>
              </li>
            </ul>
            <Link
              href="/about#branches"
              className="mt-2 inline-flex min-h-11 min-w-11 items-center gap-1.5 text-sm font-bold text-brand-200 transition hover:text-white"
            >
              أرقام الفروع
            </Link>
          </div>

          <div>
            <h2 className="text-sm font-black text-white">معلومات الطلب</h2>
            <ul className="mt-4 space-y-3 text-base leading-7 text-white/80">
              <li className="flex items-start gap-2">
                <MapPin
                  className="mt-1 size-4 shrink-0 text-flame"
                  aria-hidden="true"
                />
                <span>
                  التوصيل متاح داخل نطاق الفرع. تكلفة التوصيل ١٥ ج.م، ومجانية
                  للطلبات من ٢٥٠ ج.م.
                </span>
              </li>
              <li>الأسعار بالجنيه المصري.</li>
              <li>طلبك يبدأ التحضير بعد تسجيل الدخول وتأكيد الطلب.</li>
              <li>
                <Link
                  href="/about#contact"
                  className="inline-flex min-h-11 items-center transition hover:text-white"
                >
                  بيانات الفرع والفروع
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-white/10 pt-6 text-sm text-white/75 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} مطعم مسلم. جميع الحقوق محفوظة.</p>
          <p>الدفع كاش عند الاستلام من الفرع أو عند التوصيل.</p>
        </div>
      </div>
    </footer>
  );
}
