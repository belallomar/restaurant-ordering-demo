import { ArrowLeft, Package } from "lucide-react";
import Link from "next/link";
import { CategoryManager } from "@/components/admin/category-manager";
import { buttonSecondary } from "@/components/ui/styles";
import { getAdminCategoriesWithCounts } from "@/lib/admin/queries";

export const metadata = { title: "الأقسام" };

export default async function AdminCategoriesPage() {
  const { categories, error } = await getAdminCategoriesWithCounts();

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-black tracking-[0.22em] text-brand-600">
            إدارة المنيو
          </p>
          <h1 className="mt-2 text-3xl font-black text-forest-950">الأقسام</h1>
          <p className="mt-1 text-sm text-forest-900/50">
            ترتيب أقسام المنيو، صور الأقسام، وحالة ظهورها.
          </p>
        </div>
        <Link href="/admin/products" className={buttonSecondary}>
          <Package className="size-4" aria-hidden="true" />
          المنتجات
          <ArrowLeft className="size-4" aria-hidden="true" />
        </Link>
      </header>

      {error ? (
        <div className="rounded-[1.75rem] border border-red-200 bg-red-50 p-6 text-sm text-red-800">
          تعذر تحميل الأقسام. تأكد من تطبيق الترحيل والبيانات الأولية على قاعدة
          البيانات.
        </div>
      ) : (
        <CategoryManager categories={categories} />
      )}
    </div>
  );
}
