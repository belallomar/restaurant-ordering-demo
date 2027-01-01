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
import { useEffect, useRef, useState } from "react";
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
  const [openPath, setOpenPath] = useState<string | null>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  // Derive open state from the current pathname so any navigation
  // (including browser back/forward) closes the drawer automatically.
  const open = openPath === pathname;

  const close = () => setOpenPath(null);
  const closeAndRestoreFocus = () => {
    setOpenPath(null);
    triggerRef.current?.focus();
  };

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  useEffect(() => {
    if (!open) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpenPath(null);
        triggerRef.current?.focus();
        return;
      }
      if (event.key !== "Tab") return;

      const dialog = dialogRef.current;
      if (!dialog) return;
      const focusables = Array.from(
        dialog.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ),
      ).filter((element) => element.offsetParent !== null);
      if (focusables.length === 0) return;

      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      const active = document.activeElement as HTMLElement | null;
      const inside = active ? dialog.contains(active) : false;

      if (event.shiftKey) {
        if (!inside || active === first) {
          event.preventDefault();
          last.focus();
        }
      } else if (!inside || active === last) {
        event.preventDefault();
        first.focus();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKeyDown);
    closeButtonRef.current?.focus();

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-forest-900/10 bg-cream/95 backdrop-blur-xl">
        <div className="container-page flex h-[var(--header-height)] items-center justify-between gap-4">
          <Link
            href="/"
            className="inline-flex min-h-11 items-center rounded-xl"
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
                aria-current={isActive(link.href) ? "page" : undefined}
                className={cn(
                  "inline-flex min-h-11 items-center rounded-full px-4 py-2 text-sm font-bold transition",
                  isActive(link.href)
                    ? "bg-forest-900 text-white"
                    : "text-forest-900/80 hover:bg-forest-900/5 hover:text-forest-950",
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
                className="hidden min-h-11 items-center gap-2 rounded-full border border-forest-900/10 bg-white px-3.5 py-2.5 text-sm font-bold text-forest-950 transition hover:bg-cream sm:inline-flex"
              >
                <UserRound className="size-4" aria-hidden="true" />
                <span className="max-w-28 truncate">
                  {displayName ?? "حسابي"}
                </span>
              </Link>
            ) : (
              <Link
                href="/login"
                className="hidden min-h-11 items-center gap-2 rounded-full px-3 py-2 text-sm font-bold text-forest-900/80 transition hover:text-forest-950 sm:inline-flex"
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
              className={cn(
                buttonPrimary,
                "hidden min-h-11 px-5 py-0 md:inline-flex",
              )}
            >
              اطلب الآن
            </Link>

            <button
              ref={triggerRef}
              type="button"
              onClick={() => setOpenPath(pathname)}
              className="inline-flex size-11 items-center justify-center rounded-full border border-forest-900/10 bg-white text-forest-950 lg:hidden"
              aria-label="فتح القائمة"
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-haspopup="dialog"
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
            tabIndex={-1}
            className="absolute inset-0 bg-forest-950/60 backdrop-blur-sm"
            onClick={closeAndRestoreFocus}
            aria-label="إغلاق القائمة"
          />
          <div
            ref={dialogRef}
            id="mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label="قائمة التنقل"
            className="absolute inset-y-0 start-0 flex w-[min(23rem,90vw)] flex-col overflow-y-auto bg-cream p-5 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <BrandLogo />
              <button
                ref={closeButtonRef}
                type="button"
                onClick={closeAndRestoreFocus}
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
                  aria-current={isActive(link.href) ? "page" : undefined}
                  className={cn(
                    "inline-flex min-h-12 items-center rounded-2xl px-4 py-3 text-base font-bold",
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
                    <button type="submit" className={cn(buttonSecondary, "w-full")}>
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
              <Link
                href="/menu"
                onClick={close}
                className={cn(buttonPrimary, "w-full")}
              >
                اطلب الآن
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
