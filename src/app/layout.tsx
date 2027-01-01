import type { Metadata, Viewport } from "next";
import { CartProvider } from "@/components/cart/cart-provider";
import { facebookImages } from "@/lib/images";
import { siteUrl } from "@/lib/site";
import "./globals.css";

const socialImage = {
  url: facebookImages.cover.src,
  width: facebookImages.cover.width,
  height: facebookImages.cover.height,
  alt: "ساندوتش دجاج مقرمش من مسلم",
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "مسلم | برجر ودجاج وسي فود",
    template: "%s | مسلم",
  },
  description:
    "اطلب أونلاين من منيو مطعم مسلم: برجر، دجاج، لحوم، سي فود، وجبات أطفال وحلويات. تجربة طلب عربية بسيطة والدفع كاش عند الاستلام أو التوصيل.",
  applicationName: "مسلم",
  keywords: ["مطعم مسلم", "برجر", "دجاج", "سي فود", "طلب أونلاين", "منيو"],
  manifest: "/manifest.webmanifest",
  openGraph: {
    title: "مسلم | منيو وطلب أونلاين",
    description:
      "منيو مسلم كامل أونلاين. اطلب برجر، دجاج، لحوم وسي فود من مطعم مسلم.",
    type: "website",
    siteName: "مسلم",
    locale: "ar_EG",
    images: [socialImage],
  },
  twitter: {
    card: "summary_large_image",
    title: "مسلم | منيو وطلب أونلاين",
    description:
      "منيو مسلم كامل أونلاين. اطلب برجر، دجاج، لحوم وسي فود من مطعم مسلم.",
    images: [socialImage],
  },
  icons: {
    icon: "/icon.svg",
  },
};

export const viewport: Viewport = {
  themeColor: "#052e1f",
  colorScheme: "light",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ar" dir="rtl">
      <body className="min-h-dvh bg-bg text-fg">
        <CartProvider>{children}</CartProvider>
      </body>
    </html>
  );
}
