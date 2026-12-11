import type { Metadata, Viewport } from "next";
import { Montserrat, Noto_Naskh_Arabic, Playfair_Display, IBM_Plex_Sans_Arabic } from "next/font/google";
import { LocaleProvider } from "@/components/locale-provider";
import { getLocale } from "@/lib/locale";
import { readData } from "@/lib/store";
import { pick } from "@/lib/i18n";
import "./globals.css";

const playfair = Playfair_Display({ subsets: ["latin"], variable: "--font-playfair", display: "swap" });
const montserrat = Montserrat({ subsets: ["latin"], variable: "--font-montserrat", display: "swap" });
const naskh = Noto_Naskh_Arabic({ subsets: ["arabic"], variable: "--font-arabic-display", display: "swap" });
const plexArabic = IBM_Plex_Sans_Arabic({ subsets: ["arabic"], weight: ["300", "400", "500", "600"], variable: "--font-arabic-sans", display: "swap" });

export async function generateMetadata(): Promise<Metadata> {
  const { settings } = await readData();
  const locale = await getLocale();
  return {
    metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || process.env.RENDER_EXTERNAL_URL || "http://localhost:3000"),
    title: { default: `${settings.venueName} · ${pick(settings.tagline, locale)}`, template: `%s · ${settings.venueName}` },
    description: pick(settings.heroSubtitle, locale),
    openGraph: { title: settings.venueName, description: pick(settings.heroSubtitle, locale), type: "website" },
  };
}

export const viewport: Viewport = {
  themeColor: "#0d0d0d",
  width: "device-width",
  initialScale: 1,
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const locale = await getLocale();
  return (
    <html
      lang={locale}
      dir={locale === "ar" ? "rtl" : "ltr"}
      className={`${playfair.variable} ${montserrat.variable} ${naskh.variable} ${plexArabic.variable} h-full antialiased`}
    >
      <body className="min-h-full font-sans text-[15px] leading-relaxed">
        <LocaleProvider locale={locale}>{children}</LocaleProvider>
      </body>
    </html>
  );
}
