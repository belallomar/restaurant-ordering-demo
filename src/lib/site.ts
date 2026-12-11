export const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL?.trim() || "https://mouslim.example.com"
).replace(/\/+$/, "");

export const siteName = "مسلم";
