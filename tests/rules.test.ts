import assert from "node:assert/strict";
import { test } from "node:test";
import { monthAvailability, slotConflict } from "../lib/availability.ts";
import { inYearlyRange } from "../lib/dates.ts";
import { buildIcs } from "../lib/ics.ts";
import { buildQuote, dayMultiplier } from "../lib/pricing.ts";
import { createSeed } from "../lib/seed.ts";
import type { Booking, Data } from "../lib/types.ts";

function booking(data: Data, patch: Partial<Booking>): Booking {
  return {
    id: Math.random().toString(36),
    ref: "LV-TEST",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    status: "confirmed",
    source: "online",
    eventTypeId: "wedding",
    date: "2027-05-12",
    slotId: "evening",
    spaceId: "grand-hall",
    guests: 200,
    packageId: "",
    addOns: [],
    customer: { name: "Test", partnerName: "", phone: "+96170000000", email: "", notes: "", heardFrom: "" },
    quote: buildQuote(data, { eventTypeId: "wedding", date: "2027-05-12", slotId: "evening", spaceId: "grand-hall", guests: 200, packageId: "", addOns: [] }),
    agreedTotal: null,
    payments: [],
    adminNotes: "",
    history: [],
    ...patch,
  };
}

test("seasons repeat every year and can wrap over the new year", () => {
  assert.equal(inYearlyRange("2027-07-01", "06-15", "09-15"), true);
  assert.equal(inYearlyRange("2027-10-01", "06-15", "09-15"), false);
  assert.equal(inYearlyRange("2027-12-31", "12-20", "01-05"), true);
  assert.equal(inYearlyRange("2028-01-03", "12-20", "01-05"), true);
  assert.equal(inYearlyRange("2028-01-10", "12-20", "01-05"), false);
});

test("venue hire follows slot, weekday and season; catering and extras do not", () => {
  const data = createSeed();
  // 2027-07-17 is a Saturday (1.25) in summer (1.2).
  assert.equal(dayMultiplier(data, "2027-07-17").multiplier.toFixed(4), (1.25 * 1.2).toFixed(4));
  const quote = buildQuote(data, {
    eventTypeId: "wedding",
    date: "2027-07-17",
    slotId: "evening",
    spaceId: "grand-hall",
    guests: 120,
    packageId: "signature",
    addOns: [
      { id: "zaffe", qty: 2 },
      { id: "flowers", qty: 1 },
    ],
  });
  const line = (key: string) => quote.lines.find((entry) => entry.key === key)?.amount;
  assert.equal(line("space"), 3000 * 1.25 * 1.2);
  assert.equal(line("package"), 65 * 150, "charged for the package minimum of 150 guests");
  assert.equal(line("addon:zaffe"), 1600);
  assert.equal(line("addon:flowers"), 6 * 120, "per-guest extras follow the guest count");
  assert.equal(quote.total, 4500 + 9750 + 1600 + 720);
  assert.equal(quote.deposit, quote.total * 0.3);
});

test("a confirmed booking takes its slot; a pending one only during its hold", () => {
  const data = createSeed();
  data.bookings.push(booking(data, { status: "confirmed" }));
  assert.equal(slotConflict(data, "2027-05-12", "evening", "garden"), "booked", "the venue is exclusive by default");
  assert.equal(slotConflict(data, "2027-05-12", "day", "garden"), null);

  data.settings.exclusiveVenue = false;
  assert.equal(slotConflict(data, "2027-05-12", "evening", "garden"), null, "other spaces stay free when not exclusive");

  const fresh = createSeed();
  fresh.bookings.push(booking(fresh, { status: "pending", createdAt: new Date(Date.now() - 3_600_000).toISOString() }));
  assert.equal(slotConflict(fresh, "2027-05-12", "evening", "grand-hall"), "held");
  fresh.bookings[0].createdAt = new Date(Date.now() - 49 * 3_600_000).toISOString();
  assert.equal(slotConflict(fresh, "2027-05-12", "evening", "grand-hall"), null, "the hold ends after holdHours");

  fresh.bookings[0].status = "cancelled";
  fresh.bookings[0].createdAt = new Date().toISOString();
  assert.equal(slotConflict(fresh, "2027-05-12", "evening", "grand-hall"), null);
});

test("blocked dates close the whole day or one slot", () => {
  const data = createSeed();
  data.blocked.push({ id: "a", date: "2027-05-12", slotId: "", reason: "" }, { id: "b", date: "2027-05-13", slotId: "day", reason: "" });
  assert.equal(slotConflict(data, "2027-05-12", "evening", "grand-hall"), "blocked");
  assert.equal(slotConflict(data, "2027-05-13", "day", "grand-hall"), "blocked");
  assert.equal(slotConflict(data, "2027-05-13", "evening", "grand-hall"), null);
});

test("the month view closes days before the notice period", () => {
  const data = createSeed();
  const now = new Date("2027-05-01T10:00:00Z");
  const days = monthAvailability(data, "2027-05", "", now);
  assert.equal(days.length, 31);
  assert.equal(days.find((day) => day.date === "2027-05-07")?.closed, true, "minNoticeDays is 7");
  assert.equal(days.find((day) => day.date === "2027-05-08")?.closed, false);
});

test("calendar files end the next day when the slot runs past midnight", () => {
  const ics = buildIcs({ uid: "x", date: "2027-05-12", start: "19:00", end: "01:00", title: "Wedding, Le Venue", description: "", location: "" });
  assert.match(ics, /DTSTART;TZID=Asia\/Beirut:20270512T190000/);
  assert.match(ics, /DTEND;TZID=Asia\/Beirut:20270513T010000/);
  assert.match(ics, /SUMMARY:Wedding\\, Le Venue/);
});
