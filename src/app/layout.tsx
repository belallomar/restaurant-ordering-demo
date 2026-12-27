import type { Metadata, Viewport } from "next";
import { CartProvider } from "@/components/cart/cart-provider";
import { siteUrl } from "@/lib/site";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "مسلم | برجر ودجاج وسي فود",
    template: "%s | مسلم",
  },
  description:
    "اطلب أونلاين من منيو مطعم مسلم: برجر، دجاج، لحوم، سي فود، وجبات أطفال وحلويات. تجربة طلب عربية بسيطة مع دفع يدوي عبر InstaPay وتأكيد من المطعم.",
  applicationName: "مسلم",
  keywords: ["مطعم مسلم", "برجر", "دجاج", "سي فود", "طلب أونلاين", "منيو"],
  openGraph: {
    title: "مسلم | منيو وطلب أونلاين",
    description:
      "منيو مسلم كامل أونلاين. اطلب برجر، دجاج، لحوم وسي فود من مطعم مسلم.",
    type: "website",
    locale: "ar_EG",
    images: [
      {
        url: "/images/restaurant/01-storefront.jpg",
        width: 684,
        height: 795,
        alt: "واجهة مطعم مسلم",
      },
    ],
  },
  icons: {
    icon: "/icon.svg",
  },
};

export const viewport: Viewport = {
  themeColor: "#f26522",
  colorScheme: "light",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ar" dir="rtl">
      <body className="min-h-dvh bg-cream">
        <CartProvider>{children}</CartProvider>
      </body>
    </html>
  );
}
