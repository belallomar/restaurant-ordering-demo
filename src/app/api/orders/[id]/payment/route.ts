import { z } from "zod";
import { authorizeUser, jsonError, jsonOk } from "@/lib/api-auth";
import { manualPaymentSubmissionSchema } from "@/lib/validation";

const idSchema = z.uuid();

function mapSubmitError(message: string): { message: string; status: number } {
  if (message.includes("AUTH_REQUIRED")) {
    return { message: "سجّل الدخول أولًا.", status: 401 };
  }
  if (message.includes("ORDER_NOT_FOUND")) {
    return { message: "الطلب غير موجود.", status: 404 };
  }
  if (message.includes("ORDER_CANCELLED")) {
    return { message: "الطلب ملغي، مش ممكن نستقبل بيانات تحويل جديدة.", status: 409 };
  }
  if (message.includes("PAYMENT_UNDER_REVIEW")) {
    return {
      message: "بيانات التحويل مستلمة وبانتظار مراجعة المطعم.",
      status: 409,
    };
  }
  if (message.includes("PAYMENT_ALREADY_CONFIRMED")) {
    return { message: "الدفع اتأكد بالفعل.", status: 409 };
  }
  if (message.includes("PAYMENT_REFUNDED")) {
    return { message: "تم رد مبلغ الطلب.", status: 409 };
  }
  if (message.includes("INVALID_SENDER_NAME")) {
    return {
      message: "اكتب اسم المُحوِّل كما هو في InstaPay (حرفين على الأقل).",
      status: 400,
    };
  }
  if (message.includes("INVALID_REFERENCE")) {
    return {
      message: "رقم أو مرجع العملية لازم يكون من ٤ لـ ١٠٠ حرف.",
      status: 400,
    };
  }
  if (message.includes("INVALID_NOTE")) {
    return { message: "الملاحظة طويلة جدًا.", status: 400 };
  }
  return { message: "تعذر إرسال بيانات التحويل. حاول مرة أخرى.", status: 400 };
}

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await authorizeUser();
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  if (!idSchema.safeParse(id).success) {
    return jsonError("معرّف الطلب غير صالح.", 400);
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonError("بيانات التحويل غير صالحة.", 400);
  }

  const parsed = manualPaymentSubmissionSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError(
      parsed.error.issues[0]?.message ?? "بيانات التحويل غير صالحة.",
      400,
    );
  }

  const input = parsed.data;
  const { data, error } = await auth.supabase.rpc("submit_manual_payment", {
    p_order_id: id,
    p_sender_name: input.senderName,
    p_reference: input.reference,
    p_note: input.note || null,
  });

  if (error) {
    const mapped = mapSubmitError(error.message);
    return jsonError(mapped.message, mapped.status);
  }

  return jsonOk({ payment: data ?? { paymentStatus: "payment_review" } });
}
