import { authorizeUser, jsonError, jsonOk } from "@/lib/api-auth";
import { checkoutSchema } from "@/lib/validation";

type PlaceOrderResult = {
  orderId: string;
  orderNumber: string;
  subtotal: number;
  deliveryFee: number;
  total: number;
};

function mapOrderError(message: string): string {
  if (message.includes("PRODUCT_NOT_FOUND")) {
    return "أحد المنتجات في السلة لم يعد متاحًا. راجع السلة من جديد.";
  }
  if (message.includes("VARIANT_NOT_FOUND")) {
    return "حجم أحد المنتجات لم يعد متاحًا. افتح المنتج واختار الحجم من جديد.";
  }
  if (message.includes("VARIANT_REQUIRED")) {
    return "لازم تختار حجم لكل منتج في السلة.";
  }
  if (message.includes("INVALID_ADDRESS")) {
    return "عنوان التوصيل غير صالح.";
  }
  if (message.includes("INVALID_PHONE")) {
    return "رقم الهاتف غير صالح.";
  }
  if (message.includes("INVALID_NAME")) {
    return "الاسم غير صالح.";
  }
  if (message.includes("INVALID_ITEMS")) {
    return "بيانات السلة غير صالحة.";
  }
  if (message.includes("INVALID_ORDER_TYPE")) {
    return "طريقة الاستلام غير صالحة.";
  }
  if (message.includes("AUTH_REQUIRED")) {
    return "سجّل الدخول أولًا.";
  }
  return "تعذر إنشاء الطلب. راجع البيانات وحاول مرة أخرى.";
}

export async function POST(request: Request) {
  const auth = await authorizeUser();
  if (!auth.ok) return auth.response;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonError("بيانات الطلب غير صالحة.", 400);
  }

  const parsed = checkoutSchema.safeParse(body);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0]?.message;
    return jsonError(firstIssue ?? "بيانات الطلب غير صالحة.", 400);
  }

  const input = parsed.data;
  const rpcItems = input.items.map((item) => ({
    productSlug: item.productSlug,
    ...(item.variantSlug ? { variantSlug: item.variantSlug } : {}),
    quantity: item.quantity,
  }));

  const { data, error } = await auth.supabase.rpc("place_order", {
    p_items: rpcItems,
    p_customer_name: input.customerName,
    p_phone: input.phone,
    p_address:
      input.orderType === "delivery" ? (input.address ?? null) : null,
    p_notes: input.notes || null,
    p_order_type: input.orderType,
  });

  if (error) {
    const status = error.message.includes("AUTH_REQUIRED") ? 401 : 400;
    return jsonError(mapOrderError(error.message), status);
  }

  const order = data as unknown as PlaceOrderResult | null;
  if (!order?.orderId || !order.orderNumber) {
    return jsonError("تعذر إنشاء الطلب. حاول مرة أخرى.", 500);
  }

  return jsonOk(
    {
      order: {
        id: order.orderId,
        orderNumber: order.orderNumber,
        subtotal: order.subtotal,
        deliveryFee: order.deliveryFee,
        total: order.total,
        // The order starts unpaid; the customer transfers via InstaPay and
        // staff confirm the payment manually in the admin dashboard.
        paymentStatus: "unpaid",
      },
    },
    201,
  );
}
