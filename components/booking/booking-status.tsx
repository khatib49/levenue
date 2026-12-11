"use client";

import { CalendarPlus, Check, Clock } from "lucide-react";
import type { CustomerBookingView } from "@/lib/bookings";
import { daysBetween, todayInBeirut } from "@/lib/dates";
import { formatMoney, whatsappLink } from "@/lib/i18n";
import type { PublicData } from "@/lib/types";
import { WhatsAppIcon } from "../brand-icons";
import { useLocale } from "../locale-provider";

const STATUS_STYLE: Record<string, string> = {
  pending: "bg-warn/10 text-warn",
  confirmed: "bg-success/10 text-success",
  completed: "bg-ink/10 text-ink",
  cancelled: "bg-danger/10 text-danger",
  declined: "bg-danger/10 text-danger",
};

export function BookingStatus({ booking, content }: { booking: CustomerBookingView; content: PublicData }) {
  const { t, p, date } = useLocale();
  const { settings } = content;
  const currency = settings.currency;
  const find = <T extends { id: string }>(items: T[], id: string) => items.find((entry) => entry.id === id);
  const eventType = find(content.eventTypes, booking.eventTypeId);
  const space = find(content.spaces, booking.spaceId);
  const slot = find(content.slots, booking.slotId);
  const selectedPackage = find(content.packages, booking.packageId);
  const daysLeft = daysBetween(todayInBeirut(), booking.date);
  const live = booking.status === "pending" || booking.status === "confirmed";
  const leadKey = `status${booking.status[0].toUpperCase()}${booking.status.slice(1)}Lead` as Parameters<typeof t>[0];
  const depositPaid = booking.paid > 0 && booking.paid >= Math.min(booking.quote.deposit, booking.total);
  const checklist = [
    { label: t("check1"), done: true },
    { label: t("check2"), done: booking.status === "confirmed" || booking.status === "completed" || depositPaid },
    { label: t("check3"), done: booking.status === "completed" },
    { label: t("check4"), done: booking.status === "completed" },
    { label: t("check5"), done: booking.balance <= 0 && booking.total > 0 },
    { label: t("check6"), done: booking.status === "completed" },
  ];
  const message = `Hello ${settings.venueName}, about my booking ${booking.ref} (${booking.date}).`;

  return (
    <div className="reveal mx-auto max-w-4xl">
      <div className="text-center">
        <span className={`tracking-caps inline-flex rounded-full px-4 py-2 text-[10px] font-semibold uppercase ${STATUS_STYLE[booking.status]}`}>{t(`status_${booking.status}`)}</span>
        <h1 className="mt-6 font-display text-5xl sm:text-6xl">
          {booking.customer.name}
          {booking.customer.partnerName ? ` & ${booking.customer.partnerName}` : ""}
        </h1>
        <p className="mt-4 text-lg text-graphite/80">
          {eventType ? p(eventType.name) : ""} · {date(booking.date)}
        </p>
        <p className="mx-auto mt-4 max-w-lg text-sm text-stone">{t(leadKey)}</p>
        {live && daysLeft >= 0 ? (
          <p className="mt-8 font-display text-7xl">
            {daysLeft === 0 ? t("today") : daysLeft}
            {daysLeft > 0 ? <span className="tracking-caps ms-3 align-middle font-sans text-[11px] uppercase text-stone">{t("daysToGo")}</span> : null}
          </p>
        ) : null}
        <p dir="ltr" className="tracking-caps mt-6 text-[11px] uppercase text-stone">
          {booking.ref}
        </p>
      </div>

      <div className="mt-14 grid gap-6 md:grid-cols-2">
        <section className="rounded-[1.75rem] border border-line p-7">
          <h2 className="font-display text-2xl">{t("details")}</h2>
          <dl className="mt-5 space-y-3 text-sm">
            {[
              [t("time"), slot ? `${p(slot.name)} · ${slot.start}–${slot.end}` : ""],
              [t("space"), space ? p(space.name) : ""],
              [t("guestsLabel"), String(booking.guests)],
              [t("package"), selectedPackage ? p(selectedPackage.name) : "—"],
            ].map(([label, value]) => (
              <div key={label} className="flex justify-between gap-4 border-b border-line pb-3">
                <dt className="text-stone">{label}</dt>
                <dd className="text-end">{value}</dd>
              </div>
            ))}
          </dl>
          {booking.addOns.length > 0 ? (
            <>
              <p className="tracking-caps mt-5 text-[10px] uppercase text-stone">{t("extras")}</p>
              <ul className="mt-2 flex flex-wrap gap-2">
                {booking.addOns.map((entry) => {
                  const addOn = find(content.addOns, entry.id);
                  return addOn ? (
                    <li key={entry.id} className="rounded-full bg-ivory px-3 py-1 text-xs">
                      {p(addOn.name)}
                      {entry.qty > 1 ? ` ×${entry.qty}` : ""}
                    </li>
                  ) : null;
                })}
              </ul>
            </>
          ) : null}
          <div className="mt-6 flex flex-wrap gap-2">
            <a href={`/api/bookings/${booking.ref}/ics`} className="flex items-center gap-2 rounded-full border border-line px-4 py-2.5 text-sm hover:border-ink">
              <CalendarPlus className="size-4" strokeWidth={1.5} />
              {t("addToCalendar")}
            </a>
            {settings.whatsapp ? (
              <a href={whatsappLink(settings.whatsapp, message)} target="_blank" rel="noreferrer" className="flex items-center gap-2 rounded-full bg-ink px-4 py-2.5 text-sm text-paper">
                <WhatsAppIcon className="size-4" />
                {t("messageTeam")}
              </a>
            ) : null}
          </div>
        </section>

        <section className="rounded-[1.75rem] bg-night p-7 text-white">
          <h2 className="font-display text-2xl">{t("payments")}</h2>
          <div className="mt-5 grid grid-cols-3 gap-3 text-center">
            {[
              [t("total"), booking.total],
              [t("paid"), booking.paid],
              [t("balance"), booking.balance],
            ].map(([label, amount]) => (
              <div key={label as string} className="rounded-2xl bg-white/5 p-4">
                <p className="text-[11px] uppercase text-white/50">{label}</p>
                <p className="mt-1 font-display text-xl">{formatMoney(amount as number, currency)}</p>
              </div>
            ))}
          </div>
          <div className="mt-5 h-1.5 overflow-hidden rounded-full bg-white/10">
            <div className="h-full rounded-full bg-champagne transition-all" style={{ width: `${booking.total > 0 ? Math.min(100, (booking.paid / booking.total) * 100) : 0}%` }} />
          </div>
          {booking.balance > 0 && live ? (
            <p className="mt-4 flex items-center gap-2 text-sm text-white/60">
              <Clock className="size-4" strokeWidth={1.5} />
              {t("balanceDue")} {date(booking.balanceDue, { day: "numeric", month: "long", year: "numeric" })}
            </p>
          ) : null}
          <ul className="mt-5 space-y-2 text-sm">
            {booking.payments.length === 0 ? <li className="text-white/40">{t("noPayments")}</li> : null}
            {booking.payments.map((payment) => (
              <li key={payment.id} className="flex justify-between border-b border-white/10 pb-2">
                <span className="text-white/60">
                  {date(payment.date, { day: "numeric", month: "short", year: "numeric" })} · {payment.method}
                </span>
                <span>{formatMoney(payment.amount, currency)}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <section className="mt-6 rounded-[1.75rem] border border-line p-7">
        <h2 className="font-display text-2xl">{t("checklistTitle")}</h2>
        <ol className="mt-5 grid gap-3 sm:grid-cols-2">
          {checklist.map((item, index) => (
            <li key={index} className="flex items-center gap-3 text-sm">
              <span className={`flex size-7 shrink-0 items-center justify-center rounded-full ${item.done ? "bg-ink text-paper" : "border border-line text-stone"}`}>
                {item.done ? <Check className="size-3.5" /> : index + 1}
              </span>
              <span className={item.done ? "" : "text-graphite/70"}>{item.label}</span>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
