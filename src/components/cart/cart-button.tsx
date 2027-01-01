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
        "relative inline-flex size-11 items-center justify-center rounded-full border border-forest-900/10 bg-white text-forest-950 transition hover:bg-cream",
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
        <span className="absolute -end-1 -top-1 grid min-w-5 place-items-center rounded-full bg-accent px-1 text-xs font-black leading-5 text-on-accent">
          {itemCount}
        </span>
      )}
    </Link>
  );
}
