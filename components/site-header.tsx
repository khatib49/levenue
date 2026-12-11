"use client";

import Link from "next/link";
import { Globe, Menu, X } from "lucide-react";
import { useEffect, useState } from "react";
import { useLocale } from "./locale-provider";
import { Wordmark } from "./wordmark";

/** Top bar. Over the dark hero it starts transparent and turns white once the page scrolls. */
export function SiteHeader({ overlay = false }: { overlay?: boolean }) {
  const { t, toggle } = useLocale();
  const [scrolled, setScrolled] = useState(!overlay);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!overlay) {
      return;
    }
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [overlay]);

  const solid = scrolled || open;
  const links = [
    { href: "/#spaces", label: t("navSpaces") },
    { href: "/#packages", label: t("navPackages") },
    { href: "/#gallery", label: t("navGallery") },
    { href: "/#faq", label: t("navFaq") },
    { href: "/#contact", label: t("navContact") },
    { href: "/booking", label: t("navMyBooking") },
  ];

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-colors duration-500 ${solid ? "border-b border-line bg-paper/90 text-ink backdrop-blur-md" : "text-white"}`}
    >
      <div className="mx-auto flex h-18 max-w-7xl items-center justify-between gap-6 px-5 sm:px-8">
        <Link href="/" aria-label="Le Venue" onClick={() => setOpen(false)}>
          <Wordmark size="sm" />
        </Link>
        <nav className="hidden items-center gap-8 lg:flex">
          {links.map((link) => (
            <Link key={link.href} href={link.href} className="tracking-caps text-[11px] font-medium uppercase opacity-80 transition hover:opacity-100">
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggle}
            className="flex items-center gap-1.5 rounded-full px-3 py-2 text-xs font-medium opacity-80 transition hover:opacity-100"
            aria-label="Change language"
          >
            <Globe className="size-4" strokeWidth={1.5} />
            <span>{t("language")}</span>
          </button>
          <Link
            href="/book"
            className={`tracking-caps hidden rounded-full px-5 py-2.5 text-[11px] font-semibold uppercase transition sm:inline-flex ${solid ? "bg-ink text-paper hover:bg-graphite" : "bg-white text-ink hover:bg-white/85"}`}
          >
            {t("bookShort")}
          </Link>
          <button type="button" className="p-2 lg:hidden" onClick={() => setOpen((value) => !value)} aria-label="Menu" aria-expanded={open}>
            {open ? <X className="size-6" strokeWidth={1.4} /> : <Menu className="size-6" strokeWidth={1.4} />}
          </button>
        </div>
      </div>
      {open ? (
        <nav className="animate-fade border-t border-line bg-paper px-5 pb-8 pt-4 lg:hidden">
          {links.map((link) => (
            <Link key={link.href} href={link.href} onClick={() => setOpen(false)} className="block border-b border-line py-4 font-display text-2xl">
              {link.label}
            </Link>
          ))}
          <Link href="/book" onClick={() => setOpen(false)} className="tracking-caps mt-6 flex justify-center rounded-full bg-ink py-4 text-xs font-semibold uppercase text-paper">
            {t("bookNow")}
          </Link>
        </nav>
      ) : null}
    </header>
  );
}
