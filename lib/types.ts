/** Text shown in both site languages. */
export type Bilingual = { en: string; ar: string };

export type Locale = "en" | "ar";

export type BookingStatus = "pending" | "confirmed" | "completed" | "cancelled" | "declined";

export type TourStatus = "requested" | "confirmed" | "done" | "cancelled";

export type PaymentMethod = "cash" | "transfer" | "whish" | "omt" | "card" | "other";

export type Settings = {
  venueName: string;
  tagline: Bilingual;
  heroTitle: Bilingual;
  heroSubtitle: Bilingual;
  about: Bilingual;
  address: Bilingual;
  heroImage: string;
  aboutImage: string;
  phone: string;
  whatsapp: string;
  email: string;
  instagram: string;
  tiktok: string;
  linktree: string;
  mapsUrl: string;
  /** Text searched on Google Maps for the embedded map, e.g. "Le Venue Wedding". */
  mapQuery: string;
  currency: string;
  /** Share of the total paid to confirm a booking. */
  depositPercent: number;
  /** The balance is due this many days before the event. */
  balanceDueDays: number;
  /** Earliest bookable date, in days from today. */
  minNoticeDays: number;
  /** Latest bookable month, counted from this month. */
  maxMonthsAhead: number;
  /** An online request keeps its date held for this many hours while the team answers. */
  holdHours: number;
  /** When on, one event takes the whole venue for its time slot, whichever space it uses. */
  exclusiveVenue: boolean;
  /** Shown on the booking page while true; turn off to stop online requests. */
  bookingOpen: boolean;
  /** Tour (site visit) hours, as HH:MM. */
  tourTimes: string[];
  /** Weekdays (0 = Sunday) on which tours are offered. */
  tourDays: number[];
  policies: Bilingual;
  announcement: Bilingual;
};

export type Space = {
  id: string;
  name: Bilingual;
  description: Bilingual;
  kind: "indoor" | "outdoor" | "mixed";
  minGuests: number;
  maxGuests: number;
  /** Venue hire for the space, added once per event. */
  rentalFee: number;
  image: string;
  features: Bilingual[];
  active: boolean;
  order: number;
};

export type Package = {
  id: string;
  name: Bilingual;
  description: Bilingual;
  pricePerGuest: number;
  minGuests: number;
  includes: Bilingual[];
  featured: boolean;
  image: string;
  active: boolean;
  order: number;
};

export type AddOn = {
  id: string;
  name: Bilingual;
  description: Bilingual;
  category: Bilingual;
  price: number;
  unit: "flat" | "per_guest";
  active: boolean;
  order: number;
};

export type EventType = {
  id: string;
  name: Bilingual;
  icon: string;
  active: boolean;
  order: number;
};

export type TimeSlot = {
  id: string;
  name: Bilingual;
  start: string;
  end: string;
  /** Multiplies the venue hire, e.g. 0.8 for a daytime event. */
  multiplier: number;
  active: boolean;
  order: number;
};

/** A date range with its own prices, e.g. summer high season. MM-DD bounds repeat every year. */
export type Season = {
  id: string;
  name: Bilingual;
  from: string;
  to: string;
  multiplier: number;
};

export type Pricing = {
  /** Multiplier per weekday, 0 = Sunday. */
  weekdayMultipliers: number[];
  seasons: Season[];
};

export type BlockedDate = {
  id: string;
  date: string;
  /** Empty for the whole day. */
  slotId: string;
  reason: string;
};

export type GalleryImage = {
  id: string;
  url: string;
  caption: Bilingual;
  category: string;
  order: number;
};

export type Testimonial = {
  id: string;
  names: string;
  text: Bilingual;
  date: string;
  rating: number;
  active: boolean;
};

export type Faq = {
  id: string;
  question: Bilingual;
  answer: Bilingual;
  order: number;
};

export type QuoteLine = {
  key: string;
  label: Bilingual;
  amount: number;
  detail?: string;
};

export type Quote = {
  lines: QuoteLine[];
  multiplier: number;
  multiplierNote: Bilingual[];
  total: number;
  deposit: number;
};

export type Payment = {
  id: string;
  amount: number;
  method: PaymentMethod;
  date: string;
  note: string;
};

export type HistoryEntry = { at: string; text: string };

export type BookingRequest = {
  eventTypeId: string;
  date: string;
  slotId: string;
  spaceId: string;
  guests: number;
  packageId: string;
  addOns: { id: string; qty: number }[];
};

export type Customer = {
  name: string;
  partnerName: string;
  phone: string;
  email: string;
  notes: string;
  heardFrom: string;
};

export type Booking = BookingRequest & {
  id: string;
  ref: string;
  createdAt: string;
  updatedAt: string;
  status: BookingStatus;
  source: "online" | "admin";
  customer: Customer;
  quote: Quote;
  /** Final agreed price; set by the team, otherwise the quote total. */
  agreedTotal: number | null;
  payments: Payment[];
  adminNotes: string;
  history: HistoryEntry[];
};

export type Tour = {
  id: string;
  ref: string;
  createdAt: string;
  date: string;
  time: string;
  name: string;
  phone: string;
  guests: number;
  eventDate: string;
  notes: string;
  status: TourStatus;
};

export type Media = { id: string; mime: string; data: string };

export type Data = {
  settings: Settings;
  spaces: Space[];
  packages: Package[];
  addOns: AddOn[];
  eventTypes: EventType[];
  slots: TimeSlot[];
  pricing: Pricing;
  blocked: BlockedDate[];
  gallery: GalleryImage[];
  testimonials: Testimonial[];
  faqs: Faq[];
  bookings: Booking[];
  tours: Tour[];
};

/** Content the public site and booking page read; no customer data. */
export type PublicData = Omit<Data, "bookings" | "tours" | "blocked">;

export type DayAvailability = {
  date: string;
  /** Slot ids with state for each; a slot missing from the map is open. */
  slots: Record<string, "booked" | "held" | "blocked">;
  closed: boolean;
};
