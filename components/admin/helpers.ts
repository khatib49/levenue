import { addDays } from "@/lib/dates";
import { formatDate, formatMoney, whatsappLink } from "@/lib/i18n";
import { amountPaid, bookingTotal, roundMoney } from "@/lib/pricing";
import type { Booking, Data } from "@/lib/types";

export function nameOf(items: { id: string; name: { en: string; ar: string } }[], id: string): string {
  const item = items.find((entry) => entry.id === id);
  return item ? item.name.en || item.name.ar : id ? id : "—";
}

export function money(data: Data, amount: number): string {
  return formatMoney(amount, data.settings.currency);
}

export function shortDate(date: string): string {
  return date ? formatDate(date, "en", { weekday: "short", day: "numeric", month: "short", year: "numeric" }) : "—";
}

export function figures(data: Data, booking: Booking) {
  const total = bookingTotal(booking);
  const paid = amountPaid(booking);
  return { total, paid, balance: roundMoney(total - paid), balanceDue: addDays(booking.date, -data.settings.balanceDueDays) };
}

export function siteOrigin(): string {
  return typeof window === "undefined" ? "" : window.location.origin;
}

/** Ready-to-send WhatsApp messages from the team to the customer. */
export function customerMessages(data: Data, booking: Booking): { label: string; href: string }[] {
  const { total, paid, balance, balanceDue } = figures(data, booking);
  const venue = data.settings.venueName;
  const when = `${shortDate(booking.date)} (${nameOf(data.slots, booking.slotId)})`;
  const link = `${siteOrigin()}/booking/${booking.ref}`;
  const first = booking.customer.name.split(" ")[0];
  const deposit = Math.max(0, roundMoney((total * data.settings.depositPercent) / 100) - paid);
  const messages = [
    {
      label: "Received / call back",
      text: `Hello ${first}, thank you for choosing ${venue}! We received your request for ${when}. Your booking reference is ${booking.ref}. We'll call you shortly to go over the details.\n${link}`,
    },
    {
      label: "Deposit request",
      text: `Hello ${first}, to confirm ${when} at ${venue}, a deposit of ${money(data, deposit)} is needed. Your date stays on hold until then.\nFollow your booking: ${link}`,
    },
    {
      label: "Confirmed",
      text: `Congratulations ${first}! Your ${nameOf(data.eventTypes, booking.eventTypeId).toLowerCase()} at ${venue} on ${when} is confirmed. Total: ${money(data, total)}, paid: ${money(data, paid)}.\n${link}`,
    },
    {
      label: "Balance reminder",
      text: `Hello ${first}, a friendly reminder from ${venue}: the remaining balance of ${money(data, balance)} for ${when} is due by ${shortDate(balanceDue)}. Thank you!\n${link}`,
    },
    {
      label: "Final details",
      text: `Hello ${first}, your big day at ${venue} is coming! Please send us your final guest count, seating plan and any music requests. See you on ${when}.`,
    },
    {
      label: "Thank you",
      text: `Dear ${first}, thank you for celebrating with us at ${venue}. It was an honour! We'd love a review and your favourite photos 🤍`,
    },
  ];
  return messages.map((message) => ({ label: message.label, href: whatsappLink(booking.customer.phone.replace(/^0/, "961"), message.text) }));
}
