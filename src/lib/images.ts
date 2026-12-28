export type LocalImage = {
  src: string;
  width: number;
  height: number;
  alt: string;
};

export const menuScans: LocalImage[] = [
  {
    src: "/images/menu/01-burgers.jpg",
    width: 650,
    height: 703,
    alt: "صفحة البرجر من منيو مسلم",
  },
  {
    src: "/images/menu/02-chicken.jpg",
    width: 650,
    height: 1409,
    alt: "صفحة الدجاج من منيو مسلم",
  },
  {
    src: "/images/menu/03-meat.jpg",
    width: 650,
    height: 445,
    alt: "صفحة اللحوم من منيو مسلم",
  },
  {
    src: "/images/menu/04-liver.png",
    width: 650,
    height: 269,
    alt: "صفحة الكبدة من منيو مسلم",
  },
  {
    src: "/images/menu/05-fish.jpg",
    width: 650,
    height: 1254,
    alt: "صفحة الأسماك من منيو مسلم",
  },
  {
    src: "/images/menu/06-mixes.png",
    width: 650,
    height: 325,
    alt: "صفحة الميكسات من منيو مسلم",
  },
  {
    src: "/images/menu/07-mouslim-meals.png",
    width: 650,
    height: 323,
    alt: "صفحة وجبات مسلم",
  },
  {
    src: "/images/menu/08-quarter-kilo.png",
    width: 650,
    height: 359,
    alt: "صفحة وجبات الربع كيلو من منيو مسلم",
  },
  {
    src: "/images/menu/09-kids-meals.png",
    width: 498,
    height: 192,
    alt: "صفحة وجبات الأطفال من منيو مسلم",
  },
  {
    src: "/images/menu/10-sides.jpg",
    width: 650,
    height: 726,
    alt: "صفحة الطلبات الجانبية من منيو مسلم",
  },
  {
    src: "/images/menu/11-combo-desserts.png",
    width: 650,
    height: 464,
    alt: "صفحة الكومبو والحلويات من منيو مسلم",
  },
];

export const menuScanTitles = [
  "برجر",
  "دجاج",
  "لحوم",
  "كبدة",
  "أسماك",
  "ميكسات",
  "وجبات مسلم",
  "وجبات الربع",
  "وجبات أطفال",
  "جانبية",
  "كومبو وحلويات",
];

export const restaurantImages = {
  storefront: {
    src: "/images/restaurant/01-storefront.jpg",
    width: 684,
    height: 795,
    alt: "واجهة فرع مطعم مسلم",
  },
  interior: {
    src: "/images/restaurant/02-interior-dining.jpg",
    width: 1217,
    height: 790,
    alt: "صالة مطعم مسلم من الداخل",
  },
  tray: {
    src: "/images/restaurant/03-food-tray.jpg",
    width: 685,
    height: 651,
    alt: "صينية طلبات مسلم مع البطاطس والسندوتشات",
  },
  kidsArea: {
    src: "/images/restaurant/04-kids-area.jpg",
    width: 677,
    height: 635,
    alt: "منطقة ألعاب الأطفال داخل مطعم مسلم",
  },
  brickDining: {
    src: "/images/restaurant/05-brick-dining.jpg",
    width: 678,
    height: 795,
    alt: "جلسات مطعم مسلم بجدار طوب",
  },
} satisfies Record<string, LocalImage>;

export const restaurantImageList = Object.values(restaurantImages);

export const facebookImages = {
  cover: {
    src: "/images/facebook/cover-sandwich.jpg",
    width: 960,
    height: 421,
    alt: "ساندوتش دجاج مقرمش من مسلم بالخس والتركي — صورة غلاف الصفحة الرسمية على فيسبوك",
  },
  promoShanghai: {
    src: "/images/facebook/promo-shanghai.jpg",
    width: 960,
    height: 960,
    alt: "سندوتش شنجهاي من صفحة مسلم على فيسبوك — كبير 40 جنيه وأوي الكبير 55 جنيه",
  },
  promoBigShow: {
    src: "/images/facebook/promo-big-show.jpg",
    width: 960,
    height: 960,
    alt: "سندوتش بيج شو من صفحة مسلم على فيسبوك — 40 جنيه",
  },
  promoIskandar: {
    src: "/images/facebook/promo-iskandar.jpg",
    width: 960,
    height: 960,
    alt: "سندوتش اسكندر من صفحة مسلم على فيسبوك — كبير 39 جنيه وأوي الكبير 52 جنيه",
  },
  promoSeafoodTahina: {
    src: "/images/facebook/promo-seafood-tahina.jpg",
    width: 960,
    height: 960,
    alt: "سندوتش سي فود بالطحينة من صفحة مسلم على فيسبوك — كبير 63 جنيه وأوي الكبير 85 جنيه",
  },
  promoCottoFromage: {
    src: "/images/facebook/promo-cotto-fromage.jpg",
    width: 960,
    height: 960,
    alt: "سندوتش كوتلو فورماج من صفحة مسلم على فيسبوك — كبير 35 جنيه وأوي الكبير 50 جنيه",
  },
} satisfies Record<string, LocalImage>;

export const facebookImageList = Object.values(facebookImages);

const imageSizes = new Map<string, { width: number; height: number }>(
  [...menuScans, ...restaurantImageList, ...facebookImageList].map((image) => [
    image.src,
    { width: image.width, height: image.height },
  ]),
);

export function getLocalImageSize(src: string) {
  return imageSizes.get(src) ?? { width: 1200, height: 800 };
}
