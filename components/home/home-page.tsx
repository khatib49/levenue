"use client";

/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { ArrowRight, CalendarDays, Check, ChevronDown, Clock, MapPin, Phone, Star, Users, X } from "lucide-react";
import { useMemo, useState } from "react";
import { formatMoney } from "@/lib/i18n";
import type { PublicData, Space } from "@/lib/types";
import { WhatsAppIcon } from "../brand-icons";
import { EventIcon } from "../event-icon";
import { Frame } from "../frame";
import { useLocale } from "../locale-provider";
import { SiteFooter, SocialLinks, WhatsAppBubble } from "../site-footer";
import { SiteHeader } from "../site-header";
import { Wordmark } from "../wordmark";

function Eyebrow({ children, light = false }: { children: React.ReactNode; light?: boolean }) {
  return <p className={`tracking-caps text-[11px] font-medium uppercase ${light ? "text-white/60" : "text-stone"}`}>{children}</p>;
}

function SectionTitle({ eyebrow, title, lead, light = false }: { eyebrow?: string; title: string; lead?: string; light?: boolean }) {
  return (
    <div className="mx-auto mb-14 max-w-2xl text-center">
      {eyebrow ? <Eyebrow light={light}>{eyebrow}</Eyebrow> : null}
      <h2 className="mt-4 font-display text-4xl leading-tight sm:text-5xl">{title}</h2>
      {lead ? <p className={`mt-5 ${light ? "text-white/65" : "text-graphite/80"}`}>{lead}</p> : null}
    </div>
  );
}

function Hero({ content }: { content: PublicData }) {
  const { t, p } = useLocale();
  const { settings } = content;
  const [date, setDate] = useState("");
  return (
    <section className="relative flex min-h-[100svh] items-center justify-center overflow-hidden bg-night text-white">
      {settings.heroImage ? (
        <img src={settings.heroImage} alt="" className="absolute inset-0 h-full w-full object-cover opacity-55" />
      ) : (
        <div aria-hidden className="absolute inset-0">
          <div className="absolute -inset-1/4 animate-drift">
            <div className="absolute left-[8%] top-[18%] size-[38vmax] rounded-full bg-white/[0.07] blur-[90px]" />
            <div className="absolute bottom-[5%] right-[6%] size-[34vmax] rounded-full bg-champagne/[0.16] blur-[110px]" />
            <div className="absolute left-[40%] top-[55%] size-[22vmax] rounded-full bg-[#4b4f7a]/25 blur-[100px]" />
          </div>
        </div>
      )}
      <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-black/70" />
      <div className="relative mx-auto max-w-4xl px-5 pb-24 pt-32 text-center">
        <div className="reveal mx-auto mb-10 flex size-40 items-center justify-center rounded-full bg-white text-ink shadow-2xl shadow-black/40 sm:size-48">
          <Wordmark size="md" />
        </div>
        <Eyebrow light>{p(settings.tagline)}</Eyebrow>
        <h1 className="reveal mt-5 font-display text-5xl leading-[1.05] sm:text-7xl" style={{ animationDelay: "120ms" }}>
          {p(settings.heroTitle)}
        </h1>
        <p className="reveal mx-auto mt-6 max-w-xl text-white/70" style={{ animationDelay: "240ms" }}>
          {p(settings.heroSubtitle)}
        </p>
        <form
          action="/book"
          className="reveal mx-auto mt-10 flex max-w-lg flex-col gap-2 rounded-[2rem] bg-white/10 sm:rounded-full p-2 backdrop-blur-md sm:flex-row"
          style={{ animationDelay: "360ms" }}
        >
          <label className="flex flex-1 items-center gap-3 rounded-full px-5 py-3 text-start">
            <CalendarDays className="size-5 shrink-0 text-white/70" strokeWidth={1.4} />
            <span className="sr-only">{t("checkDate")}</span>
            <input
              type="date"
              name="date"
              value={date}
              onChange={(event) => setDate(event.target.value)}
              className="w-full bg-transparent text-sm text-white outline-none [color-scheme:dark]"
            />
          </label>
          <button type="submit" className="tracking-caps rounded-full bg-white px-7 py-3.5 text-[11px] font-semibold uppercase text-ink transition hover:bg-white/85">
            {date ? t("checkDate") : t("bookNow")}
          </button>
        </form>
        <Link href="/visit" className="reveal mt-6 inline-flex items-center gap-2 text-sm text-white/70 underline-offset-4 hover:text-white hover:underline" style={{ animationDelay: "480ms" }}>
          {t("visitVenue")}
          <ArrowRight className="size-4 rtl:rotate-180" />
        </Link>
      </div>
      <a href="#about" aria-label="Scroll" className="absolute bottom-8 left-1/2 -translate-x-1/2 text-white/50 hover:text-white">
        <ChevronDown className="size-6 animate-bounce" strokeWidth={1.2} />
      </a>
    </section>
  );
}

function About({ content }: { content: PublicData }) {
  const { p, t } = useLocale();
  const { settings, eventTypes } = content;
  return (
    <section id="about" className="mx-auto grid max-w-7xl items-center gap-14 px-5 py-24 sm:px-8 md:grid-cols-2 md:py-32">
      <div className="aspect-[4/5] overflow-hidden rounded-[2rem]">
        <Frame src={settings.aboutImage} alt={settings.venueName} />
      </div>
      <div>
        <Eyebrow>{settings.venueName}</Eyebrow>
        <h2 className="mt-4 font-display text-4xl leading-tight sm:text-5xl">{p(settings.heroTitle)}</h2>
        <div className="hairline my-8 w-24 text-ink" />
        <p className="whitespace-pre-line text-graphite/85">{p(settings.about)}</p>
        <div className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {eventTypes.map((type) => (
            <Link
              key={type.id}
              href={`/book?type=${type.id}`}
              className="group flex flex-col items-start gap-3 rounded-2xl border border-line p-4 transition hover:border-ink hover:bg-ink hover:text-paper"
            >
              <EventIcon name={type.icon} className="size-5" />
              <span className="text-sm font-medium">{p(type.name)}</span>
            </Link>
          ))}
        </div>
        <Link href="/book" className="tracking-caps mt-10 inline-flex items-center gap-3 rounded-full bg-ink px-7 py-4 text-[11px] font-semibold uppercase text-paper transition hover:bg-graphite">
          {t("bookNow")}
          <ArrowRight className="size-4 rtl:rotate-180" />
        </Link>
      </div>
    </section>
  );
}

function SpaceCard({ space }: { space: Space }) {
  const { p, t } = useLocale();
  return (
    <article className="group flex flex-col overflow-hidden rounded-[1.75rem] bg-paper shadow-sm ring-1 ring-line transition hover:-translate-y-1 hover:shadow-xl">
      <div className="relative aspect-[4/3] overflow-hidden">
        <div className="h-full transition duration-700 group-hover:scale-105">
          <Frame src={space.image} alt={p(space.name)} tone="dark" />
        </div>
        <span className="tracking-caps absolute start-4 top-4 rounded-full bg-paper/90 px-3 py-1.5 text-[10px] font-semibold uppercase text-ink">
          {t(space.kind)}
        </span>
      </div>
      <div className="flex flex-1 flex-col p-7">
        <h3 className="font-display text-2xl">{p(space.name)}</h3>
        <p className="mt-3 flex-1 text-sm text-graphite/80">{p(space.description)}</p>
        <ul className="mt-5 flex flex-wrap gap-2">
          {space.features.map((feature, index) => (
            <li key={index} className="rounded-full bg-ivory px-3 py-1 text-xs text-graphite">
              {p(feature)}
            </li>
          ))}
        </ul>
        <div className="mt-6 flex items-center justify-between border-t border-line pt-5 text-sm">
          <span className="flex items-center gap-2 text-graphite">
            <Users className="size-4" strokeWidth={1.4} />
            {space.minGuests > 0 ? `${space.minGuests}–` : `${t("upTo")} `}
            {space.maxGuests} {t("guests")}
          </span>
          <Link href={`/book?space=${space.id}`} className="tracking-caps inline-flex items-center gap-2 text-[11px] font-semibold uppercase hover:underline">
            {t("bookShort")}
            <ArrowRight className="size-3.5 rtl:rotate-180" />
          </Link>
        </div>
      </div>
    </article>
  );
}

function Spaces({ content }: { content: PublicData }) {
  const { t } = useLocale();
  if (content.spaces.length === 0) {
    return null;
  }
  return (
    <section id="spaces" className="bg-ivory py-24 md:py-32">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <SectionTitle eyebrow={t("navSpaces")} title={t("ourSpaces")} lead={t("ourSpacesLead")} />
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {content.spaces.map((space) => (
            <SpaceCard key={space.id} space={space} />
          ))}
        </div>
      </div>
    </section>
  );
}

function Steps() {
  const { t } = useLocale();
  const steps = [
    { title: t("how1"), text: t("how1d") },
    { title: t("how2"), text: t("how2d") },
    { title: t("how3"), text: t("how3d") },
    { title: t("how4"), text: t("how4d") },
  ];
  return (
    <section className="mx-auto max-w-7xl px-5 py-24 sm:px-8">
      <SectionTitle title={t("howTitle")} />
      <ol className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
        {steps.map((step, index) => (
          <li key={index} className="relative text-center">
            <span className="mx-auto flex size-14 items-center justify-center rounded-full border border-line font-display text-xl">{index + 1}</span>
            <h3 className="mt-5 font-display text-xl">{step.title}</h3>
            <p className="mt-2 text-sm text-graphite/75">{step.text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

function Packages({ content }: { content: PublicData }) {
  const { t, p } = useLocale();
  const currency = content.settings.currency;
  if (content.packages.length === 0) {
    return null;
  }
  return (
    <section id="packages" className="bg-night py-24 text-white md:py-32">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <SectionTitle eyebrow={t("navPackages")} title={t("packagesTitle")} lead={t("packagesLead")} light />
        <div className="grid items-stretch gap-6 lg:grid-cols-3">
          {content.packages.map((entry) => (
            <article
              key={entry.id}
              className={`relative flex flex-col rounded-[1.75rem] p-8 transition ${entry.featured ? "bg-white text-ink lg:-my-4 lg:py-12" : "border border-white/15 hover:border-white/40"}`}
            >
              {entry.featured ? (
                <span className="tracking-caps absolute -top-3 start-8 rounded-full bg-champagne px-3 py-1.5 text-[10px] font-semibold uppercase text-white">
                  {t("mostLoved")}
                </span>
              ) : null}
              <h3 className="font-display text-3xl">{p(entry.name)}</h3>
              <p className={`mt-3 text-sm ${entry.featured ? "text-graphite/80" : "text-white/60"}`}>{p(entry.description)}</p>
              <p className="mt-8 flex items-baseline gap-2">
                <span className={`text-xs ${entry.featured ? "text-stone" : "text-white/50"}`}>{t("from")}</span>
                <span className="font-display text-5xl">{formatMoney(entry.pricePerGuest, currency)}</span>
                <span className={`text-xs ${entry.featured ? "text-stone" : "text-white/50"}`}>{t("perGuest")}</span>
              </p>
              {entry.minGuests > 0 ? (
                <p className={`mt-1 text-xs ${entry.featured ? "text-stone" : "text-white/45"}`}>
                  {t("minGuests")} {entry.minGuests} {t("guests")}
                </p>
              ) : null}
              <ul className="mt-8 flex-1 space-y-3 text-sm">
                {entry.includes.map((item, index) => (
                  <li key={index} className="flex gap-3">
                    <Check className={`mt-0.5 size-4 shrink-0 ${entry.featured ? "text-champagne" : "text-white/60"}`} strokeWidth={2} />
                    <span>{p(item)}</span>
                  </li>
                ))}
              </ul>
              <Link
                href={`/book?package=${entry.id}`}
                className={`tracking-caps mt-10 flex justify-center rounded-full py-4 text-[11px] font-semibold uppercase transition ${entry.featured ? "bg-ink text-white hover:bg-graphite" : "border border-white/30 hover:bg-white hover:text-ink"}`}
              >
                {t("choosePackage")} {p(entry.name)}
              </Link>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function Extras({ content }: { content: PublicData }) {
  const { t, p } = useLocale();
  const groups = useMemo(() => {
    const map = new Map<string, typeof content.addOns>();
    for (const addOn of content.addOns) {
      const key = p(addOn.category);
      map.set(key, [...(map.get(key) ?? []), addOn]);
    }
    return [...map.entries()];
  }, [content, p]);
  if (groups.length === 0) {
    return null;
  }
  return (
    <section className="mx-auto max-w-7xl px-5 py-24 sm:px-8 md:py-32">
      <SectionTitle title={t("extrasTitle")} lead={t("extrasLead")} />
      <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
        {groups.map(([category, items]) => (
          <div key={category}>
            <Eyebrow>{category}</Eyebrow>
            <ul className="mt-5 space-y-4">
              {items.map((item) => (
                <li key={item.id} className="border-b border-line pb-4">
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="font-display text-lg">{p(item.name)}</span>
                    <span className="shrink-0 text-sm text-stone">
                      {formatMoney(item.price, content.settings.currency)}
                      {item.unit === "per_guest" ? ` / ${t("perGuest")}` : ""}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-graphite/70">{p(item.description)}</p>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}

function Gallery({ content }: { content: PublicData }) {
  const { t, p } = useLocale();
  const [open, setOpen] = useState<number | null>(null);
  const images = content.gallery.filter((image) => image.url);
  if (images.length === 0) {
    return null;
  }
  const current = open === null ? null : images[open];
  return (
    <section id="gallery" className="bg-ivory py-24 md:py-32">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <SectionTitle eyebrow={t("navGallery")} title={`${t("galleryTitle")} ${content.settings.venueName}`} />
        <div className="columns-2 gap-4 md:columns-3 lg:columns-4">
          {images.map((image, index) => (
            <button key={image.id} type="button" onClick={() => setOpen(index)} className="group mb-4 block w-full overflow-hidden rounded-2xl">
              <img src={image.url} alt={p(image.caption)} loading="lazy" className="w-full transition duration-700 group-hover:scale-105" />
            </button>
          ))}
        </div>
        <div className="mt-12 flex justify-center">
          <SocialLinks settings={content.settings} />
        </div>
      </div>
      {current ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4" onClick={() => setOpen(null)} role="dialog" aria-modal>
          <button type="button" className="absolute end-5 top-5 text-white" aria-label="Close">
            <X className="size-7" strokeWidth={1.4} />
          </button>
          <figure className="max-h-full max-w-5xl" onClick={(event) => event.stopPropagation()}>
            <img src={current.url} alt={p(current.caption)} className="max-h-[80vh] w-auto rounded-xl" />
            {p(current.caption) ? <figcaption className="mt-3 text-center text-sm text-white/70">{p(current.caption)}</figcaption> : null}
          </figure>
        </div>
      ) : null}
    </section>
  );
}

function Reviews({ content }: { content: PublicData }) {
  const { t, p } = useLocale();
  if (content.testimonials.length === 0) {
    return null;
  }
  return (
    <section className="mx-auto max-w-7xl px-5 py-24 sm:px-8 md:py-32">
      <SectionTitle title={t("reviewsTitle")} />
      <div className="no-scrollbar -mx-5 flex snap-x gap-6 overflow-x-auto px-5 pb-4">
        {content.testimonials.map((review) => (
          <figure key={review.id} className="flex w-[85%] shrink-0 snap-start flex-col rounded-[1.75rem] border border-line p-8 sm:w-[420px]">
            <div className="flex gap-1 text-champagne">
              {Array.from({ length: review.rating }, (_, index) => (
                <Star key={index} className="size-4 fill-current" />
              ))}
            </div>
            <blockquote className="mt-5 flex-1 font-display text-xl leading-relaxed">“{p(review.text)}”</blockquote>
            <figcaption className="tracking-caps mt-6 text-[11px] uppercase text-stone">
              {review.names}
              {review.date ? ` · ${review.date}` : ""}
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}

function Faqs({ content }: { content: PublicData }) {
  const { t, p } = useLocale();
  const policies = p(content.settings.policies);
  return (
    <section id="faq" className="mx-auto grid max-w-7xl gap-14 px-5 py-24 sm:px-8 md:grid-cols-[1fr_1.4fr] md:py-32">
      <div>
        <Eyebrow>{t("navFaq")}</Eyebrow>
        <h2 className="mt-4 font-display text-4xl sm:text-5xl">{t("faqTitle")}</h2>
        {policies ? (
          <div className="mt-10 rounded-[1.5rem] bg-ivory p-7">
            <p className="tracking-caps text-[11px] font-medium uppercase text-stone">{t("policiesTitle")}</p>
            <p className="mt-3 whitespace-pre-line text-sm text-graphite/85">{policies}</p>
          </div>
        ) : null}
      </div>
      <div className="divide-y divide-line border-y border-line">
        {content.faqs.map((faq) => (
          <details key={faq.id} className="group py-6">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-6 font-display text-xl">
              {p(faq.question)}
              <span className="flex size-8 shrink-0 items-center justify-center rounded-full border border-line transition group-open:rotate-45">+</span>
            </summary>
            <p className="mt-4 whitespace-pre-line text-graphite/80">{p(faq.answer)}</p>
          </details>
        ))}
      </div>
    </section>
  );
}

function VisitBand() {
  const { t } = useLocale();
  return (
    <section className="px-5 sm:px-8">
      <div className="relative mx-auto max-w-7xl overflow-hidden rounded-[2rem] bg-night px-8 py-16 text-center text-white sm:py-20">
        <div aria-hidden className="absolute -inset-1/4 animate-drift">
          <div className="absolute left-[10%] top-[10%] size-[30vmax] rounded-full bg-champagne/15 blur-[100px]" />
        </div>
        <div className="relative">
          <h2 className="font-display text-4xl sm:text-5xl">{t("visitTitle")}</h2>
          <p className="mx-auto mt-4 max-w-xl text-white/65">{t("visitLead")}</p>
          <div className="mt-9 flex flex-wrap justify-center gap-3">
            <Link href="/visit" className="tracking-caps inline-flex items-center gap-2 rounded-full bg-white px-7 py-4 text-[11px] font-semibold uppercase text-ink hover:bg-white/85">
              <Clock className="size-4" strokeWidth={1.6} />
              {t("visitVenue")}
            </Link>
            <Link href="/book" className="tracking-caps inline-flex items-center gap-2 rounded-full border border-white/30 px-7 py-4 text-[11px] font-semibold uppercase hover:bg-white hover:text-ink">
              {t("bookNow")}
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

function Contact({ content }: { content: PublicData }) {
  const { t, p } = useLocale();
  const { settings } = content;
  const mapSrc = settings.mapQuery ? `https://www.google.com/maps?q=${encodeURIComponent(settings.mapQuery)}&output=embed` : "";
  return (
    <section id="contact" className="mx-auto grid max-w-7xl gap-10 px-5 py-24 sm:px-8 md:grid-cols-2 md:py-32">
      <div>
        <Eyebrow>{t("navContact")}</Eyebrow>
        <h2 className="mt-4 font-display text-4xl sm:text-5xl">{t("findUs")}</h2>
        <p className="mt-5 text-graphite/80">{p(settings.address)}</p>
        <div className="mt-10 space-y-3">
          {settings.whatsapp ? (
            <a href={`https://wa.me/${settings.whatsapp}`} target="_blank" rel="noreferrer" className="flex items-center gap-4 rounded-2xl border border-line p-5 transition hover:border-ink">
              <WhatsAppIcon className="size-6" />
              <span className="flex-1">{t("whatsappUs")}</span>
              <span dir="ltr" className="text-sm text-stone">
                {settings.phone}
              </span>
            </a>
          ) : null}
          {settings.phone ? (
            <a href={`tel:${settings.phone.replace(/\s/g, "")}`} className="flex items-center gap-4 rounded-2xl border border-line p-5 transition hover:border-ink">
              <Phone className="size-6" strokeWidth={1.3} />
              <span className="flex-1">{t("call")}</span>
            </a>
          ) : null}
          {settings.mapsUrl ? (
            <a href={settings.mapsUrl} target="_blank" rel="noreferrer" className="flex items-center gap-4 rounded-2xl border border-line p-5 transition hover:border-ink">
              <MapPin className="size-6" strokeWidth={1.3} />
              <span className="flex-1">{t("openMap")}</span>
            </a>
          ) : null}
        </div>
        <SocialLinks settings={settings} className="mt-8" />
      </div>
      <div className="min-h-[380px] overflow-hidden rounded-[2rem] bg-mist grayscale">
        {mapSrc ? <iframe title={t("findUs")} src={mapSrc} className="h-full min-h-[380px] w-full border-0" loading="lazy" referrerPolicy="no-referrer-when-downgrade" /> : null}
      </div>
    </section>
  );
}

function Announcement({ content }: { content: PublicData }) {
  const { p } = useLocale();
  const text = p(content.settings.announcement);
  if (!text) {
    return null;
  }
  return <div className="bg-ink px-5 py-3 text-center text-xs tracking-wide text-white/85">{text}</div>;
}

export function HomePage({ content }: { content: PublicData }) {
  return (
    <>
      <SiteHeader overlay />
      <main>
        <Hero content={content} />
        <Announcement content={content} />
        <About content={content} />
        <Spaces content={content} />
        <Steps />
        <Packages content={content} />
        <Extras content={content} />
        <Gallery content={content} />
        <Reviews content={content} />
        <VisitBand />
        <Faqs content={content} />
        <Contact content={content} />
      </main>
      <SiteFooter settings={content.settings} />
      <WhatsAppBubble number={content.settings.whatsapp} />
    </>
  );
}
