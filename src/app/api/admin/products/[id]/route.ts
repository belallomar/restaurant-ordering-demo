import { z } from "zod";
import { authorizeAdmin, jsonError, jsonOk } from "@/lib/api-auth";
import { saveProduct } from "@/lib/admin/product-save";
import { productInputSchema } from "@/lib/validation";

const idSchema = z.uuid();

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await authorizeAdmin();
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  if (!idSchema.safeParse(id).success) {
    return jsonError("معرّف المنتج غير صالح.", 400);
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonError("بيانات المنتج غير صالحة.", 400);
  }

  const parsed = productInputSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError(
      parsed.error.issues[0]?.message ?? "بيانات المنتج غير صالحة.",
      400,
    );
  }

  const result = await saveProduct(auth.supabase, id, parsed.data);
  if (!result.ok) {
    return jsonError(result.message, 400);
  }

  return jsonOk({ product: { id: result.id } });
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await authorizeAdmin();
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  if (!idSchema.safeParse(id).success) {
    return jsonError("معرّف المنتج غير صالح.", 400);
  }

  const { data, error } = await auth.supabase
    .from("products")
    .delete()
    .eq("id", id)
    .select("id")
    .maybeSingle();

  if (error) {
    return jsonError("تعذر حذف المنتج. حاول مرة أخرى.", 400);
  }
  if (!data) {
    return jsonError("المنتج غير موجود.", 404);
  }

  return jsonOk({ deleted: true });
}
