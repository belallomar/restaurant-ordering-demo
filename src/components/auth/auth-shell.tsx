import Image from "next/image";
import Link from "next/link";
import { BrandLogo } from "@/components/brand-logo";
import { restaurantImages } from "@/lib/images";

type AuthShellProps = {
  title: string;
  subtitle: string;
  children: React.ReactNode;
  footer: React.ReactNode;
};

export function AuthShell({
  title,
  subtitle,
  children,
  footer,
}: AuthShellProps) {
  return (
    <div className="container-page py-10 sm:py-16">
      <div className="mx-auto grid max-w-5xl overflow-hidden rounded-[2rem] border border-forest-900/10 bg-white shadow-[0_35px_100px_-60px_rgba(11,61,40,0.65)] lg:grid-cols-[0.9fr_1.1fr]">
        <div className="relative hidden min-h-[34rem] lg:block">
          <Image
            src={restaurantImages.storefront.src}
            alt={restaurantImages.storefront.alt}
            fill
            priority
            sizes="40vw"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-forest-950 via-forest-950/40 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 p-8 text-white">
            <BrandLogo variant="light" />
            <p className="mt-5 max-w-xs text-sm leading-7 text-white/70">
              حساب واحد يخليك تطلب أسرع، تتابع طلباتك، وتشوف كل تفاصيل
              وجبتك.
            </p>
          </div>
        </div>

        <div className="p-6 sm:p-10">
          <div className="lg:hidden">
            <Link href="/" aria-label="مسلم — الرئيسية">
              <BrandLogo />
            </Link>
          </div>
          <h1 className="mt-6 text-3xl font-black leading-tight text-forest-950 lg:mt-0">
            {title}
          </h1>
          <p className="mt-2 text-sm leading-7 text-forest-900/55">
            {subtitle}
          </p>
          <div className="mt-7">{children}</div>
          <div className="mt-6 border-t border-forest-900/10 pt-5 text-sm text-forest-900/55">
            {footer}
          </div>
        </div>
      </div>
    </div>
  );
}
