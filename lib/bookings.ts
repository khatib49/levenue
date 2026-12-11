import "server-only";
import { bookingWindow, slotConflict } from "./availability";
import { isIsoDate, todayInBeirut, weekday, addDays } from "./dates";
import { AppError } from "./errors";
import { newId, newRef } from "./ids";
import { amountPaid, bookingTotal, buildQuote, roundMoney } from "./pricing";
import { mutate, readData } from "./store";
import type {
  Booking,
  BookingRequest,
  BookingStatus,
  Customer,
  Data,
  Payment,
  PaymentMethod,
  PublicData,
  Tour,
  TourStatus,
} from "./types";

export const BOOKING_STATUSES: BookingStatus[] = ["pending", "confirmed", "completed", "cancelled", "declined"];
export const TOUR_STATUSES: TourStatus[] = ["requested", "confirmed", "done", "cancelled"];
export const PAYMENT_METHODS: PaymentMethod[] = ["cash", "transfer", "whish", "omt", "card", "other"];

export function publicContent(data: Data): PublicData {
  const { bookings: _bookings, tours: _tours, blocked: _blocked, ...content } = data;
  void _bookings;
  void _tours;
  void _blocked;
  return {
    ...content,
    spaces: content.spaces.filter((entry) => entry.active).sort((a, b) => a.order - b.order),
    packages: content.packages.filter((entry) => entry.active).sort((a, b) => a.order - b.order),
    addOns: content.addOns.filter((entry) => entry.active).sort((a, b) => a.order - b.order),
    eventTypes: content.eventTypes.filter((entry) => entry.active).sort((a, b) => a.order - b.order),
    slots: content.slots.filter((entry) => entry.active).sort((a, b) => a.order - b.order),
    gallery: [...content.gallery].sort((a, b) => a.order - b.order),
    testimonials: content.testimonials.filter((entry) => entry.active),
    faqs: [...content.faqs].sort((a, b) => a.order - b.order),
  };
}

function text(value: unknown, max: number): string {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

export function cleanPhone(value: unknown): string {
  const raw = text(value, 40);
  const digits = raw.replace(/[^\d+]/g, "");
  if (digits.replace(/\D/g, "").length < 7) {
    throw new AppError("Please enter a valid phone number");
  }
  return digits;
}

function readRequest(body: Record<string, unknown>): BookingRequest {
  const addOns = Array.isArray(body.addOns) ? body.addOns : [];
  return {
    eventTypeId: text(body.eventTypeId, 60),
    date: text(body.date, 10),
    slotId: text(body.slotId, 60),
    spaceId: text(body.spaceId, 60),
    guests: Math.round(Number(body.guests)),
    packageId: text(body.packageId, 60),
    addOns: addOns
      .map((entry: { id?: unknown; qty?: unknown }) => ({ id: text(entry?.id, 60), qty: Math.min(20, Math.max(0, Math.round(Number(entry?.qty) || 0))) }))
      .filter((entry) => entry.id && entry.qty > 0),
  };
}

function readCustomer(body: Record<string, unknown>): Customer {
  const customer = (body.customer ?? {}) as Record<string, unknown>;
  const name = text(customer.name, 80);
  if (name.length < 2) {
    throw new AppError("Please enter your name");
  }
  const email = text(customer.email, 120);
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new AppError("Please enter a valid email or leave it empty");
  }
  return {
    name,
    partnerName: text(customer.partnerName, 80),
    phone: cleanPhone(customer.phone),
    email,
    notes: text(customer.notes, 2000),
    heardFrom: text(customer.heardFrom, 60),
  };
}

/** Checks a request against the venue's content; online requests also have to respect the booking window. */
function validateRequest(data: Data, request: BookingRequest, online: boolean): void {
  if (!isIsoDate(request.date)) {
    throw new AppError("Please choose a date");
  }
  if (!data.eventTypes.some((entry) => entry.id === request.eventTypeId && entry.active)) {
    throw new AppError("Please choose the type of event");
  }
  if (!data.slots.some((entry) => entry.id === request.slotId && entry.active)) {
    throw new AppError("Please choose a time");
  }
  const space = data.spaces.find((entry) => entry.id === request.spaceId && entry.active);
  if (!space) {
    throw new AppError("Please choose a space");
  }
  if (!Number.isFinite(request.guests) || request.guests < 1 || request.guests > 5000) {
    throw new AppError("Please enter the number of guests");
  }
  if (request.packageId && !data.packages.some((entry) => entry.id === request.packageId && entry.active)) {
    throw new AppError("That package is no longer offered");
  }
  if (online) {
    if (request.guests > space.maxGuests) {
      throw new AppError(`${space.name.en} holds up to ${space.maxGuests} guests`);
    }
    const { first, lastMonth } = bookingWindow(data);
    if (request.date < first || request.date.slice(0, 7) > lastMonth) {
      throw new AppError("That date cannot be booked online; please contact us");
    }
  }
}

export async function createBooking(body: Record<string, unknown>, source: "online" | "admin"): Promise<Booking> {
  const request = readRequest(body);
  const customer = readCustomer(body);
  const force = source === "admin" && body.force === true;
  return mutate((data) => {
    if (source === "online" && !data.settings.bookingOpen) {
      throw new AppError("Online booking is paused; please contact us on WhatsApp", 409);
    }
    validateRequest(data, request, source === "online");
    const conflict = slotConflict(data, request.date, request.slotId, request.spaceId);
    if (conflict && !(force && conflict !== "booked")) {
      throw new AppError(
        conflict === "blocked" ? "That date is not available" : "Sorry, that date and time were just taken. Please choose another.",
        409,
      );
    }
    const now = new Date().toISOString();
    const status = source === "admin" && body.status === "confirmed" ? "confirmed" : "pending";
    const booking: Booking = {
      ...request,
      id: newId(),
      ref: newRef("LV"),
      createdAt: now,
      updatedAt: now,
      status,
      source,
      customer,
      quote: buildQuote(publicContent(data), request),
      agreedTotal: null,
      payments: [],
      adminNotes: source === "admin" ? text(body.adminNotes, 4000) : "",
      history: [{ at: now, text: source === "online" ? "Requested online" : `Added by the team (${status})` }],
    };
    data.bookings.push(booking);
    return booking;
  });
}

function findBooking(data: Data, id: string): Booking {
  const booking = data.bookings.find((entry) => entry.id === id);
  if (!booking) {
    throw new AppError("Booking not found", 404);
  }
  return booking;
}

/** Team changes to a booking: status, details, agreed price and notes. */
export async function updateBooking(id: string, body: Record<string, unknown>): Promise<Booking> {
  return mutate((data) => {
    const booking = findBooking(data, id);
    const now = new Date().toISOString();
    const notes: string[] = [];

    if (body.request && typeof body.request === "object") {
      const request = readRequest({ ...booking, ...(body.request as Record<string, unknown>) });
      validateRequest(data, request, false);
      const moved = request.date !== booking.date || request.slotId !== booking.slotId || request.spaceId !== booking.spaceId;
      if (moved && (booking.status === "confirmed" || booking.status === "pending")) {
        const conflict = slotConflict(data, request.date, request.slotId, request.spaceId, { ignoreBookingId: booking.id });
        if (conflict === "booked" || conflict === "blocked") {
          throw new AppError("The new date and time are not free", 409);
        }
      }
      Object.assign(booking, request);
      booking.quote = buildQuote(publicContent(data), request);
      notes.push("Details updated");
    }

    if (body.customer && typeof body.customer === "object") {
      booking.customer = readCustomer({ customer: { ...booking.customer, ...(body.customer as object) } });
      notes.push("Customer details updated");
    }

    if ("agreedTotal" in body) {
      const value = body.agreedTotal;
      booking.agreedTotal = value === null || value === "" ? null : roundMoney(Math.max(0, Number(value) || 0));
      notes.push(booking.agreedTotal === null ? "Agreed price cleared" : `Agreed price set to ${booking.agreedTotal}`);
    }

    if (typeof body.adminNotes === "string") {
      booking.adminNotes = text(body.adminNotes, 4000);
    }

    if (typeof body.status === "string" && body.status !== booking.status) {
      const status = body.status as BookingStatus;
      if (!BOOKING_STATUSES.includes(status)) {
        throw new AppError("Unknown status");
      }
      if (status === "confirmed") {
        const conflict = slotConflict(data, booking.date, booking.slotId, booking.spaceId, { ignoreBookingId: booking.id, now: 0 });
        if (conflict === "booked" || conflict === "blocked") {
          throw new AppError("Another confirmed booking or a block already takes this date and time", 409);
        }
      }
      notes.push(`Status: ${booking.status} → ${status}`);
      booking.status = status;
    }

    if (notes.length > 0) {
      booking.history.push(...notes.map((entry) => ({ at: now, text: entry })));
    }
    booking.updatedAt = now;
    return booking;
  });
}

export async function addPayment(id: string, body: Record<string, unknown>): Promise<Booking> {
  const amount = roundMoney(Number(body.amount));
  if (!Number.isFinite(amount) || amount === 0) {
    throw new AppError("Enter an amount");
  }
  const method = PAYMENT_METHODS.includes(body.method as PaymentMethod) ? (body.method as PaymentMethod) : "cash";
  const date = isIsoDate(body.date) ? body.date : todayInBeirut();
  return mutate((data) => {
    const booking = findBooking(data, id);
    const payment: Payment = { id: newId(), amount, method, date, note: text(body.note, 200) };
    booking.payments.push(payment);
    const now = new Date().toISOString();
    booking.history.push({ at: now, text: `Payment ${amount} (${method}) recorded` });
    booking.updatedAt = now;
    return booking;
  });
}

export async function removePayment(id: string, paymentId: string): Promise<Booking> {
  return mutate((data) => {
    const booking = findBooking(data, id);
    const payment = booking.payments.find((entry) => entry.id === paymentId);
    if (!payment) {
      throw new AppError("Payment not found", 404);
    }
    booking.payments = booking.payments.filter((entry) => entry.id !== paymentId);
    const now = new Date().toISOString();
    booking.history.push({ at: now, text: `Payment ${payment.amount} removed` });
    booking.updatedAt = now;
    return booking;
  });
}

export async function deleteBooking(id: string): Promise<void> {
  await mutate((data) => {
    findBooking(data, id);
    data.bookings = data.bookings.filter((entry) => entry.id !== id);
  });
}

/** What a customer sees on their booking page: no team notes or history. */
export type CustomerBookingView = Omit<Booking, "adminNotes" | "history" | "id"> & {
  total: number;
  paid: number;
  balance: number;
  balanceDue: string;
};

export function customerView(data: Data, booking: Booking): CustomerBookingView {
  const { adminNotes: _notes, history: _history, id: _id, ...rest } = booking;
  void _notes;
  void _history;
  void _id;
  const total = bookingTotal(booking);
  const paid = amountPaid(booking);
  return {
    ...rest,
    total,
    paid,
    balance: roundMoney(total - paid),
    balanceDue: addDays(booking.date, -data.settings.balanceDueDays),
  };
}

export async function findByRef(ref: string): Promise<CustomerBookingView | null> {
  const data = await readData();
  const booking = data.bookings.find((entry) => entry.ref.toUpperCase() === ref.trim().toUpperCase());
  return booking ? customerView(data, booking) : null;
}

export async function createTour(body: Record<string, unknown>): Promise<Tour> {
  const date = text(body.date, 10);
  const time = text(body.time, 5);
  const name = text(body.name, 80);
  if (name.length < 2) {
    throw new AppError("Please enter your name");
  }
  const phone = cleanPhone(body.phone);
  return mutate((data) => {
    if (!isIsoDate(date) || date <= todayInBeirut()) {
      throw new AppError("Please choose a date from tomorrow on");
    }
    if (!data.settings.tourDays.includes(weekday(date))) {
      throw new AppError("We do not offer visits on that day");
    }
    if (!data.settings.tourTimes.includes(time)) {
      throw new AppError("Please choose one of the visit times");
    }
    if (data.blocked.some((entry) => entry.date === date && !entry.slotId)) {
      throw new AppError("The venue is closed that day");
    }
    if (data.tours.some((entry) => entry.date === date && entry.time === time && entry.status !== "cancelled")) {
      throw new AppError("That visit time was just taken. Please pick another.", 409);
    }
    const eventDate = text(body.eventDate, 10);
    const tour: Tour = {
      id: newId(),
      ref: newRef("TV", 6),
      createdAt: new Date().toISOString(),
      date,
      time,
      name,
      phone,
      guests: Math.max(0, Math.round(Number(body.guests) || 0)),
      eventDate: isIsoDate(eventDate) ? eventDate : "",
      notes: text(body.notes, 1000),
      status: "requested",
    };
    data.tours.push(tour);
    return tour;
  });
}

export async function updateTour(id: string, body: Record<string, unknown>): Promise<Tour> {
  return mutate((data) => {
    const tour = data.tours.find((entry) => entry.id === id);
    if (!tour) {
      throw new AppError("Visit not found", 404);
    }
    if (typeof body.status === "string") {
      if (!TOUR_STATUSES.includes(body.status as TourStatus)) {
        throw new AppError("Unknown status");
      }
      tour.status = body.status as TourStatus;
    }
    if (typeof body.notes === "string") {
      tour.notes = text(body.notes, 1000);
    }
    return tour;
  });
}

/** Visit times still free on a date. */
export function freeTourTimes(data: Data, date: string): string[] {
  if (!isIsoDate(date) || !data.settings.tourDays.includes(weekday(date))) {
    return [];
  }
  if (data.blocked.some((entry) => entry.date === date && !entry.slotId)) {
    return [];
  }
  const taken = new Set(data.tours.filter((entry) => entry.date === date && entry.status !== "cancelled").map((entry) => entry.time));
  return data.settings.tourTimes.filter((time) => !taken.has(time));
}
