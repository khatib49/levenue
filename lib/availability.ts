import { addMonths, monthDates, todayInBeirut } from "./dates.ts";
import type { Booking, Data, DayAvailability } from "./types.ts";

/** A booking takes its slot when confirmed or completed, or while a fresh request is inside its hold window. */
export function holdsSlot(booking: Booking, holdHours: number, now: number): "booked" | "held" | null {
  if (booking.status === "confirmed" || booking.status === "completed") {
    return "booked";
  }
  if (booking.status === "pending") {
    const age = now - new Date(booking.createdAt).getTime();
    return age < holdHours * 3_600_000 ? "held" : null;
  }
  return null;
}

/** Why a date and slot cannot take a new booking, or null when it can. */
export function slotConflict(
  data: Data,
  date: string,
  slotId: string,
  spaceId: string,
  options: { now?: number; ignoreBookingId?: string } = {},
): "booked" | "held" | "blocked" | null {
  const now = options.now ?? Date.now();
  const block = data.blocked.find((entry) => entry.date === date && (!entry.slotId || entry.slotId === slotId));
  if (block) {
    return "blocked";
  }
  let held = false;
  for (const booking of data.bookings) {
    if (booking.id === options.ignoreBookingId || booking.date !== date || booking.slotId !== slotId) {
      continue;
    }
    if (!data.settings.exclusiveVenue && booking.spaceId !== spaceId) {
      continue;
    }
    const state = holdsSlot(booking, data.settings.holdHours, now);
    if (state === "booked") {
      return "booked";
    }
    if (state === "held") {
      held = true;
    }
  }
  return held ? "held" : null;
}

/** The first and last date the public can request. */
export function bookingWindow(data: Pick<Data, "settings">, now: Date = new Date()): { first: string; lastMonth: string } {
  const today = todayInBeirut(now);
  const first = new Date(`${today}T00:00:00Z`);
  first.setUTCDate(first.getUTCDate() + data.settings.minNoticeDays);
  return { first: first.toISOString().slice(0, 10), lastMonth: addMonths(today.slice(0, 7), data.settings.maxMonthsAhead) };
}

/**
 * The month as the public sees it. With a space chosen, only that space's bookings count (unless the venue is
 * exclusive). Days outside the booking window are closed.
 */
export function monthAvailability(data: Data, month: string, spaceId: string, now: Date = new Date()): DayAvailability[] {
  const { first, lastMonth } = bookingWindow(data, now);
  const slots = data.slots.filter((slot) => slot.active);
  return monthDates(month).map((date) => {
    const result: DayAvailability = { date, slots: {}, closed: date < first || month > lastMonth };
    for (const slot of slots) {
      const conflict = slotConflict(data, date, slot.id, spaceId, { now: now.getTime() });
      if (conflict) {
        result.slots[slot.id] = conflict;
      }
    }
    if (slots.length > 0 && slots.every((slot) => result.slots[slot.id])) {
      result.closed = result.closed || slots.every((slot) => result.slots[slot.id] === "blocked");
    }
    return result;
  });
}

