import { authorizeAdmin, jsonError, jsonOk } from "@/lib/api-auth";
import { categoryInputSchema } from "@/lib/validation";

export async function POST(request: Request) {
  const auth = await authorizeAdmin();
  if (!auth.ok) return auth.response;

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
    .insert({
      name: input.name,
      slug: input.slug.toLowerCase(),
      description: input.description || null,
      image_path: input.imagePath || null,
      sort_order: input.sortOrder,
      is_active: input.isActive,
    })
    .select("id")
    .single();

  if (error) {
    if (error.code === "23505") {
      return jsonError("رابط القسم مستخدم بالفعل.", 400);
    }
    return jsonError("تعذر حفظ القسم. حاول مرة أخرى.", 400);
  }

  return jsonOk({ category: data }, 201);
}
