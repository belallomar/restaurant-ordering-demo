"use client";

import { ShoppingBag } from "lucide-react";
import Link from "next/link";
import { useCart } from "@/components/cart/cart-provider";
import { cn } from "@/lib/cn";

export function CartButton({ className }: { className?: string }) {
  const { itemCount, hydrated } = useCart();

  return (
    <Link
      href="/cart"
      className={cn(
        "relative inline-flex size-11 items-center justify-center rounded-full border border-forest-900/10 bg-white text-forest-950 transition hover:bg-cream focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600",
        className,
      )}
      aria-label={
        hydrated && itemCount > 0
          ? `السلة، ${itemCount} عنصر`
          : "سلة الطلبات"
      }
    >
      <ShoppingBag className="size-5" aria-hidden="true" />
      {hydrated && itemCount > 0 && (
        <span className="absolute -left-1 -top-1 grid min-w-5 place-items-center rounded-full bg-brand-500 px-1 text-[0.65rem] font-black leading-5 text-white">
          {itemCount}
        </span>
      )}
    </Link>
  );
}
