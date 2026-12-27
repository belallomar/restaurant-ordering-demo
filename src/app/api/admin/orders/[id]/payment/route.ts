import { z } from "zod";
import { authorizeAdmin, jsonError, jsonOk } from "@/lib/api-auth";
import { manualPaymentReviewSchema } from "@/lib/validation";

const idSchema = z.uuid();

function mapReviewError(message: string): { message: string; status: number } {
  if (message.includes("ADMIN_REQUIRED")) {
    return { message: "هذا الإجراء للمشرفين فقط.", status: 403 };
  }
  if (message.includes("ORDER_NOT_FOUND")) {
    return { message: "الطلب غير موجود.", status: 404 };
  }
  if (message.includes("SUBMISSION_NOT_FOUND")) {
    return {
      message: "بيانات التحويل مش موجودة أو اتغيرت. حدّث الصفحة وجرب تاني.",
      status: 409,
    };
  }
  if (message.includes("PAYMENT_NOT_UNDER_REVIEW")) {
    return {
      message: "الطلب مش بانتظار مراجعة تحويل. حدّث الصفحة.",
      status: 409,
    };
  }
  if (message.includes("PAYMENT_NOT_CONFIRMED")) {
    return { message: "الطلب مش مؤكد الدفع.", status: 409 };
  }
  if (message.includes("REVIEW_NOTE_REQUIRED")) {
    return { message: "اكتب سبب رفض التحويل للعميل.", status: 400 };
  }
  if (message.includes("INVALID_NOTE")) {
    return { message: "الملاحظة طويلة جدًا.", status: 400 };
  }
  if (message.includes("INVALID_PAYMENT_ACTION")) {
    return { message: "إجراء الدفع غير صالح.", status: 400 };
  }
  return { message: "تعذر تحديث حالة الدفع. حاول مرة أخرى.", status: 400 };
}

export async function POST(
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
    return jsonError("بيانات مراجعة الدفع غير صالحة.", 400);
  }

  const parsed = manualPaymentReviewSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError(
      parsed.error.issues[0]?.message ?? "بيانات مراجعة الدفع غير صالحة.",
      400,
    );
  }

  const input = parsed.data;
  const { data, error } = await auth.supabase.rpc(
    "admin_review_manual_payment",
    {
      p_order_id: id,
      p_submission_id: input.submissionId ?? null,
      p_action: input.action,
      p_note: input.note || null,
    },
  );

  if (error) {
    const mapped = mapReviewError(error.message);
    return jsonError(mapped.message, mapped.status);
  }

  return jsonOk({ payment: data });
}
