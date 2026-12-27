import { z } from "zod";
import { authorizeAdmin, jsonError, jsonOk } from "@/lib/api-auth";
import { orderStatusSchema } from "@/lib/validation";

const idSchema = z.uuid();

function mapStatusError(message: string): { message: string; status: number } {
  if (message.includes("ADMIN_REQUIRED")) {
    return { message: "هذا الإجراء للمشرفين فقط.", status: 403 };
  }
  if (message.includes("ORDER_NOT_FOUND")) {
    return { message: "الطلب غير موجود.", status: 404 };
  }
  if (message.includes("PAYMENT_NOT_CONFIRMED")) {
    return {
      message: "أكد استلام التحويل الأول قبل بدء تجهيز الطلب.",
      status: 409,
    };
  }
  if (message.includes("PAYMENT_REFUNDED")) {
    return {
      message: "تم رد مبلغ الطلب؛ مش ممكن تغيير الحالة إلا للإلغاء.",
      status: 409,
    };
  }
  if (message.includes("INVALID_ORDER_STATUS")) {
    return { message: "حالة الطلب غير صالحة.", status: 400 };
  }
  return { message: "تعذر تحديث حالة الطلب. حاول مرة أخرى.", status: 400 };
}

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

  const { data, error } = await auth.supabase.rpc("admin_update_order_status", {
    p_order_id: id,
    p_status: parsed.data.status,
  });

  if (error) {
    const mapped = mapStatusError(error.message);
    return jsonError(mapped.message, mapped.status);
  }

  const result = data as { orderId?: string; status?: string } | null;
  if (!result?.status) {
    return jsonError("تعذر تحديث حالة الطلب. حاول مرة أخرى.", 500);
  }

  return jsonOk({ order: { id, status: result.status } });
}
