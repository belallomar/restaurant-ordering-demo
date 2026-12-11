"use client";

import {
  ClipboardList,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  ShoppingBag,
  Store,
  Tags,
  UserRound,
  X,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";
import { BrandLogo } from "@/components/brand-logo";
import { cn } from "@/lib/cn";

const links = [
  { href: "/admin", label: "نظرة عامة", icon: LayoutDashboard, exact: true },
  { href: "/admin/orders", label: "الطلبات", icon: ClipboardList },
  { href: "/admin/products", label: "المنتجات", icon: Package },
  { href: "/admin/categories", label: "الأقسام", icon: Tags },
];

export function AdminShell({
  children,
  name,
  email,
}: {
  children: ReactNode;
  name: string;
  email: string;
}) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isActive = (href: string, exact?: boolean) =>
    exact ? pathname === href : pathname.startsWith(href);

  const nav = (
    <>
      <div className="flex items-center justify-between px-2">
        <Link href="/admin" aria-label="لوحة تحكم مسلم">
          <BrandLogo />
        </Link>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="grid size-10 place-items-center rounded-full border border-forest-900/10 bg-white lg:hidden"
          aria-label="إغلاق القائمة"
        >
          <X className="size-5" aria-hidden="true" />
        </button>
      </div>

      <p className="mt-8 px-3 text-[0.65rem] font-black tracking-[0.2em] text-forest-900/35">
        لوحة التحكم
      </p>
      <nav className="mt-2 space-y-1" aria-label="أقسام لوحة التحكم">
        {links.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            onClick={() => setMobileOpen(false)}
            className={cn(
              "flex items-center gap-3 rounded-xl px-3.5 py-3 text-sm font-bold transition",
              isActive(link.href, link.exact)
                ? "bg-forest-950 text-white shadow-sm"
                : "text-forest-900/65 hover:bg-forest-900/5 hover:text-forest-950",
            )}
          >
            <link.icon className="size-4.5" aria-hidden="true" />
            {link.label}
          </Link>
        ))}
      </nav>

      <div className="mt-auto space-y-1 border-t border-forest-900/10 pt-4">
        <Link
          href="/"
          className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-bold text-forest-900/60 transition hover:bg-forest-900/5"
        >
          <Store className="size-4" aria-hidden="true" />
          الموقع
        </Link>
        <Link
          href="/account"
          className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-bold text-forest-900/60 transition hover:bg-forest-900/5"
        >
          <UserRound className="size-4" aria-hidden="true" />
          حسابي
        </Link>
        <div className="mt-2 rounded-2xl bg-cream p-3">
          <p className="truncate text-xs font-black text-forest-950">{name}</p>
          <p className="mt-0.5 truncate text-[0.65rem] text-forest-900/45" dir="ltr">
            {email}
          </p>
          <form action="/auth/signout" method="post" className="mt-2">
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-red-600/70 transition hover:text-red-700"
            >
              <LogOut className="size-3.5" aria-hidden="true" />
              تسجيل الخروج
            </button>
          </form>
        </div>
      </div>
    </>
  );

  return (
    <div className="min-h-dvh bg-[#f6f3ec]">
      <header className="sticky top-0 z-40 flex items-center justify-between border-b border-forest-900/10 bg-cream/95 px-4 py-3 backdrop-blur-xl lg:hidden">
        <BrandLogo compact />
        <div className="flex items-center gap-2">
          <Link
            href="/menu"
            className="grid size-10 place-items-center rounded-full border border-forest-900/10 bg-white"
            aria-label="الموقع"
          >
            <ShoppingBag className="size-4" aria-hidden="true" />
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="grid size-10 place-items-center rounded-full border border-forest-900/10 bg-white"
            aria-label="فتح قائمة لوحة التحكم"
          >
            <Menu className="size-5" aria-hidden="true" />
          </button>
        </div>
      </header>

      <aside className="fixed inset-y-0 right-0 z-30 hidden w-72 flex-col overflow-y-auto border-l border-forest-900/10 bg-white p-4 lg:flex">
        {nav}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            className="absolute inset-0 bg-forest-950/45 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
            aria-label="إغلاق القائمة"
          />
          <aside className="absolute inset-y-0 right-0 flex w-[min(20rem,88vw)] flex-col overflow-y-auto bg-white p-4 shadow-2xl">
            {nav}
          </aside>
        </div>
      )}

      <main className="p-4 sm:p-6 lg:mr-72 lg:p-8">
        <div className="mx-auto max-w-[84rem]">{children}</div>
      </main>
    </div>
  );
}
