import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "مسلم | برجر ودجاج وسي فود",
    short_name: "مسلم",
    description:
      "منيو مطعم مسلم وطلب أونلاين: برجر، دجاج، لحوم، سي فود، وجبات أطفال وحلويات. الدفع كاش عند الاستلام أو التوصيل.",
    start_url: "/",
    display: "standalone",
    background_color: "#fff8ec",
    theme_color: "#052e1f",
    lang: "ar",
    dir: "rtl",
    icons: [
      {
        src: "/icon.svg",
        type: "image/svg+xml",
        sizes: "any",
      },
    ],
  };
}
