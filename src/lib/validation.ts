import { z } from "zod";
import { MAX_LINE_QUANTITY, ORDER_STATUSES } from "@/lib/order-config";

export const SLUG_PATTERN = /^[\p{L}\p{N}]+(?:-[\p{L}\p{N}]+)*$/u;

export const checkoutItemSchema = z.object({
  productSlug: z
    .string()
    .trim()
    .min(1, "المنتج غير صالح.")
    .max(120, "المنتج غير صالح.")
    .regex(SLUG_PATTERN, "المنتج غير صالح."),
  variantSlug: z
    .enum(["medium", "large", "xl"], {
      message: "حجم المنتج غير صالح.",
    })
    .optional(),
  quantity: z
    .number()
    .int("الكمية يجب أن تكون رقمًا صحيحًا.")
    .min(1, "الحد الأدنى للكمية هو ١.")
    .max(MAX_LINE_QUANTITY, `الحد الأقصى للكمية هو ${MAX_LINE_QUANTITY}.`),
});

const checkoutItemsSchema = z
  .array(checkoutItemSchema)
  .min(1, "السلة فارغة.")
  .max(30, "عدد الأصناف كبير جدًا.");

const orderTypeSchema = z.enum(["delivery", "pickup"], {
  message: "طريقة الاستلام غير صالحة.",
});

export const checkoutSchema = z
  .object({
    items: checkoutItemsSchema,
    customerName: z
      .string()
      .trim()
      .min(3, "اكتب الاسم بالكامل.")
      .max(80, "الاسم طويل جدًا."),
    phone: z
      .string()
      .trim()
      .min(8, "رقم الهاتف غير صالح.")
      .max(16, "رقم الهاتف غير صالح.")
      .regex(/^\+?[0-9\s-]{8,16}$/, "رقم الهاتف غير صالح."),
    address: z.string().trim().max(250, "العنوان طويل جدًا.").optional(),
    notes: z.string().trim().max(500, "الملاحظات طويلة جدًا.").optional(),
    orderType: orderTypeSchema,
  })
  .superRefine((value, ctx) => {
    if (
      value.orderType === "delivery" &&
      (!value.address || value.address.length < 10)
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["address"],
        message: "اكتب عنوان التوصيل بالتفصيل.",
      });
    }
  });

export const orderStatusSchema = z.object({
  status: z.enum(ORDER_STATUSES, { message: "حالة الطلب غير صالحة." }),
});

/** Customer-submitted InstaPay transfer details for manual verification. */
export const manualPaymentSubmissionSchema = z.object({
  senderName: z
    .string()
    .trim()
    .min(2, "اكتب اسم المُحوِّل كما هو في InstaPay.")
    .max(80, "اسم المُحوِّل طويل جدًا."),
  reference: z
    .string()
    .trim()
    .min(4, "رقم أو مرجع العملية قصير جدًا.")
    .max(100, "رقم أو مرجع العملية طويل جدًا."),
  note: z.string().trim().max(300, "الملاحظة طويلة جدًا.").optional(),
});

/** Admin review of a manual transfer: approve, reject, or mark refunded. */
export const manualPaymentReviewSchema = z
  .object({
    action: z.enum(["approve", "reject", "refund"], {
      message: "إجراء الدفع غير صالح.",
    }),
    submissionId: z.uuid("بيانات التحويل غير صالحة.").optional(),
    note: z.string().trim().max(300, "الملاحظة طويلة جدًا.").optional(),
  })
  .superRefine((value, ctx) => {
    if (
      value.action !== "refund" &&
      !value.submissionId
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["submissionId"],
        message: "بيانات التحويل غير صالحة.",
      });
    }
    if (value.action === "reject" && (!value.note || value.note.length < 3)) {
      ctx.addIssue({
        code: "custom",
        path: ["note"],
        message: "اكتب سبب رفض التحويل للعميل.",
      });
    }
  });

export const categoryInputSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "اسم القسم قصير جدًا.")
    .max(60, "اسم القسم طويل جدًا."),
  slug: z
    .string()
    .trim()
    .min(2, "الرابط قصير جدًا.")
    .max(80, "الرابط طويل جدًا.")
    .regex(SLUG_PATTERN, "استخدم حروفًا وأرقامًا وشرطات فقط."),
  description: z.string().trim().max(300, "الوصف طويل جدًا.").optional(),
  imagePath: z
    .string()
    .trim()
    .max(200)
    .optional()
    .refine(
      (value) => !value || value.startsWith("/images/"),
      "مسار الصورة غير صالح.",
    ),
  sortOrder: z.number().int().min(0).max(999),
  isActive: z.boolean(),
});

export const productVariantInputSchema = z.object({
  slug: z.enum(["medium", "large", "xl"], {
    message: "حجم المنتج غير صالح.",
  }),
  price: z
    .number()
    .int("السعر غير صالح.")
    .min(0, "السعر غير صالح.")
    .max(1_000_000, "السعر كبير جدًا."),
});

export const productInputSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "اسم المنتج قصير جدًا.")
    .max(80, "اسم المنتج طويل جدًا."),
  slug: z
    .string()
    .trim()
    .min(2, "الرابط قصير جدًا.")
    .max(120, "الرابط طويل جدًا.")
    .regex(SLUG_PATTERN, "استخدم حروفًا وأرقامًا وشرطات فقط."),
  description: z.string().trim().max(500, "الوصف طويل جدًا.").optional(),
  categoryId: z.uuid("القسم غير صالح."),
  basePrice: z
    .number()
    .int("السعر غير صالح.")
    .min(0, "السعر غير صالح.")
    .max(1_000_000, "السعر كبير جدًا."),
  variants: z
    .array(productVariantInputSchema)
    .max(3, "عدد الأحجام كبير جدًا.")
    .default([]),
  isActive: z.boolean(),
  isFeatured: z.boolean(),
});

export type CheckoutInput = z.infer<typeof checkoutSchema>;
export type ProductInput = z.infer<typeof productInputSchema>;
export type CategoryInput = z.infer<typeof categoryInputSchema>;
