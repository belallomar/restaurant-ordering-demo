import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductForm } from "@/components/admin/product-form";
import { getAdminProduct } from "@/lib/admin/queries";

export const metadata = { title: "تعديل منتج" };

type EditProductPageProps = {
  params: Promise<{ id: string }>;
};

export default async function EditProductPage({
  params,
}: EditProductPageProps) {
  const { id } = await params;
  const { product, categories } = await getAdminProduct(id);

  if (!product) notFound();

  return (
    <div className="space-y-5">
      <nav className="flex flex-wrap items-center gap-2 text-xs font-bold text-forest-900/50">
        <Link href="/admin/products" className="transition hover:text-brand-600">
          المنتجات
        </Link>
        <span aria-hidden="true">/</span>
        <span className="truncate text-forest-950">{product.name}</span>
      </nav>

      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-black tracking-[0.22em] text-brand-600">
            تعديل المنيو
          </p>
          <h1 className="mt-2 text-3xl font-black text-forest-950">
            {product.name}
          </h1>
          <p className="mt-1 font-mono text-xs text-forest-900/40" dir="ltr">
            {product.slug}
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

      <ProductForm categories={categories} product={product} />
    </div>
  );
}
