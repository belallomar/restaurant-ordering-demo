"use client";

import { Check, Minus, Plus, ShoppingBag } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { useCart } from "@/components/cart/cart-provider";
import { buttonPrimary, buttonSecondary } from "@/components/ui/styles";
import type { CatalogProduct } from "@/lib/catalog/types";
import { cn } from "@/lib/cn";
import { formatMoney } from "@/lib/money";
import { MAX_LINE_QUANTITY } from "@/lib/order-config";

type AddToCartFormProps = {
  product: CatalogProduct;
  categoryName: string;
};

export function AddToCartForm({ product, categoryName }: AddToCartFormProps) {
  const { addItem } = useCart();
  const [variantSlug, setVariantSlug] = useState<string | null>(
    product.variants[0]?.slug ?? null,
  );
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  const selectedVariant = useMemo(
    () => product.variants.find((variant) => variant.slug === variantSlug),
    [product.variants, variantSlug],
  );

  const unitPrice = selectedVariant?.price ?? product.basePrice;

  const handleAdd = () => {
    addItem(
      {
        productSlug: product.slug,
        productName: product.name,
        categoryName,
        variantSlug:
          (selectedVariant?.slug as "medium" | "large" | "xl" | undefined) ??
          null,
        variantName: selectedVariant?.name ?? null,
        unitPrice,
      },
      quantity,
    );
    setAdded(true);
  };

  return (
    <div className="space-y-6">
      {product.variants.length > 0 && (
        <fieldset>
          <legend className="mb-3 text-sm font-black text-forest-950">
            اختار الحجم
          </legend>
          <div className="grid gap-2.5 sm:grid-cols-2">
            {product.variants.map((variant) => (
              <label
                key={variant.slug}
                className={cn(
                  "relative flex cursor-pointer items-center justify-between gap-3 rounded-2xl border-2 px-4 py-3.5 text-sm transition",
                  variantSlug === variant.slug
                    ? "border-brand-500 bg-brand-50 text-forest-950 shadow-sm"
                    : "border-forest-900/10 bg-white text-forest-900/70 hover:border-forest-900/20",
                )}
              >
                <input
                  type="radio"
                  name="variant"
                  value={variant.slug}
                  checked={variantSlug === variant.slug}
                  onChange={() => {
                    setVariantSlug(variant.slug);
                    setAdded(false);
                  }}
                  className="sr-only"
                />
                <span className="font-black">{variant.name}</span>
                <span className="font-bold text-brand-700">
                  {formatMoney(variant.price)}
                </span>
              </label>
            ))}
          </div>
        </fieldset>
      )}

      <div className="flex flex-col gap-4 rounded-[1.75rem] border border-forest-900/10 bg-cream/70 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-bold text-forest-900/50">السعر</p>
          <p className="mt-0.5 text-2xl font-black text-forest-950">
            {formatMoney(unitPrice)}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setQuantity((value) => Math.max(1, value - 1));
              setAdded(false);
            }}
            disabled={quantity <= 1}
            className="grid size-11 place-items-center rounded-full border border-forest-900/15 bg-white text-forest-950 transition hover:bg-cream disabled:cursor-not-allowed disabled:opacity-40"
            aria-label="تقليل الكمية"
          >
            <Minus className="size-4" aria-hidden="true" />
          </button>
          <span
            className="min-w-12 text-center text-lg font-black text-forest-950"
            aria-live="polite"
          >
            {quantity}
          </span>
          <button
            type="button"
            onClick={() => {
              setQuantity((value) =>
                Math.min(MAX_LINE_QUANTITY, value + 1),
              );
              setAdded(false);
            }}
            disabled={quantity >= MAX_LINE_QUANTITY}
            className="grid size-11 place-items-center rounded-full border border-forest-900/15 bg-white text-forest-950 transition hover:bg-cream disabled:cursor-not-allowed disabled:opacity-40"
            aria-label="زيادة الكمية"
          >
            <Plus className="size-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <button
          type="button"
          onClick={handleAdd}
          className={cn(
            buttonPrimary,
            "flex-1 py-3.5",
            added && "bg-forest-700 shadow-forest-700/20 hover:bg-forest-700",
          )}
        >
          {added ? (
            <Check className="size-5" aria-hidden="true" />
          ) : (
            <ShoppingBag className="size-5" aria-hidden="true" />
          )}
          {added ? "أضيف للسلة" : "أضف للسلة"}
        </button>
        {added && (
          <Link href="/cart" className={cn(buttonSecondary, "py-3.5")}>
            افتح السلة
          </Link>
        )}
      </div>

      <p className="text-xs leading-6 text-forest-900/45">
        الدفع عبر تحويل InstaPay يدوي، وتأكيد استلام التحويل بيتم من فريق
        المطعم بعد المراجعة. السعر النهائي بيتحدد من بيانات المنيو على السيرفر
        وقت تأكيد الطلب.
      </p>
    </div>
  );
}
