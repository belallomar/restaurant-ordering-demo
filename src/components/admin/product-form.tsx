"use client";

import {
  AlertCircle,
  ArrowRight,
  Loader2,
  Save,
  Sparkles,
  Trash2,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { buttonPrimary, buttonSecondary, inputClasses, labelClasses } from "@/components/ui/styles";
import type { AdminCategory, AdminProduct } from "@/lib/admin/types";
import type { VariantSlug } from "@/lib/catalog/types";
import { VARIANT_NAMES } from "@/lib/catalog/types";
import { minorToEgp, formatMoney } from "@/lib/money";

const VARIANT_SLUGS: VariantSlug[] = ["medium", "large", "xl"];

type VariantDraft = {
  enabled: boolean;
  price: string;
};

type ProductFormProps = {
  categories: AdminCategory[];
  product?: AdminProduct | null;
};

function buildInitialVariants(product?: AdminProduct | null) {
  return VARIANT_SLUGS.reduce(
    (drafts, slug) => {
      const existing = product?.product_variants.find(
        (variant) => variant.slug === slug,
      );
      drafts[slug] = {
        enabled: Boolean(existing),
        price: existing ? String(minorToEgp(existing.price)) : "",
      };
      return drafts;
    },
    {} as Record<VariantSlug, VariantDraft>,
  );
}

function slugify(value: string) {
  return value
    .trim()
    .replace(/[^\p{L}\p{N}\s-]/gu, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

export function ProductForm({ categories, product }: ProductFormProps) {
  const router = useRouter();
  const isEditing = Boolean(product);

  const [name, setName] = useState(product?.name ?? "");
  const [slug, setSlug] = useState(product?.slug ?? "");
  const [description, setDescription] = useState(product?.description ?? "");
  const [categoryId, setCategoryId] = useState(
    product?.category_id ?? categories[0]?.id ?? "",
  );
  const [basePrice, setBasePrice] = useState(
    product ? String(minorToEgp(product.base_price)) : "",
  );
  const [isActive, setIsActive] = useState(product?.is_active ?? true);
  const [isFeatured, setIsFeatured] = useState(product?.is_featured ?? false);
  const [variants, setVariants] = useState(() =>
    buildInitialVariants(product),
  );
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const categoryName =
    categories.find((category) => category.id === categoryId)?.name ??
    "القسم";

  const previewPrice = (() => {
    const enabledVariants = VARIANT_SLUGS.filter(
      (variant) => variants[variant].enabled,
    );
    if (enabledVariants.length > 0) {
      const prices = enabledVariants
        .map((variant) => Number(variants[variant].price))
        .filter((value) => Number.isFinite(value) && value >= 0);
      if (prices.length > 0) {
        return Math.round(Math.min(...prices) * 100);
      }
    }
    const base = Number(basePrice);
    return Number.isFinite(base) && base >= 0 ? Math.round(base * 100) : 0;
  })();

  function updateVariant(slug: VariantSlug, patch: Partial<VariantDraft>) {
    setVariants((current) => ({
      ...current,
      [slug]: { ...current[slug], ...patch },
    }));
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    if (name.trim().length < 2) {
      setError("اسم المنتج قصير جدًا.");
      return;
    }
    if (slug.trim().length < 2) {
      setError("رابط المنتج قصير جدًا.");
      return;
    }
    if (!categoryId) {
      setError("اختار قسم المنتج.");
      return;
    }

    const base = Number(basePrice);
    if (!Number.isFinite(base) || base < 0) {
      setError("اكتب سعر أساسي صالح.");
      return;
    }

    const variantPayload: { slug: VariantSlug; price: number }[] = [];
    for (const variant of VARIANT_SLUGS) {
      const draft = variants[variant];
      if (!draft.enabled) continue;
      const price = Number(draft.price);
      if (!Number.isFinite(price) || price <= 0) {
        setError(`اكتب سعرًا صالحًا لحجم «${VARIANT_NAMES[variant]}».`);
        return;
      }
      variantPayload.push({
        slug: variant,
        price: Math.round(price * 100),
      });
    }

    const payload = {
      name: name.trim(),
      slug: slug.trim().toLowerCase(),
      description: description.trim(),
      categoryId,
      basePrice: Math.round(base * 100),
      variants: variantPayload,
      isActive,
      isFeatured,
    };

    setLoading(true);
    try {
      const response = await fetch(
        isEditing
          ? `/api/admin/products/${product?.id}`
          : "/api/admin/products",
        {
          method: isEditing ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        },
      );
      const data = (await response.json()) as { error?: string };

      if (!response.ok) {
        setError(data.error ?? "تعذر حفظ المنتج.");
        return;
      }

      router.push("/admin/products");
      router.refresh();
    } catch {
      setError("تعذر الاتصال بالخدمة. حاول مرة أخرى.");
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete() {
    if (!product) return;
    if (
      !window.confirm(
        `حذف المنتج «${product.name}» نهائيًا؟ الطلبات القديمة هتفضل محفوظة.`,
      )
    ) {
      return;
    }

    setError(null);
    setDeleting(true);
    try {
      const response = await fetch(`/api/admin/products/${product.id}`, {
        method: "DELETE",
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) {
        setError(data.error ?? "تعذر حذف المنتج.");
        return;
      }
      router.push("/admin/products");
      router.refresh();
    } catch {
      setError("تعذر الاتصال بالخدمة. حاول مرة أخرى.");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="grid items-start gap-5 xl:grid-cols-[1fr_19rem]"
    >
      <div className="space-y-5">
        <section className="rounded-[1.75rem] border border-forest-900/10 bg-white p-5 sm:p-6">
          <h2 className="text-base font-black text-forest-950">
            بيانات المنتج
          </h2>

          {error && (
            <div
              role="alert"
              className="mt-4 flex items-start gap-2 rounded-2xl border border-red-200 bg-red-50 p-4 text-xs leading-6 text-red-800"
            >
              <AlertCircle
                className="mt-0.5 size-4 shrink-0"
                aria-hidden="true"
              />
              <p>{error}</p>
            </div>
          )}

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="name" className={labelClasses}>
                اسم المنتج
              </label>
              <input
                id="name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                required
                minLength={2}
                maxLength={80}
                className={inputClasses}
                placeholder="مثال: برجر سوبريم لحم"
              />
            </div>
            <div>
              <label htmlFor="categoryId" className={labelClasses}>
                القسم
              </label>
              <select
                id="categoryId"
                value={categoryId}
                onChange={(event) => setCategoryId(event.target.value)}
                required
                className={inputClasses}
              >
                {categories.length === 0 && (
                  <option value="">مفيش أقسام — أضف قسم أولًا</option>
                )}
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="mt-4">
            <div className="flex items-center justify-between gap-3">
              <label htmlFor="slug" className={labelClasses}>
                رابط المنتج
              </label>
              <button
                type="button"
                onClick={() => setSlug(slugify(name))}
                className="mb-2 inline-flex items-center gap-1 text-[0.68rem] font-bold text-brand-700 hover:underline"
              >
                <Sparkles className="size-3" aria-hidden="true" />
                توليد من الاسم
              </button>
            </div>
            <input
              id="slug"
              value={slug}
              onChange={(event) => setSlug(event.target.value)}
              required
              minLength={2}
              maxLength={120}
              dir="ltr"
              className={`${inputClasses} font-mono`}
              placeholder="burger-supreme-beef"
            />
            <p className="mt-1.5 text-[0.65rem] text-forest-900/40">
              هيظهر في رابط الصفحة: /menu/<span dir="ltr">{slug || "..."}</span>
            </p>
          </div>

          <div className="mt-4">
            <label htmlFor="description" className={labelClasses}>
              الوصف{" "}
              <span className="font-normal text-forest-900/40">(اختياري)</span>
            </label>
            <textarea
              id="description"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              rows={3}
              maxLength={500}
              className={inputClasses}
              placeholder="المكونات أو وصف قصير للمنتج..."
            />
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="basePrice" className={labelClasses}>
                السعر الأساسي (ج.م)
              </label>
              <input
                id="basePrice"
                type="number"
                min={0}
                step="0.01"
                value={basePrice}
                onChange={(event) => setBasePrice(event.target.value)}
                required
                dir="ltr"
                className={inputClasses}
                placeholder="44.00"
              />
              <p className="mt-1.5 text-[0.65rem] text-forest-900/40">
                السعر بيتحول لقرش ويتحفظ كرقم صحيح.
              </p>
            </div>
            <div className="flex flex-col justify-end gap-2">
              <label className="flex cursor-pointer items-center gap-2 rounded-2xl border border-forest-900/10 bg-cream/60 px-4 py-3 text-sm font-bold text-forest-950">
                <input
                  type="checkbox"
                  checked={isActive}
                  onChange={(event) => setIsActive(event.target.checked)}
                  className="size-4 accent-brand-600"
                />
                نشط وظاهر في المنيو
              </label>
              <label className="flex cursor-pointer items-center gap-2 rounded-2xl border border-forest-900/10 bg-cream/60 px-4 py-3 text-sm font-bold text-forest-950">
                <input
                  type="checkbox"
                  checked={isFeatured}
                  onChange={(event) => setIsFeatured(event.target.checked)}
                  className="size-4 accent-brand-600"
                />
                مميز في الصفحة الرئيسية
              </label>
            </div>
          </div>
        </section>

        <section className="rounded-[1.75rem] border border-forest-900/10 bg-white p-5 sm:p-6">
          <h2 className="text-base font-black text-forest-950">الأحجام</h2>
          <p className="mt-1 text-xs leading-5 text-forest-900/45">
            لو المنتج له أكتر من حجم، فعّل الأحجام واكتب سعر كل واحد. لو
            مفيش أحجام، السعر الأساسي هو المستخدم.
          </p>

          <div className="mt-4 space-y-3">
            {VARIANT_SLUGS.map((variant) => (
              <div
                key={variant}
                className="flex flex-col gap-3 rounded-2xl border border-forest-900/10 bg-cream/40 p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <label className="flex cursor-pointer items-center gap-2.5 text-sm font-black text-forest-950">
                  <input
                    type="checkbox"
                    checked={variants[variant].enabled}
                    onChange={(event) =>
                      updateVariant(variant, { enabled: event.target.checked })
                    }
                    className="size-4 accent-brand-600"
                  />
                  {VARIANT_NAMES[variant]}
                  <span className="font-mono text-[0.62rem] font-normal text-forest-900/35" dir="ltr">
                    {variant}
                  </span>
                </label>
                <div className="flex items-center gap-2">
                  <label
                    htmlFor={`variant-${variant}`}
                    className="text-xs font-bold text-forest-900/45"
                  >
                    السعر
                  </label>
                  <input
                    id={`variant-${variant}`}
                    type="number"
                    min={0}
                    step="0.01"
                    value={variants[variant].price}
                    disabled={!variants[variant].enabled}
                    onChange={(event) =>
                      updateVariant(variant, { price: event.target.value })
                    }
                    dir="ltr"
                    className={`${inputClasses} w-32 py-2 disabled:opacity-40`}
                    placeholder="0.00"
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        <div className="flex flex-col gap-2 sm:flex-row">
          <button
            type="submit"
            disabled={loading || deleting || categories.length === 0}
            className={`${buttonPrimary} flex-1 py-3.5`}
          >
            {loading ? (
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
            ) : (
              <Save className="size-4" aria-hidden="true" />
            )}
            {loading
              ? "جاري الحفظ..."
              : isEditing
                ? "حفظ التعديلات"
                : "إضافة المنتج"}
          </button>
          <Link href="/admin/products" className={`${buttonSecondary} py-3.5`}>
            إلغاء
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
          {isEditing && (
            <button
              type="button"
              onClick={handleDelete}
              disabled={loading || deleting}
              className="inline-flex items-center justify-center gap-2 rounded-full border border-red-200 bg-red-50 px-5 py-3.5 text-sm font-bold text-red-700 transition hover:bg-red-100 disabled:opacity-60"
            >
              {deleting ? (
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              ) : (
                <Trash2 className="size-4" aria-hidden="true" />
              )}
              حذف
            </button>
          )}
        </div>
      </div>

      <aside className="xl:sticky xl:top-6">
        <div className="rounded-[1.75rem] border border-forest-900/10 bg-white p-5">
          <p className="text-[0.65rem] font-black tracking-[0.2em] text-brand-600">
            معاينة
          </p>
          <div className="brand-pattern mt-3 overflow-hidden rounded-2xl bg-gradient-to-br from-brand-500 via-brand-600 to-forest-800 p-4 text-white">
            <p className="text-[0.6rem] font-black text-white/60">
              {categoryName}
            </p>
            <p className="mt-8 text-xl font-black leading-snug">
              {name || "اسم المنتج"}
            </p>
          </div>
          <p className="mt-4 line-clamp-3 text-xs leading-6 text-forest-900/50">
            {description || "وصف المنتج هيظهر هنا."}
          </p>
          <div className="mt-4 flex items-center justify-between gap-2 border-t border-forest-900/10 pt-4">
            <span className="text-xs font-bold text-forest-900/45">
              يبدأ من
            </span>
            <span className="text-lg font-black text-forest-950">
              {formatMoney(previewPrice)}
            </span>
          </div>
          <ul className="mt-3 space-y-1.5 text-[0.68rem] text-forest-900/50">
            {VARIANT_SLUGS.filter((variant) => variants[variant].enabled).map(
              (variant) => (
                <li key={variant} className="flex justify-between gap-2">
                  <span>{VARIANT_NAMES[variant]}</span>
                  <span className="font-bold text-forest-950" dir="ltr">
                    {variants[variant].price || "—"} ج.م
                  </span>
                </li>
              ),
            )}
            {VARIANT_SLUGS.every((variant) => !variants[variant].enabled) && (
              <li>حجم واحد — السعر الأساسي.</li>
            )}
          </ul>
          <p className="mt-4 rounded-xl bg-cream p-3 text-[0.65rem] leading-5 text-forest-900/45">
            الأسعار المعروضة في الموقع بتتحسب من البيانات المحفوظة. أي تعديل
            هنا بيظهر للعملاء فور الحفظ.
          </p>
        </div>
      </aside>
    </form>
  );
}
