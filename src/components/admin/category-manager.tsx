"use client";

import {
  AlertCircle,
  CheckCircle2,
  ImageIcon,
  Loader2,
  Pencil,
  Plus,
  RotateCcw,
  Tags,
  Trash2,
} from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  buttonPrimary,
  buttonSecondary,
  inputClasses,
  labelClasses,
} from "@/components/ui/styles";
import type { AdminCategoryWithCount } from "@/lib/admin/types";
import { menuScanTitles, menuScans } from "@/lib/images";

type CategoryManagerProps = {
  categories: AdminCategoryWithCount[];
};

type FormState = {
  name: string;
  slug: string;
  description: string;
  imagePath: string;
  sortOrder: string;
  isActive: boolean;
};

function emptyForm(sortOrder: number): FormState {
  return {
    name: "",
    slug: "",
    description: "",
    imagePath: "",
    sortOrder: String(sortOrder),
    isActive: true,
  };
}

function slugify(value: string) {
  return value
    .trim()
    .replace(/[^\p{L}\p{N}\s-]/gu, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

export function CategoryManager({ categories }: CategoryManagerProps) {
  const router = useRouter();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>(() =>
    emptyForm(categories.length + 1),
  );
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const isEditing = editingId !== null;

  function resetForm() {
    setEditingId(null);
    setForm(emptyForm(categories.length + 1));
    setError(null);
  }

  function startCreate() {
    setEditingId(null);
    setForm(emptyForm(categories.length + 1));
    setError(null);
    setSaved(null);
  }

  function startEdit(category: AdminCategoryWithCount) {
    setEditingId(category.id);
    setForm({
      name: category.name,
      slug: category.slug,
      description: category.description ?? "",
      imagePath: category.image_path ?? "",
      sortOrder: String(category.sort_order),
      isActive: category.is_active,
    });
    setError(null);
    setSaved(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSaved(null);

    if (form.name.trim().length < 2) {
      setError("اسم القسم قصير جدًا.");
      return;
    }
    if (form.slug.trim().length < 2) {
      setError("رابط القسم قصير جدًا.");
      return;
    }
    const sortOrder = Number(form.sortOrder);
    if (!Number.isInteger(sortOrder) || sortOrder < 0) {
      setError("ترتيب القسم غير صالح.");
      return;
    }

    const payload = {
      name: form.name.trim(),
      slug: form.slug.trim().toLowerCase(),
      description: form.description.trim(),
      imagePath: form.imagePath,
      sortOrder,
      isActive: form.isActive,
    };

    setLoading(true);
    try {
      const response = await fetch(
        isEditing ? `/api/admin/categories/${editingId}` : "/api/admin/categories",
        {
          method: isEditing ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        },
      );
      const data = (await response.json()) as { error?: string };

      if (!response.ok) {
        setError(data.error ?? "تعذر حفظ القسم.");
        return;
      }

      setSaved(isEditing ? "تم حفظ تعديلات القسم." : "تم إنشاء القسم.");
      setEditingId(null);
      setForm(emptyForm(categories.length + 2));
      router.refresh();
    } catch {
      setError("تعذر الاتصال بالخدمة. حاول مرة أخرى.");
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(category: AdminCategoryWithCount) {
    if (
      !window.confirm(
        `حذف قسم «${category.name}»؟ لو فيه منتجات مرتبطة، لازم تنقلها الأول.`,
      )
    ) {
      return;
    }

    setError(null);
    setSaved(null);
    setDeletingId(category.id);
    try {
      const response = await fetch(`/api/admin/categories/${category.id}`, {
        method: "DELETE",
      });
      const data = (await response.json()) as { error?: string };

      if (!response.ok) {
        setError(data.error ?? "تعذر حذف القسم.");
        return;
      }

      if (editingId === category.id) resetForm();
      setSaved("تم حذف القسم.");
      router.refresh();
    } catch {
      setError("تعذر الاتصال بالخدمة. حاول مرة أخرى.");
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="grid items-start gap-5 xl:grid-cols-[1fr_23rem]">
      <section className="overflow-hidden rounded-[1.75rem] border border-forest-900/10 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-forest-900/10 px-5 py-4">
          <div>
            <p className="text-xs font-black tracking-[0.18em] text-brand-600">
              أقسام المنيو
            </p>
            <h2 className="mt-0.5 text-lg font-black text-forest-950">
              {categories.length} أقسام
            </h2>
          </div>
          <button type="button" onClick={startCreate} className={buttonSecondary}>
            <Plus className="size-4" aria-hidden="true" />
            قسم جديد
          </button>
        </div>

        {categories.length === 0 ? (
          <div className="grid place-items-center px-6 py-16 text-center">
            <Tags className="size-11 text-forest-900/20" aria-hidden="true" />
            <p className="mt-3 text-lg font-black text-forest-950">
              مفيش أقسام بعد
            </p>
            <p className="mt-1 text-sm text-forest-900/50">
              استخدم النموذج على الجانب لإضافة أول قسم.
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-forest-900/5">
            {categories.map((category) => (
              <li
                key={category.id}
                className="flex flex-col gap-3 px-5 py-4 transition hover:bg-cream/50 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div className="relative h-16 w-12 shrink-0 overflow-hidden rounded-xl border border-forest-900/10 bg-cream">
                    {category.image_path ? (
                      <Image
                        src={category.image_path}
                        alt={`صورة قسم ${category.name}`}
                        fill
                        sizes="48px"
                        className="object-cover object-top"
                      />
                    ) : (
                      <span className="grid size-full place-items-center text-forest-900/25">
                        <ImageIcon className="size-5" aria-hidden="true" />
                      </span>
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="flex flex-wrap items-center gap-2 text-sm font-black text-forest-950">
                      {category.name}
                      <span
                        className={
                          category.is_active
                            ? "rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[0.6rem] font-black text-emerald-700"
                            : "rounded-full border border-stone-200 bg-stone-100 px-2 py-0.5 text-[0.6rem] font-black text-stone-600"
                        }
                      >
                        {category.is_active ? "نشط" : "مخفي"}
                      </span>
                    </p>
                    <p
                      className="mt-0.5 truncate font-mono text-[0.65rem] text-forest-900/40"
                      dir="ltr"
                    >
                      {category.slug}
                    </p>
                    <p className="mt-0.5 text-[0.68rem] text-forest-900/45">
                      {category.productCount} منتج · ترتيب {category.sort_order}
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    onClick={() => startEdit(category)}
                    className="inline-flex items-center gap-1.5 rounded-full bg-cream px-3 py-2 text-xs font-black text-forest-900 transition hover:bg-forest-950 hover:text-white"
                  >
                    <Pencil className="size-3.5" aria-hidden="true" />
                    تعديل
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(category)}
                    disabled={deletingId === category.id}
                    className="grid size-9 place-items-center rounded-full border border-red-200 bg-red-50 text-red-600 transition hover:bg-red-100 disabled:opacity-50"
                    aria-label={`حذف قسم ${category.name}`}
                  >
                    {deletingId === category.id ? (
                      <Loader2
                        className="size-4 animate-spin"
                        aria-hidden="true"
                      />
                    ) : (
                      <Trash2 className="size-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <aside className="xl:sticky xl:top-6">
        <form
          onSubmit={handleSubmit}
          className="rounded-[1.75rem] border border-forest-900/10 bg-white p-5"
        >
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-black text-forest-950">
              {isEditing ? "تعديل القسم" : "قسم جديد"}
            </h2>
            {isEditing && (
              <button
                type="button"
                onClick={resetForm}
                className="inline-flex items-center gap-1 text-[0.68rem] font-bold text-forest-900/45 transition hover:text-brand-600"
              >
                <RotateCcw className="size-3" aria-hidden="true" />
                إلغاء التعديل
              </button>
            )}
          </div>

          {error && (
            <div
              role="alert"
              className="mt-4 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs leading-5 text-red-800"
            >
              <AlertCircle
                className="mt-0.5 size-4 shrink-0"
                aria-hidden="true"
              />
              <p>{error}</p>
            </div>
          )}

          {saved && (
            <div className="mt-4 flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs leading-5 text-emerald-800">
              <CheckCircle2
                className="mt-0.5 size-4 shrink-0"
                aria-hidden="true"
              />
              <p>{saved}</p>
            </div>
          )}

          <div className="mt-4 space-y-4">
            <div>
              <label htmlFor="category-name" className={labelClasses}>
                اسم القسم
              </label>
              <input
                id="category-name"
                value={form.name}
                onChange={(event) =>
                  setForm((current) => ({ ...current, name: event.target.value }))
                }
                required
                minLength={2}
                maxLength={60}
                className={inputClasses}
                placeholder="مثال: برجر"
              />
            </div>

            <div>
              <div className="flex items-center justify-between gap-2">
                <label htmlFor="category-slug" className={labelClasses}>
                  الرابط
                </label>
                <button
                  type="button"
                  onClick={() =>
                    setForm((current) => ({
                      ...current,
                      slug: slugify(current.name),
                    }))
                  }
                  className="mb-2 text-[0.65rem] font-bold text-brand-700 hover:underline"
                >
                  توليد
                </button>
              </div>
              <input
                id="category-slug"
                value={form.slug}
                onChange={(event) =>
                  setForm((current) => ({ ...current, slug: event.target.value }))
                }
                required
                minLength={2}
                maxLength={80}
                dir="ltr"
                className={`${inputClasses} font-mono`}
                placeholder="burgers"
              />
            </div>

            <div>
              <label htmlFor="category-description" className={labelClasses}>
                الوصف{" "}
                <span className="font-normal text-forest-900/40">
                  (اختياري)
                </span>
              </label>
              <textarea
                id="category-description"
                value={form.description}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    description: event.target.value,
                  }))
                }
                rows={2}
                maxLength={300}
                className={inputClasses}
              />
            </div>

            <div>
              <label htmlFor="category-image" className={labelClasses}>
                صورة القسم
              </label>
              <select
                id="category-image"
                value={form.imagePath}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    imagePath: event.target.value,
                  }))
                }
                className={inputClasses}
              >
                <option value="">بدون صورة</option>
                {menuScans.map((scan, index) => (
                  <option key={scan.src} value={scan.src}>
                    صفحة {menuScanTitles[index]}
                  </option>
                ))}
              </select>
              {form.imagePath && (
                <div className="relative mt-2 h-28 w-20 overflow-hidden rounded-xl border border-forest-900/10 bg-cream">
                  <Image
                    src={form.imagePath}
                    alt="معاينة صورة القسم"
                    fill
                    sizes="80px"
                    className="object-cover object-top"
                  />
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="category-order" className={labelClasses}>
                  الترتيب
                </label>
                <input
                  id="category-order"
                  type="number"
                  min={0}
                  max={999}
                  value={form.sortOrder}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      sortOrder: event.target.value,
                    }))
                  }
                  dir="ltr"
                  className={inputClasses}
                />
              </div>
              <label className="flex cursor-pointer items-end gap-2 pb-3 text-sm font-bold text-forest-950">
                <input
                  type="checkbox"
                  checked={form.isActive}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      isActive: event.target.checked,
                    }))
                  }
                  className="size-4 accent-brand-600"
                />
                نشط
              </label>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className={`${buttonPrimary} mt-5 w-full py-3`}
          >
            {loading ? (
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
            ) : isEditing ? (
              <Pencil className="size-4" aria-hidden="true" />
            ) : (
              <Plus className="size-4" aria-hidden="true" />
            )}
            {loading
              ? "جاري الحفظ..."
              : isEditing
                ? "حفظ التعديلات"
                : "إضافة القسم"}
          </button>
        </form>
      </aside>
    </div>
  );
}
