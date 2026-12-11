import type { Settings } from "@/lib/types";
import { SiteFooter, WhatsAppBubble } from "./site-footer";
import { SiteHeader } from "./site-header";

/** Header, footer and page width for the inner public pages. */
export function PageShell({ settings, children, bubble = false }: { settings: Settings; children: React.ReactNode; bubble?: boolean }) {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto min-h-[70vh] max-w-7xl px-5 pb-24 pt-32 sm:px-8">{children}</main>
      <SiteFooter settings={settings} />
      {bubble ? <WhatsAppBubble number={settings.whatsapp} /> : null}
    </>
  );
}
