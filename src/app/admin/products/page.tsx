import {
  ArrowLeft,
  Package,
  Pencil,
  Plus,
  Search,
  Star,
  X,
} from "lucide-react";
import Link from "next/link";
import { buttonPrimary, buttonSecondary, inputClasses } from "@/components/ui/styles";
import { getAdminProducts } from "@/lib/admin/queries";
import { cn } from "@/lib/cn";
import { formatMoney } from "@/lib/money";

export const metadata = { title: "المنتجات" };

type AdminProductsPageProps = {
  searchParams: Promise<{ q?: string | string[] }>;
};

export default async function AdminProductsPage({
  searchParams,
}: AdminProductsPageProps) {
  const params = await searchParams;
  const rawQuery = Array.isArray(params.q) ? params.q[0] : params.q;
  const query = rawQuery?.trim() ?? "";
  const { products, categories, error } = await getAdminProducts();

  const categoryName = new Map(
    categories.map((category) => [category.id, category.name]),
  );
  const normalized = query.toLowerCase();
  const filtered = normalized
    ? products.filter((product) =>
        [
          product.name,
          product.slug,
          categoryName.get(product.category_id) ?? "",
        ]
          .join(" ")
          .toLowerCase()
          .includes(normalized),
      )
    : products;

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-black tracking-[0.22em] text-brand-600">
            إدارة المنيو
          </p>
          <h1 className="mt-2 text-3xl font-black text-forest-950">المنتجات</h1>
          <p className="mt-1 text-sm text-forest-900/50">
            إضافة وتعديل أسعار المنتجات والأحجام وحالة الظهور.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/admin/categories" className={buttonSecondary}>
            الأقسام
            <ArrowLeft className="size-4" aria-hidden="true" />
          </Link>
          <Link href="/admin/products/new" className={buttonPrimary}>
            <Plus className="size-4" aria-hidden="true" />
            منتج جديد
          </Link>
        </div>
      </header>

      <div className="rounded-[1.5rem] border border-forest-900/10 bg-white p-4">
        <form
          action="/admin/products"
          method="get"
          className="flex flex-col gap-2 sm:flex-row"
        >
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute right-4 top-1/2 size-4 -translate-y-1/2 text-forest-900/35"
              aria-hidden="true"
            />
            <label htmlFor="product-search" className="sr-only">
              ابحث بالمنتج أو القسم
            </label>
            <input
              id="product-search"
              name="q"
              type="search"
              defaultValue={query}
              placeholder="اسم المنتج، الرابط، أو القسم..."
              className={cn(inputClasses, "py-2.5 pr-11")}
            />
          </div>
          <button type="submit" className={buttonSecondary}>
            بحث
          </button>
          {query && (
            <Link
              href="/admin/products"
              className="inline-flex items-center justify-center gap-1 rounded-full px-3 py-2 text-sm font-bold text-forest-900/55 transition hover:bg-cream hover:text-forest-950"
            >
              <X className="size-4" aria-hidden="true" />
              مسح
            </Link>
          )}
        </form>
      </div>

      <section className="overflow-hidden rounded-[1.75rem] border border-forest-900/10 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-forest-900/10 px-5 py-3.5 text-xs">
          <p className="font-bold text-forest-900/55">
            {filtered.length.toLocaleString("ar-EG")} منتج
            {query ? ` مطابق لـ «${query}»` : ""}
          </p>
          <p className="text-forest-900/35">
            {products.filter((product) => product.is_active).length} نشط ·{" "}
            {products.filter((product) => !product.is_active).length} مخفي
          </p>
        </div>

        {error ? (
          <div className="p-8 text-center text-sm text-red-700">
            تعذر تحميل المنتجات. تأكد من تطبيق الترحيل والبيانات الأولية.
          </div>
        ) : filtered.length === 0 ? (
          <div className="grid place-items-center px-6 py-16 text-center">
            <Package className="size-11 text-forest-900/20" aria-hidden="true" />
            <p className="mt-3 text-lg font-black text-forest-950">
              مفيش منتجات مطابقة
            </p>
            <Link href="/admin/products/new" className={`${buttonPrimary} mt-4`}>
              <Plus className="size-4" aria-hidden="true" />
              أضف منتج
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[52rem] text-sm">
              <thead>
                <tr className="border-b border-forest-900/10 text-right text-[0.68rem] font-black uppercase tracking-wide text-forest-900/40">
                  <th className="px-5 py-3">المنتج</th>
                  <th className="px-5 py-3">القسم</th>
                  <th className="px-5 py-3">السعر الأساسي</th>
                  <th className="px-5 py-3">الأحجام</th>
                  <th className="px-5 py-3">الحالة</th>
                  <th className="px-5 py-3">
                    <span className="sr-only">تعديل</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-forest-900/5">
                {filtered.map((product) => (
                  <tr key={product.id} className="transition hover:bg-cream/60">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-forest-950 text-sm font-black text-white">
                          {product.name.trim().charAt(0)}
                        </span>
                        <div className="min-w-0">
                          <p className="flex items-center gap-1.5 font-black text-forest-950">
                            <span className="truncate">{product.name}</span>
                            {product.is_featured && (
                              <Star
                                className="size-3.5 shrink-0 fill-amber-400 text-amber-400"
                                aria-label="مميز"
                              />
                            )}
                          </p>
                          <p
                            className="mt-0.5 truncate font-mono text-[0.65rem] text-forest-900/40"
                            dir="ltr"
                          >
                            {product.slug}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-xs font-bold text-forest-900/60">
                      {categoryName.get(product.category_id) ?? "—"}
                    </td>
                    <td className="px-5 py-4 font-black text-forest-950">
                      {formatMoney(product.base_price)}
                    </td>
                    <td className="px-5 py-4 text-xs font-bold text-forest-900/55">
                      {product.product_variants.length > 0
                        ? product.product_variants
                            .map((variant) => variant.name)
                            .join(" · ")
                        : "حجم واحد"}
                    </td>
                    <td className="px-5 py-4">
                      <span
                        className={cn(
                          "inline-flex rounded-full border px-3 py-1 text-[0.68rem] font-black",
                          product.is_active
                            ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                            : "border-stone-200 bg-stone-100 text-stone-600",
                        )}
                      >
                        {product.is_active ? "نشط" : "مخفي"}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-left">
                      <Link
                        href={`/admin/products/${product.id}/edit`}
                        className="inline-flex items-center gap-1.5 rounded-full bg-cream px-3.5 py-2 text-xs font-black text-forest-900 transition hover:bg-forest-950 hover:text-white"
                      >
                        <Pencil className="size-3.5" aria-hidden="true" />
                        تعديل
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
