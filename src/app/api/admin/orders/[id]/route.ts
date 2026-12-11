import { z } from "zod";
import { authorizeAdmin, jsonError, jsonOk } from "@/lib/api-auth";
import { orderStatusSchema } from "@/lib/validation";

const idSchema = z.uuid();

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await authorizeAdmin();
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  if (!idSchema.safeParse(id).success) {
    return jsonError("معرّف الطلب غير صالح.", 400);
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonError("بيانات الحالة غير صالحة.", 400);
  }

  const parsed = orderStatusSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError(
      parsed.error.issues[0]?.message ?? "حالة الطلب غير صالحة.",
      400,
    );
  }

  const { data, error } = await auth.supabase
    .from("orders")
    .update({ status: parsed.data.status })
    .eq("id", id)
    .select("id, status")
    .maybeSingle();

  if (error) {
    return jsonError("تعذر تحديث حالة الطلب. حاول مرة أخرى.", 400);
  }
  if (!data) {
    return jsonError("الطلب غير موجود.", 404);
  }

  return jsonOk({ order: { id, status: parsed.data.status } });
}
