import "server-only";
import { isIsoDate, todayInBeirut } from "./dates";
import { AppError } from "./errors";
import { newId } from "./ids";
import { mutate } from "./store";
import type { AddOn, Bilingual, BlockedDate, Data, EventType, Faq, GalleryImage, Package, Pricing, Settings, Space, Testimonial, TimeSlot } from "./types";

/**
 * Admin edits to the venue's content. Each section is saved whole; every field is cleaned so a bad value can never
 * break the public site.
 */
type Raw = Record<string, unknown>;

const str = (value: unknown, max = 500): string => (typeof value === "string" ? value.trim().slice(0, max) : "");
const num = (value: unknown, min: number, max: number, fallback: number): number => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? Math.min(max, Math.max(min, parsed)) : fallback;
};
const bool = (value: unknown): boolean => value === true;
const bi = (value: unknown, max = 500): Bilingual => {
  const raw = (value ?? {}) as Raw;
  return { en: str(raw.en, max), ar: str(raw.ar, max) };
};
const list = (value: unknown): Raw[] => (Array.isArray(value) ? value.filter((entry) => entry && typeof entry === "object") : []);
const id = (value: unknown): string => str(value, 60).replace(/[^\w-]/g, "") || newId().slice(0, 8);
const url = (value: unknown): string => {
  const raw = str(value, 1000);
  if (raw === "" || /^https?:\/\//i.test(raw) || /^\/(?![\/\\])/.test(raw)) {
    return raw;
  }
  return `https://${raw.replace(/^[\/\\]+/, "")}`;
};
const monthDay = (value: unknown, fallback: string): string => (/^\d{2}-\d{2}$/.test(str(value)) ? str(value) : fallback);
const time = (value: unknown, fallback: string): string => (/^\d{2}:\d{2}$/.test(str(value)) ? str(value) : fallback);

function cleanSettings(raw: Raw, current: Settings): Settings {
  return {
    venueName: str(raw.venueName, 80) || current.venueName,
    tagline: bi(raw.tagline, 120),
    heroTitle: bi(raw.heroTitle, 120),
    heroSubtitle: bi(raw.heroSubtitle, 400),
    about: bi(raw.about, 3000),
    address: bi(raw.address, 300),
    heroImage: url(raw.heroImage),
    aboutImage: url(raw.aboutImage),
    phone: str(raw.phone, 40),
    whatsapp: str(raw.whatsapp, 20).replace(/\D/g, ""),
    email: str(raw.email, 120),
    instagram: url(raw.instagram),
    tiktok: url(raw.tiktok),
    linktree: url(raw.linktree),
    mapsUrl: url(raw.mapsUrl),
    mapQuery: str(raw.mapQuery, 200),
    currency: str(raw.currency, 6).toUpperCase() || "USD",
    depositPercent: num(raw.depositPercent, 0, 100, current.depositPercent),
    balanceDueDays: Math.round(num(raw.balanceDueDays, 0, 365, current.balanceDueDays)),
    minNoticeDays: Math.round(num(raw.minNoticeDays, 0, 365, current.minNoticeDays)),
    maxMonthsAhead: Math.round(num(raw.maxMonthsAhead, 1, 60, current.maxMonthsAhead)),
    holdHours: Math.round(num(raw.holdHours, 0, 24 * 30, current.holdHours)),
    exclusiveVenue: bool(raw.exclusiveVenue),
    bookingOpen: bool(raw.bookingOpen),
    tourTimes: (Array.isArray(raw.tourTimes) ? raw.tourTimes : [])
      .map((entry) => time(entry, ""))
      .filter(Boolean)
      .sort(),
    tourDays: (Array.isArray(raw.tourDays) ? raw.tourDays : []).map(Number).filter((day) => Number.isInteger(day) && day >= 0 && day <= 6),
    policies: bi(raw.policies, 4000),
    announcement: bi(raw.announcement, 300),
  };
}

const cleaners = {
  spaces: (raw: Raw, index: number): Space => ({
    id: id(raw.id),
    name: bi(raw.name, 80),
    description: bi(raw.description, 1000),
    kind: raw.kind === "outdoor" || raw.kind === "mixed" ? raw.kind : "indoor",
    minGuests: Math.round(num(raw.minGuests, 0, 10000, 0)),
    maxGuests: Math.round(num(raw.maxGuests, 1, 10000, 100)),
    rentalFee: num(raw.rentalFee, 0, 1e7, 0),
    image: url(raw.image),
    features: list(raw.features).map((entry) => bi(entry, 80)).filter((entry) => entry.en || entry.ar),
    active: bool(raw.active),
    order: index,
  }),
  packages: (raw: Raw, index: number): Package => ({
    id: id(raw.id),
    name: bi(raw.name, 80),
    description: bi(raw.description, 1000),
    pricePerGuest: num(raw.pricePerGuest, 0, 1e5, 0),
    minGuests: Math.round(num(raw.minGuests, 0, 10000, 0)),
    includes: list(raw.includes).map((entry) => bi(entry, 160)).filter((entry) => entry.en || entry.ar),
    featured: bool(raw.featured),
    image: url(raw.image),
    active: bool(raw.active),
    order: index,
  }),
  addOns: (raw: Raw, index: number): AddOn => ({
    id: id(raw.id),
    name: bi(raw.name, 80),
    description: bi(raw.description, 500),
    category: bi(raw.category, 60),
    price: num(raw.price, 0, 1e7, 0),
    unit: raw.unit === "per_guest" ? "per_guest" : "flat",
    active: bool(raw.active),
    order: index,
  }),
  eventTypes: (raw: Raw, index: number): EventType => ({
    id: id(raw.id),
    name: bi(raw.name, 60),
    icon: str(raw.icon, 30) || "sparkles",
    active: bool(raw.active),
    order: index,
  }),
  slots: (raw: Raw, index: number): TimeSlot => ({
    id: id(raw.id),
    name: bi(raw.name, 60),
    start: time(raw.start, "19:00"),
    end: time(raw.end, "23:59"),
    multiplier: num(raw.multiplier, 0, 10, 1),
    active: bool(raw.active),
    order: index,
  }),
  gallery: (raw: Raw, index: number): GalleryImage => ({
    id: id(raw.id),
    url: url(raw.url),
    caption: bi(raw.caption, 200),
    category: str(raw.category, 40),
    order: index,
  }),
  testimonials: (raw: Raw): Testimonial => ({
    id: id(raw.id),
    names: str(raw.names, 80),
    text: bi(raw.text, 1500),
    date: str(raw.date, 20),
    rating: Math.round(num(raw.rating, 1, 5, 5)),
    active: bool(raw.active),
  }),
  faqs: (raw: Raw, index: number): Faq => ({
    id: id(raw.id),
    question: bi(raw.question, 300),
    answer: bi(raw.answer, 2000),
    order: index,
  }),
  blocked: (raw: Raw): BlockedDate => {
    const date = str(raw.date, 10);
    if (!isIsoDate(date)) {
      throw new AppError("Every blocked date needs a valid date");
    }
    return { id: id(raw.id), date, slotId: str(raw.slotId, 60), reason: str(raw.reason, 200) };
  },
};

function cleanPricing(raw: Raw): Pricing {
  const weekdays = Array.isArray(raw.weekdayMultipliers) ? raw.weekdayMultipliers : [];
  return {
    weekdayMultipliers: Array.from({ length: 7 }, (_, day) => num(weekdays[day], 0, 10, 1)),
    seasons: list(raw.seasons).map((entry) => ({
      id: id(entry.id),
      name: bi(entry.name, 80),
      from: monthDay(entry.from, "01-01"),
      to: monthDay(entry.to, "12-31"),
      multiplier: num(entry.multiplier, 0, 10, 1),
    })),
  };
}

export type ContentSection = keyof typeof cleaners | "settings" | "pricing";

export const CONTENT_SECTIONS: ContentSection[] = ["settings", "pricing", ...(Object.keys(cleaners) as (keyof typeof cleaners)[])];

export async function saveSection(section: string, value: unknown): Promise<Data> {
  if (!CONTENT_SECTIONS.includes(section as ContentSection)) {
    throw new AppError("Unknown section", 404);
  }
  return mutate((data) => {
    if (section === "settings") {
      data.settings = cleanSettings((value ?? {}) as Raw, data.settings);
    } else if (section === "pricing") {
      data.pricing = cleanPricing((value ?? {}) as Raw);
    } else {
      const key = section as keyof typeof cleaners;
      const cleaned = list(value).map((entry, index) => cleaners[key](entry, index));
      const ids = new Set(cleaned.map((entry) => entry.id));
      if (ids.size !== cleaned.length) {
        throw new AppError("Two items share the same id");
      }
      if (key === "spaces" || key === "slots") {
        // Bookings point at spaces and time slots by id: removing or hiding one in use would free its dates.
        const field = key === "spaces" ? "spaceId" : "slotId";
        const offered = new Set(cleaned.filter((entry) => (entry as { active: boolean }).active).map((entry) => entry.id));
        const today = todayInBeirut();
        const inUse = data.bookings.find(
          (booking) => booking.date >= today && (booking.status === "confirmed" || booking.status === "pending") && !offered.has(booking[field]),
        );
        if (inUse) {
          throw new AppError(
            `"${inUse[field]}" has upcoming bookings (e.g. ${inUse.ref} on ${inUse.date}). Keep it offered, or move those bookings first.`,
            409,
          );
        }
      }
      (data as Record<string, unknown>)[key] = cleaned;
    }
    return data;
  });
}
