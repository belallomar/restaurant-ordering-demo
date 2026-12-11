import { authorizeAdmin, jsonError, jsonOk } from "@/lib/api-auth";
import { saveProduct } from "@/lib/admin/product-save";
import { productInputSchema } from "@/lib/validation";

export async function POST(request: Request) {
  const auth = await authorizeAdmin();
  if (!auth.ok) return auth.response;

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

  const result = await saveProduct(auth.supabase, null, parsed.data);
  if (!result.ok) {
    return jsonError(result.message, 400);
  }

  return jsonOk({ product: { id: result.id } }, 201);
}
