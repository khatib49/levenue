"use client";

import { useState } from "react";
import { AlertCircle, CalendarCheck, Hourglass, TrendingUp, Wallet } from "lucide-react";
import { addDays, todayInBeirut } from "@/lib/dates";
import type { Data } from "@/lib/types";
import { figures, money, nameOf, shortDate } from "./helpers";
import { Card, StatusBadge } from "./ui";

export function Overview({ data, openBooking, goTo }: { data: Data; openBooking: (id: string) => void; goTo: (tab: string) => void }) {
  const [now] = useState(() => Date.now());
  const today = todayInBeirut();
  const year = today.slice(0, 4);
  const live = data.bookings.filter((booking) => booking.status === "confirmed" || booking.status === "completed");
  const pending = data.bookings.filter((booking) => booking.status === "pending").sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  const upcoming = data.bookings.filter((booking) => booking.status === "confirmed" && booking.date >= today).sort((a, b) => a.date.localeCompare(b.date));
  const yearBookings = live.filter((booking) => booking.date.startsWith(year));
  const booked = yearBookings.reduce((sum, booking) => sum + figures(data, booking).total, 0);
  const collected = data.bookings.reduce((sum, booking) => sum + figures(data, booking).paid, 0);
  const outstanding = upcoming.reduce((sum, booking) => sum + Math.max(0, figures(data, booking).balance), 0);
  const dueSoon = upcoming
    .map((booking) => ({ booking, ...figures(data, booking) }))
    .filter((entry) => entry.balance > 0 && entry.balanceDue <= addDays(today, 14))
    .sort((a, b) => a.balanceDue.localeCompare(b.balanceDue));
  const visits = data.tours.filter((tour) => tour.date >= today && tour.status !== "cancelled").sort((a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`));
  const next30 = upcoming.filter((booking) => booking.date <= addDays(today, 30)).length;

  const sources = new Map<string, number>();
  for (const booking of data.bookings) {
    const key = booking.customer.heardFrom || (booking.source === "admin" ? "Added by team" : "Not said");
    sources.set(key, (sources.get(key) ?? 0) + 1);
  }
  const months = Array.from({ length: 12 }, (_, index) => {
    const month = `${year}-${String(index + 1).padStart(2, "0")}`;
    return { month, count: yearBookings.filter((booking) => booking.date.startsWith(month)).length };
  });
  const maxMonth = Math.max(1, ...months.map((entry) => entry.count));

  const tiles = [
    { label: "New requests", value: String(pending.length), Icon: AlertCircle, tone: pending.length ? "text-warn" : "", onClick: () => goTo("bookings") },
    { label: "Events in the next 30 days", value: String(next30), Icon: CalendarCheck, tone: "" },
    { label: `Booked in ${year}`, value: money(data, booked), Icon: TrendingUp, tone: "" },
    { label: "Collected", value: money(data, collected), Icon: Wallet, tone: "text-success" },
    { label: "Still to collect", value: money(data, outstanding), Icon: Hourglass, tone: outstanding ? "text-warn" : "" },
  ];

  return (
    <div className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {tiles.map(({ label, value, Icon, tone, onClick }) => (
          <button key={label} type="button" onClick={onClick} className="rounded-2xl border border-line bg-paper p-5 text-start transition hover:border-ink">
            <Icon className={`size-5 ${tone || "text-stone"}`} strokeWidth={1.5} />
            <p className={`mt-4 font-display text-3xl ${tone}`}>{value}</p>
            <p className="mt-1 text-xs text-stone">{label}</p>
          </button>
        ))}
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <Card title="Waiting for you" actions={<span className="text-xs text-stone">Oldest first · held {data.settings.holdHours}h</span>}>
          {pending.length === 0 ? <p className="text-sm text-stone">All requests answered. ✨</p> : null}
          <ul className="divide-y divide-line">
            {pending.slice(0, 8).map((booking) => {
              const hoursLeft = Math.round(data.settings.holdHours - (now - new Date(booking.createdAt).getTime()) / 3_600_000);
              return (
                <li key={booking.id}>
                  <button type="button" onClick={() => openBooking(booking.id)} className="flex w-full items-center justify-between gap-3 py-3 text-start text-sm hover:opacity-70">
                    <span>
                      <span className="font-medium">{booking.customer.name}</span>
                      <span className="block text-xs text-stone">
                        {nameOf(data.eventTypes, booking.eventTypeId)} · {shortDate(booking.date)} · {booking.guests} guests
                      </span>
                    </span>
                    <span className={`shrink-0 text-xs ${hoursLeft > 0 ? "text-warn" : "text-danger"}`}>{hoursLeft > 0 ? `hold ends in ${hoursLeft}h` : "hold expired"}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </Card>

        <Card title="Coming up">
          {upcoming.length === 0 ? <p className="text-sm text-stone">No confirmed events yet.</p> : null}
          <ul className="divide-y divide-line">
            {upcoming.slice(0, 8).map((booking) => (
              <li key={booking.id}>
                <button type="button" onClick={() => openBooking(booking.id)} className="flex w-full items-center justify-between gap-3 py-3 text-start text-sm hover:opacity-70">
                  <span>
                    <span className="font-medium">
                      {booking.customer.name}
                      {booking.customer.partnerName ? ` & ${booking.customer.partnerName}` : ""}
                    </span>
                    <span className="block text-xs text-stone">
                      {nameOf(data.spaces, booking.spaceId)} · {nameOf(data.slots, booking.slotId)} · {booking.guests} guests
                    </span>
                  </span>
                  <span className="shrink-0 text-xs font-medium">{shortDate(booking.date)}</span>
                </button>
              </li>
            ))}
          </ul>
        </Card>

        <Card title="Balances due within 14 days">
          {dueSoon.length === 0 ? <p className="text-sm text-stone">Nothing due soon.</p> : null}
          <ul className="divide-y divide-line">
            {dueSoon.map(({ booking, balance, balanceDue }) => (
              <li key={booking.id}>
                <button type="button" onClick={() => openBooking(booking.id)} className="flex w-full justify-between gap-3 py-3 text-start text-sm hover:opacity-70">
                  <span>
                    {booking.customer.name}
                    <span className="block text-xs text-stone">Due {shortDate(balanceDue)} · event {shortDate(booking.date)}</span>
                  </span>
                  <span className="text-warn">{money(data, balance)}</span>
                </button>
              </li>
            ))}
          </ul>
        </Card>

        <Card title="Venue visits" actions={<button type="button" className="text-xs underline" onClick={() => goTo("visits")}>All visits</button>}>
          {visits.length === 0 ? <p className="text-sm text-stone">No visits booked.</p> : null}
          <ul className="divide-y divide-line">
            {visits.slice(0, 6).map((tour) => (
              <li key={tour.id} className="flex items-center justify-between gap-3 py-3 text-sm">
                <span>
                  {tour.name}
                  <span className="block text-xs text-stone" dir="ltr">
                    {tour.phone}
                  </span>
                </span>
                <span className="text-end text-xs">
                  {shortDate(tour.date)} · {tour.time}
                  <span className="mt-1 block">
                    <StatusBadge status={tour.status} />
                  </span>
                </span>
              </li>
            ))}
          </ul>
        </Card>

        <Card title={`Events per month · ${year}`}>
          <div className="flex h-40 items-end gap-1.5">
            {months.map((entry) => (
              <div key={entry.month} className="flex flex-1 flex-col items-center gap-1">
                <span className="text-[10px] text-stone">{entry.count || ""}</span>
                <div className="w-full rounded-t-md bg-ink/80" style={{ height: `${(entry.count / maxMonth) * 100}%`, minHeight: entry.count ? 4 : 1 }} />
                <span className="text-[10px] text-stone">{new Date(`${entry.month}-01T00:00:00Z`).toLocaleString("en", { month: "narrow", timeZone: "UTC" })}</span>
              </div>
            ))}
          </div>
        </Card>

        <Card title="Where clients found you">
          {sources.size === 0 ? <p className="text-sm text-stone">No bookings yet.</p> : null}
          <ul className="space-y-2 text-sm">
            {[...sources.entries()]
              .sort((a, b) => b[1] - a[1])
              .map(([source, count]) => (
                <li key={source}>
                  <div className="flex justify-between">
                    <span>{source}</span>
                    <span className="text-stone">{count}</span>
                  </div>
                  <div className="mt-1 h-1.5 rounded-full bg-mist">
                    <div className="h-full rounded-full bg-champagne" style={{ width: `${(count / data.bookings.length) * 100}%` }} />
                  </div>
                </li>
              ))}
          </ul>
        </Card>
      </div>
    </div>
  );
}
