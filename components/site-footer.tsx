"use client";

import Link from "next/link";
import { MapPin, Phone } from "lucide-react";
import type { Settings } from "@/lib/types";
import { InstagramIcon, LinktreeIcon, TikTokIcon, WhatsAppIcon } from "./brand-icons";
import { useLocale } from "./locale-provider";
import { Wordmark } from "./wordmark";

export function SocialLinks({ settings, className = "" }: { settings: Settings; className?: string }) {
  const items = [
    { href: settings.instagram, label: "Instagram", Icon: InstagramIcon },
    { href: settings.tiktok, label: "TikTok", Icon: TikTokIcon },
    { href: settings.whatsapp ? `https://wa.me/${settings.whatsapp}` : "", label: "WhatsApp", Icon: WhatsAppIcon },
    { href: settings.linktree, label: "Linktree", Icon: LinktreeIcon },
  ].filter((item) => item.href);
  return (
    <div className={`flex items-center gap-3 ${className}`}>
      {items.map(({ href, label, Icon }) => (
        <a
          key={label}
          href={href}
          target="_blank"
          rel="noreferrer"
          aria-label={label}
          className="flex size-10 items-center justify-center rounded-full border border-current/25 transition hover:border-current hover:bg-current/5"
        >
          <Icon className="size-[18px]" />
        </a>
      ))}
    </div>
  );
}

export function SiteFooter({ settings }: { settings: Settings }) {
  const { t, p } = useLocale();
  return (
    <footer className="bg-night text-white">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 py-16 sm:px-8 md:grid-cols-3">
        <div>
          <Wordmark size="md" />
          <p className="mt-6 max-w-xs text-sm text-white/60">{p(settings.tagline)}</p>
        </div>
        <div className="space-y-3 text-sm text-white/75">
          {settings.phone ? (
            <a href={`tel:${settings.phone.replace(/\s/g, "")}`} className="flex items-center gap-3 hover:text-white">
              <Phone className="size-4" strokeWidth={1.5} />
              <span dir="ltr">{settings.phone}</span>
            </a>
          ) : null}
          {settings.mapsUrl ? (
            <a href={settings.mapsUrl} target="_blank" rel="noreferrer" className="flex items-center gap-3 hover:text-white">
              <MapPin className="size-4" strokeWidth={1.5} />
              <span>{p(settings.address) || t("openMap")}</span>
            </a>
          ) : null}
          <Link href="/visit" className="block pt-2 underline-offset-4 hover:text-white hover:underline">
            {t("visitVenue")}
          </Link>
          <Link href="/booking" className="block underline-offset-4 hover:text-white hover:underline">
            {t("navMyBooking")}
          </Link>
        </div>
        <div className="md:justify-self-end">
          <p className="tracking-caps mb-4 text-[11px] uppercase text-white/50">{t("followUs")}</p>
          <SocialLinks settings={settings} />
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-5 py-6 text-xs text-white/40 sm:px-8">
          <span suppressHydrationWarning>
            © {new Date().getFullYear()} {settings.venueName}. {t("rights")}
          </span>
          <Link href="/admin" className="hover:text-white/70">
            {t("teamLogin")}
          </Link>
        </div>
      </div>
    </footer>
  );
}

/** Round WhatsApp button that stays in the corner on public pages. */
export function WhatsAppBubble({ number }: { number: string }) {
  if (!number) {
    return null;
  }
  return (
    <a
      href={`https://wa.me/${number}`}
      target="_blank"
      rel="noreferrer"
      aria-label="WhatsApp"
      className="fixed bottom-5 end-5 z-30 flex size-14 items-center justify-center rounded-full bg-ink text-white shadow-xl shadow-black/20 transition hover:scale-105"
    >
      <WhatsAppIcon className="size-7" />
    </a>
  );
}
