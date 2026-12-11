"use client";

import {
  LayoutDashboard,
  LogIn,
  Menu,
  UserRound,
  X,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { BrandLogo } from "@/components/brand-logo";
import { CartButton } from "@/components/cart/cart-button";
import { buttonPrimary, buttonSecondary } from "@/components/ui/styles";
import { cn } from "@/lib/cn";

const navLinks = [
  { href: "/", label: "الرئيسية" },
  { href: "/menu", label: "المنيو" },
  { href: "/menu/original", label: "المنيو الأصلي" },
  { href: "/about", label: "عن مسلم" },
];

type SiteHeaderClientProps = {
  displayName: string | null;
  signedIn: boolean;
  isAdmin: boolean;
};

export function SiteHeaderClient({
  displayName,
  signedIn,
  isAdmin,
}: SiteHeaderClientProps) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  const close = () => setOpen(false);

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-forest-900/10 bg-cream/90 backdrop-blur-xl">
        <div className="container-page flex h-[4.75rem] items-center justify-between gap-4">
          <Link
            href="/"
            className="rounded-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-600"
            aria-label="مسلم — الرئيسية"
          >
            <BrandLogo />
          </Link>

          <nav
            className="hidden items-center gap-1 lg:flex"
            aria-label="التنقل الرئيسي"
          >
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "rounded-full px-4 py-2 text-sm font-bold transition",
                  isActive(link.href)
                    ? "bg-forest-900 text-white"
                    : "text-forest-900/70 hover:bg-forest-900/5 hover:text-forest-950",
                )}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <CartButton />

            {signedIn ? (
              <Link
                href="/account"
                className="hidden items-center gap-2 rounded-full border border-forest-900/10 bg-white px-3.5 py-2.5 text-sm font-bold text-forest-950 transition hover:bg-cream sm:inline-flex"
              >
                <UserRound className="size-4" aria-hidden="true" />
                <span className="max-w-28 truncate">
                  {displayName ?? "حسابي"}
                </span>
              </Link>
            ) : (
              <Link
                href="/login"
                className="hidden items-center gap-2 rounded-full px-3 py-2 text-sm font-bold text-forest-900/75 transition hover:text-forest-950 sm:inline-flex"
              >
                <LogIn className="size-4" aria-hidden="true" />
                دخول
              </Link>
            )}

            {isAdmin && (
              <Link
                href="/admin"
                className="hidden size-11 items-center justify-center rounded-full border border-forest-900/10 bg-white text-forest-900 transition hover:bg-cream sm:inline-flex"
                aria-label="لوحة التحكم"
              >
                <LayoutDashboard className="size-5" aria-hidden="true" />
              </Link>
            )}

            <Link
              href="/menu"
              className={cn(buttonPrimary, "hidden h-11 px-5 py-0 md:inline-flex")}
            >
              اطلب الآن
            </Link>

            <button
              type="button"
              onClick={() => setOpen(true)}
              className="inline-flex size-11 items-center justify-center rounded-full border border-forest-900/10 bg-white text-forest-950 lg:hidden"
              aria-label="فتح القائمة"
              aria-expanded={open}
            >
              <Menu className="size-5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            className="absolute inset-0 bg-forest-950/50 backdrop-blur-sm"
            onClick={close}
            aria-label="إغلاق القائمة"
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-label="قائمة التنقل"
            className="absolute inset-y-0 right-0 flex w-[min(23rem,90vw)] flex-col bg-cream p-5 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <BrandLogo />
              <button
                type="button"
                onClick={close}
                className="grid size-11 place-items-center rounded-full border border-forest-900/10 bg-white"
                aria-label="إغلاق القائمة"
              >
                <X className="size-5" aria-hidden="true" />
              </button>
            </div>

            <nav className="mt-8 flex flex-col gap-2" aria-label="التنقل">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={close}
                  className={cn(
                    "rounded-2xl px-4 py-3 text-base font-bold",
                    isActive(link.href)
                      ? "bg-forest-900 text-white"
                      : "bg-white text-forest-900",
                  )}
                >
                  {link.label}
                </Link>
              ))}
            </nav>

            <div className="mt-6 grid gap-2 border-t border-forest-900/10 pt-6">
              {signedIn ? (
                <>
                  <Link
                    href="/account"
                    onClick={close}
                    className={buttonSecondary}
                  >
                    <UserRound className="size-4" aria-hidden="true" />
                    {displayName ?? "حسابي"}
                  </Link>
                  <Link
                    href="/account/orders"
                    onClick={close}
                    className={buttonSecondary}
                  >
                    طلباتي
                  </Link>
                  {isAdmin && (
                    <Link
                      href="/admin"
                      onClick={close}
                      className={buttonSecondary}
                    >
                      <LayoutDashboard className="size-4" aria-hidden="true" />
                      لوحة التحكم
                    </Link>
                  )}
                  <form action="/auth/signout" method="post">
                    <button type="submit" className={buttonSecondary}>
                      تسجيل الخروج
                    </button>
                  </form>
                </>
              ) : (
                <>
                  <Link href="/login" onClick={close} className={buttonSecondary}>
                    تسجيل الدخول
                  </Link>
                  <Link
                    href="/register"
                    onClick={close}
                    className={buttonSecondary}
                  >
                    إنشاء حساب
                  </Link>
                </>
              )}
              <Link href="/menu" onClick={close} className={buttonPrimary}>
                اطلب الآن
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
