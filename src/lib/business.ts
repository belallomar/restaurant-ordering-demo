import { facebookImages, type LocalImage } from "@/lib/images";

export const facebookUrl = "https://www.facebook.com/MouslimSandwich";
export const facebookPageName = "مسلم - سندوتش بضمير";

export function telHref(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  if (digits.startsWith("00")) {
    return `tel:+${digits.slice(2)}`;
  }
  if (digits.startsWith("0")) {
    return `tel:+20${digits.slice(1)}`;
  }
  return `tel:+${digits}`;
}

/**
 * Verified from the restaurant's public Facebook page
 * (https://www.facebook.com/MouslimSandwich) while preparing the site.
 */
export const businessContact = {
  address: "91 شارع خالد بن الوليد، الإسكندرية، مصر، 00203",
  addressShort: "91 شارع خالد بن الوليد، الإسكندرية",
  phoneDisplay: "011 18720002",
  phoneNote: "نفس الرقم موجود ضمن أرقام فرع سيدي بشر في منشورات الصفحة.",
  email: "mouslimgroup@gmail.com",
  mapUrl: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    "31.2162895,30.0128899",
  )}`,
  deliveryHours: "من 10:30 صباحًا حتى 3:30 صباحًا",
  deliveryHoursShort: "10:30 ص–3:30 ص",
  deliveryHoursNote:
    "مواعيد خدمة التوصيل المعلنة في منشورات الصفحة؛ مش مواعيد الصالة.",
  serviceArea: "الإسكندرية، محافظة الإسكندرية، مصر",
  category: "مطاعم وجبات سريعة",
  services: "الاستلام من الفرع",
  priceRange: "££",
  facebookUrl,
  facebookPageName,
} as const;

export type Branch = {
  name: string;
  phones: string[];
  note?: string;
};

export const branches: Branch[] = [
  {
    name: "سموحة",
    phones: ["034207076", "01120008009"],
  },
  {
    name: "سيدي بشر",
    phones: ["035714525", "035714733", "01118720002"],
    note: "فيه Kids Area أُعلن عنها على الصفحة لفرع سيدي بشر.",
  },
  {
    name: "العجمي",
    phones: ["01114445107", "01200441184", "033091506"],
    note: "ملاحظة الصفحة: إدارة مسلم غير مسؤولة عن التعامل مع فرع العجمي.",
  },
  {
    name: "محطة الرمل",
    phones: ["01145900088", "01200040809", "034808009"],
  },
  {
    name: "دمنهور",
    phones: ["0453229077", "01007040805"],
  },
];

export type FacebookPromo = {
  key: string;
  title: string;
  price: string;
  image: LocalImage;
};

export const facebookPromos: FacebookPromo[] = [
  {
    key: "shanghai",
    title: "سندوتش شنجهاي",
    price: "كبير 40 جنيه • أوي الكبير 55 جنيه",
    image: facebookImages.promoShanghai,
  },
  {
    key: "big-show",
    title: "سندوتش بيج شو",
    price: "40 جنيه",
    image: facebookImages.promoBigShow,
  },
  {
    key: "iskandar",
    title: "سندوتش اسكندر",
    price: "كبير 39 جنيه • أوي الكبير 52 جنيه",
    image: facebookImages.promoIskandar,
  },
  {
    key: "seafood-tahina",
    title: "سندوتش سي فود بالطحينة",
    price: "كبير 63 جنيه • أوي الكبير 85 جنيه",
    image: facebookImages.promoSeafoodTahina,
  },
  {
    key: "cotto-fromage",
    title: "سندوتش كوتلو فورماج",
    price: "كبير 35 جنيه • أوي الكبير 50 جنيه",
    image: facebookImages.promoCottoFromage,
  },
];

export const facebookPromosNote =
  "الصور والأسعار دي من منشورات صفحة مسلم الرسمية على فيسبوك. العروض دي مش ضمن المنيو الأونلاين، فاسأل الفرع عن التوفر والسعر الحالي.";

export const businessSourceNote =
  "بيانات العنوان والتواصل والفروع متأخدة من صفحة مسلم الرسمية على فيسبوك وقت تجهيز الموقع؛ أي تعديل من المطعم ممكن يكون أحدث.";
