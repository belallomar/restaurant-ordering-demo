import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

export default function SiteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <a
        href="#main-content"
        className="fixed right-4 top-4 z-[60] -translate-y-24 rounded-full bg-forest-950 px-5 py-3 text-sm font-bold text-white transition focus:translate-y-0"
      >
        تخطَّ إلى المحتوى
      </a>
      <SiteHeader />
      <main id="main-content">{children}</main>
      <SiteFooter />
    </>
  );
}
