import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { ProductForm } from "@/components/admin/product-form";
import { getAdminCategories } from "@/lib/admin/queries";

export const metadata = { title: "منتج جديد" };

export default async function NewProductPage() {
  const { categories, error } = await getAdminCategories();

  return (
    <div className="space-y-5">
      <nav className="flex flex-wrap items-center gap-2 text-xs font-bold text-forest-900/50">
        <Link href="/admin/products" className="transition hover:text-brand-600">
          المنتجات
        </Link>
        <span aria-hidden="true">/</span>
        <span className="text-forest-950">منتج جديد</span>
      </nav>

      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-black tracking-[0.22em] text-brand-600">
            إضافة للمنيو
          </p>
          <h1 className="mt-2 text-3xl font-black text-forest-950">
            منتج جديد
          </h1>
          <p className="mt-1 text-sm text-forest-900/50">
            اكتب البيانات والأسعار بالجنيه، والنظام يحولها لقرش.
          </p>
        </div>
        <Link
          href="/admin/products"
          className="inline-flex items-center gap-2 rounded-full border border-forest-900/15 bg-white px-5 py-3 text-sm font-extrabold text-forest-900 transition hover:bg-cream"
        >
          رجوع للمنتجات
          <ArrowLeft className="size-4" aria-hidden="true" />
        </Link>
      </header>

      {error || categories.length === 0 ? (
        <div className="rounded-[1.75rem] border border-amber-200 bg-amber-50 p-6 text-sm leading-7 text-amber-900">
          {error
            ? "تعذر تحميل الأقسام. تأكد من تطبيق الترحيل والبيانات الأولية على قاعدة البيانات."
            : "مفيش أقسام في قاعدة البيانات. أضف قسم أولًا من صفحة الأقسام، وبعدها أنشئ المنتج."}
          {!error && (
            <Link
              href="/admin/categories"
              className="mt-3 block w-fit font-black text-brand-700 underline-offset-4 hover:underline"
            >
              إدارة الأقسام
            </Link>
          )}
        </div>
      ) : (
        <ProductForm categories={categories} />
      )}
    </div>
  );
}
