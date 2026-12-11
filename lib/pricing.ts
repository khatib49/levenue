import { inYearlyRange, weekday } from "./dates.ts";
import type { Bilingual, BookingRequest, PublicData, Quote, QuoteLine } from "./types.ts";

const WEEKDAY_NAMES: Bilingual[] = [
  { en: "Sunday", ar: "الأحد" },
  { en: "Monday", ar: "الإثنين" },
  { en: "Tuesday", ar: "الثلاثاء" },
  { en: "Wednesday", ar: "الأربعاء" },
  { en: "Thursday", ar: "الخميس" },
  { en: "Friday", ar: "الجمعة" },
  { en: "Saturday", ar: "السبت" },
];

export function roundMoney(amount: number): number {
  return Math.round(amount * 100) / 100;
}

/**
 * The day's price factor for venue hire: the weekday's multiplier times the multiplier of every season the date is in.
 * Catering and add-ons are not affected.
 */
export function dayMultiplier(content: Pick<PublicData, "pricing">, date: string): { multiplier: number; notes: Bilingual[] } {
  const notes: Bilingual[] = [];
  const day = weekday(date);
  let multiplier = content.pricing.weekdayMultipliers[day] ?? 1;
  if (multiplier !== 1) {
    notes.push(WEEKDAY_NAMES[day]);
  }
  for (const season of content.pricing.seasons) {
    if (inYearlyRange(date, season.from, season.to)) {
      multiplier *= season.multiplier;
      notes.push(season.name);
    }
  }
  return { multiplier, notes };
}

/** Prices a request from the venue's current content. The same function runs in the browser and on the server. */
export function buildQuote(content: Pick<PublicData, "spaces" | "slots" | "packages" | "addOns" | "pricing" | "settings">, request: BookingRequest): Quote {
  const lines: QuoteLine[] = [];
  const space = content.spaces.find((entry) => entry.id === request.spaceId);
  const slot = content.slots.find((entry) => entry.id === request.slotId);
  const selectedPackage = content.packages.find((entry) => entry.id === request.packageId);
  const { multiplier, notes } = request.date ? dayMultiplier(content, request.date) : { multiplier: 1, notes: [] };

  if (space) {
    const slotFactor = slot?.multiplier ?? 1;
    lines.push({
      key: "space",
      label: space.name,
      amount: roundMoney(space.rentalFee * slotFactor * multiplier),
      detail: slot ? `${slot.name.en}` : undefined,
    });
  }

  if (selectedPackage) {
    const chargedGuests = Math.max(request.guests, selectedPackage.minGuests);
    lines.push({
      key: "package",
      label: selectedPackage.name,
      amount: roundMoney(selectedPackage.pricePerGuest * chargedGuests),
      detail: `${chargedGuests} × ${selectedPackage.pricePerGuest}`,
    });
  }

  for (const chosen of request.addOns) {
    const addOn = content.addOns.find((entry) => entry.id === chosen.id);
    if (!addOn || chosen.qty < 1) {
      continue;
    }
    const units = addOn.unit === "per_guest" ? request.guests : chosen.qty;
    lines.push({
      key: `addon:${addOn.id}`,
      label: addOn.name,
      amount: roundMoney(addOn.price * units),
      detail: `${units} × ${addOn.price}`,
    });
  }

  const total = roundMoney(lines.reduce((sum, line) => sum + line.amount, 0));
  const deposit = roundMoney((total * content.settings.depositPercent) / 100);
  return { lines, multiplier, multiplierNote: notes, total, deposit };
}

/** The price the customer owes: the team's agreed price when set, otherwise the quote. */
export function bookingTotal(booking: { agreedTotal: number | null; quote: Quote }): number {
  return booking.agreedTotal ?? booking.quote.total;
}

export function amountPaid(booking: { payments: { amount: number }[] }): number {
  return roundMoney(booking.payments.reduce((sum, payment) => sum + payment.amount, 0));
}
