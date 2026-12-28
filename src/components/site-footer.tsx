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

export function SiteFooter() {
  return (
    <footer className="brand-pattern bg-forest-950 text-white">
      <div className="container-page py-14">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-[1.25fr_0.7fr_1.05fr_0.95fr]">
          <div>
            <BrandLogo variant="light" />
            <p className="mt-5 max-w-sm text-sm leading-7 text-white/65">
              منيو مسلم كامل أونلاين: برجر، دجاج، لحوم، سي فود، وجبات أطفال
              وحلويات. اطلب واستلم من الفرع أو خليها توصلك.
            </p>
            <p className="mt-5 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-bold text-white/70">
              <ShieldCheck className="size-4 text-flame" aria-hidden="true" />
              الدفع كاش عند الاستلام أو التوصيل
            </p>
          </div>

          <div>
            <h2 className="text-sm font-black text-white">روابط سريعة</h2>
            <ul className="mt-4 space-y-3 text-sm text-white/65">
              <li>
                <Link href="/menu" className="transition hover:text-white">
                  المنيو
                </Link>
              </li>
              <li>
                <Link
                  href="/menu/original"
                  className="transition hover:text-white"
                >
                  صور المنيو الأصلي
                </Link>
              </li>
              <li>
                <Link href="/about" className="transition hover:text-white">
                  عن مسلم
                </Link>
              </li>
              <li>
                <Link href="/cart" className="transition hover:text-white">
                  السلة
                </Link>
              </li>
              <li>
                <Link
                  href="/account/orders"
                  className="transition hover:text-white"
                >
                  متابعة الطلبات
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="text-sm font-black text-white">الفرع والتواصل</h2>
            <ul className="mt-4 space-y-3.5 text-sm text-white/65">
              <li className="flex items-start gap-2.5">
                <MapPin
                  className="mt-0.5 size-4 shrink-0 text-flame"
                  aria-hidden="true"
                />
                <a
                  href={businessContact.mapUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="leading-6 transition hover:text-white"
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
                  className="inline-block font-bold text-white transition hover:text-brand-300"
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
                  className="inline-block break-all transition hover:text-white"
                >
                  {businessContact.email}
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <Clock
                  className="mt-0.5 size-4 shrink-0 text-flame"
                  aria-hidden="true"
                />
                <span className="leading-6">
                  التوصيل {businessContact.deliveryHours}
                  <span className="mt-0.5 block text-[0.7rem] leading-5 text-white/40">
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
                  className="transition hover:text-white"
                >
                  صفحة مسلم على فيسبوك
                </a>
              </li>
            </ul>
            <Link
              href="/about#branches"
              className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-brand-300 transition hover:text-white"
            >
              أرقام الفروع
            </Link>
          </div>

          <div>
            <h2 className="text-sm font-black text-white">معلومات الطلب</h2>
            <ul className="mt-4 space-y-4 text-sm text-white/65">
              <li className="flex items-start gap-2">
                <MapPin
                  className="mt-0.5 size-4 shrink-0 text-flame"
                  aria-hidden="true"
                />
                <span>
                  التوصيل متاح داخل نطاق الفرع. تكلفة التوصيل ١٥ ج.م، ومجانية
                  للطلبات من ٢٥٠ ج.م.
                </span>
              </li>
              <li>الأسعار بالجنيه المصري.</li>
              <li>
                طلبك يبدأ التحضير بعد تسجيل الدخول وتأكيد الطلب.
              </li>
              <li>
                <Link
                  href="/about#contact"
                  className="transition hover:text-white"
                >
                  بيانات الفرع والفروع
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-white/10 pt-6 text-xs text-white/45 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} مطعم مسلم. جميع الحقوق محفوظة.</p>
          <p>الدفع كاش عند الاستلام من الفرع أو عند التوصيل.</p>
        </div>
      </div>
    </footer>
  );
}
