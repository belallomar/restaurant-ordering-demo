import { z } from "zod";
import { authorizeAdmin, jsonError, jsonOk } from "@/lib/api-auth";
import { categoryInputSchema } from "@/lib/validation";

const idSchema = z.uuid();

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await authorizeAdmin();
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  if (!idSchema.safeParse(id).success) {
    return jsonError("معرّف القسم غير صالح.", 400);
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonError("بيانات القسم غير صالحة.", 400);
  }

  const parsed = categoryInputSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError(
      parsed.error.issues[0]?.message ?? "بيانات القسم غير صالحة.",
      400,
    );
  }

  const input = parsed.data;
  const { data, error } = await auth.supabase
    .from("categories")
    .update({
      name: input.name,
      slug: input.slug.toLowerCase(),
      description: input.description || null,
      image_path: input.imagePath || null,
      sort_order: input.sortOrder,
      is_active: input.isActive,
    })
    .eq("id", id)
    .select("id")
    .maybeSingle();

  if (error) {
    if (error.code === "23505") {
      return jsonError("رابط القسم مستخدم بالفعل.", 400);
    }
    return jsonError("تعذر حفظ القسم. حاول مرة أخرى.", 400);
  }
  if (!data) {
    return jsonError("القسم غير موجود.", 404);
  }

  return jsonOk({ category: { id } });
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await authorizeAdmin();
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  if (!idSchema.safeParse(id).success) {
    return jsonError("معرّف القسم غير صالح.", 400);
  }

  const { data, error } = await auth.supabase
    .from("categories")
    .delete()
    .eq("id", id)
    .select("id")
    .maybeSingle();

  if (error) {
    if (error.code === "23503") {
      return jsonError(
        "القسم فيه منتجات. انقل المنتجات أو احذفها قبل حذف القسم.",
        400,
      );
    }
    return jsonError("تعذر حذف القسم. حاول مرة أخرى.", 400);
  }
  if (!data) {
    return jsonError("القسم غير موجود.", 404);
  }

  return jsonOk({ deleted: true });
}
