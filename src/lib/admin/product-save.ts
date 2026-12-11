import type { SupabaseClient } from "@supabase/supabase-js";
import type { ProductInput } from "@/lib/validation";

export type SaveProductResult =
  | { ok: true; id: string }
  | { ok: false; message: string };

export async function saveProduct(
  supabase: SupabaseClient,
  productId: string | null,
  input: ProductInput,
): Promise<SaveProductResult> {
  const unique = new Set(input.variants.map((variant) => variant.slug));
  if (unique.size !== input.variants.length) {
    return { ok: false, message: "كل حجم لازم يظهر مرة واحدة." };
  }

  const { data, error } = await supabase.rpc("admin_save_product", {
    p_product_id: productId,
    p_name: input.name,
    p_slug: input.slug.toLowerCase(),
    p_description: input.description || null,
    p_category_id: input.categoryId,
    p_base_price: input.basePrice,
    p_is_active: input.isActive,
    p_is_featured: input.isFeatured,
    p_variants: input.variants,
  });

  if (error) {
    if (error.message.includes("PRODUCT_NOT_FOUND")) {
      return { ok: false, message: "المنتج غير موجود." };
    }
    if (error.message.includes("CATEGORY_NOT_FOUND")) {
      return { ok: false, message: "القسم غير موجود." };
    }
    if (error.code === "23505" || error.message.includes("duplicate key")) {
      return {
        ok: false,
        message: "رابط المنتج مستخدم بالفعل. اختر رابطًا آخر.",
      };
    }
    if (error.message.includes("ADMIN_REQUIRED")) {
      return { ok: false, message: "هذه العملية للمشرفين فقط." };
    }
    if (error.message.includes("DUPLICATE_VARIANTS")) {
      return { ok: false, message: "كل حجم لازم يظهر مرة واحدة." };
    }
    if (error.message.includes("INVALID_PRICE")) {
      return { ok: false, message: "السعر غير صالح." };
    }
    if (error.message.includes("INVALID_SLUG")) {
      return { ok: false, message: "رابط المنتج غير صالح." };
    }
    if (error.message.includes("INVALID_VARIANTS")) {
      return { ok: false, message: "بيانات الأحجام غير صالحة." };
    }
    return {
      ok: false,
      message: "تعذر حفظ المنتج. راجع البيانات وحاول مرة أخرى.",
    };
  }

  return { ok: true, id: String(data) };
}
