"use client";

import { Ban, ChevronLeft, ChevronRight } from "lucide-react";
import { useState } from "react";
import { addMonths, monthDates, todayInBeirut, weekday } from "@/lib/dates";
import type { BlockedDate, Data } from "@/lib/types";
import { api } from "./api";
import { nameOf, shortDate } from "./helpers";
import { Button, Card, StatusBadge, inputClass } from "./ui";

const DOT: Record<string, string> = { confirmed: "bg-success", pending: "bg-warn", completed: "bg-graphite", cancelled: "bg-danger/40", declined: "bg-danger/40" };

export function CalendarView({ data, reload, openBooking }: { data: Data; reload: () => Promise<void>; openBooking: (id: string) => void }) {
  const today = todayInBeirut();
  const [month, setMonth] = useState(today.slice(0, 7));
  const [selected, setSelected] = useState(today);
  const [reason, setReason] = useState("");
  const [slotId, setSlotId] = useState("");
  const [busy, setBusy] = useState(false);
  const dates = monthDates(month);
  const offset = weekday(dates[0]);
  const dayBookings = (date: string) => data.bookings.filter((booking) => booking.date === date && booking.status !== "cancelled" && booking.status !== "declined");
  const dayBlocks = (date: string) => data.blocked.filter((entry) => entry.date === date);
  const dayTours = (date: string) => data.tours.filter((tour) => tour.date === date && tour.status !== "cancelled");

  async function saveBlocked(blocked: BlockedDate[]) {
    setBusy(true);
    try {
      await api("/api/admin/content/blocked", "PUT", blocked);
      await reload();
    } catch (error) {
      alert(error instanceof Error ? error.message : "Failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_340px]">
      <Card>
        <div className="mb-4 flex items-center justify-between">
          <button type="button" onClick={() => setMonth(addMonths(month, -1))} className="rounded-full border border-line p-2 hover:border-ink" aria-label="Previous month">
            <ChevronLeft className="size-4" />
          </button>
          <p className="font-display text-2xl">{new Date(`${month}-01T00:00:00Z`).toLocaleString("en-GB", { month: "long", year: "numeric", timeZone: "UTC" })}</p>
          <button type="button" onClick={() => setMonth(addMonths(month, 1))} className="rounded-full border border-line p-2 hover:border-ink" aria-label="Next month">
            <ChevronRight className="size-4" />
          </button>
        </div>
        <div className="grid grid-cols-7 gap-1 text-xs">
          {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
            <span key={day} className="pb-1 text-center text-stone">
              {day}
            </span>
          ))}
          {Array.from({ length: offset }, (_, index) => (
            <span key={`blank-${index}`} />
          ))}
          {dates.map((date) => {
            const bookings = dayBookings(date);
            const blocks = dayBlocks(date);
            const tours = dayTours(date);
            return (
              <button
                key={date}
                type="button"
                onClick={() => setSelected(date)}
                className={`flex min-h-20 flex-col items-stretch rounded-lg border p-1.5 text-start transition ${selected === date ? "border-ink" : "border-line hover:border-stone"} ${blocks.some((entry) => !entry.slotId) ? "bg-mist" : "bg-paper"}`}
              >
                <span className={`text-[11px] ${date === today ? "font-bold underline" : "text-stone"}`}>{Number(date.slice(8))}</span>
                {bookings.slice(0, 3).map((booking) => (
                  <span key={booking.id} className="mt-0.5 flex items-center gap-1 truncate text-[10px]">
                    <span className={`size-1.5 shrink-0 rounded-full ${DOT[booking.status]}`} />
                    <span className="truncate">{booking.customer.name.split(" ")[0]}</span>
                  </span>
                ))}
                {bookings.length > 3 ? <span className="text-[10px] text-stone">+{bookings.length - 3}</span> : null}
                {blocks.length ? <Ban className="mt-auto size-3 text-stone" /> : null}
                {tours.length ? <span className="mt-auto text-[10px] text-stone">{tours.length} visit{tours.length > 1 ? "s" : ""}</span> : null}
              </button>
            );
          })}
        </div>
        <div className="mt-4 flex flex-wrap gap-4 text-xs text-stone">
          <span className="flex items-center gap-1.5">
            <span className="size-2 rounded-full bg-success" /> Confirmed
          </span>
          <span className="flex items-center gap-1.5">
            <span className="size-2 rounded-full bg-warn" /> Request
          </span>
          <span className="flex items-center gap-1.5">
            <span className="size-2 rounded-full bg-graphite" /> Completed
          </span>
          <span className="flex items-center gap-1.5">
            <Ban className="size-3" /> Blocked
          </span>
        </div>
      </Card>

      <div className="space-y-4">
        <Card title={shortDate(selected)}>
          <ul className="space-y-2 text-sm">
            {dayBookings(selected).length === 0 ? <li className="text-stone">No events.</li> : null}
            {dayBookings(selected).map((booking) => (
              <li key={booking.id}>
                <button type="button" onClick={() => openBooking(booking.id)} className="flex w-full items-center justify-between gap-2 rounded-xl bg-ivory p-3 text-start hover:bg-mist">
                  <span>
                    {booking.customer.name}
                    <span className="block text-xs text-stone">
                      {nameOf(data.slots, booking.slotId)} · {nameOf(data.spaces, booking.spaceId)} · {booking.guests}
                    </span>
                  </span>
                  <StatusBadge status={booking.status} />
                </button>
              </li>
            ))}
            {dayTours(selected).map((tour) => (
              <li key={tour.id} className="rounded-xl border border-dashed border-line p-3 text-xs">
                Visit {tour.time} · {tour.name}
              </li>
            ))}
          </ul>
        </Card>
        <Card title="Block this date">
          <p className="mb-3 text-xs text-stone">Blocked dates and times cannot be booked online (maintenance, private use, holidays).</p>
          <ul className="mb-3 space-y-1.5 text-sm">
            {dayBlocks(selected).map((entry) => (
              <li key={entry.id} className="flex items-center justify-between rounded-lg bg-mist px-3 py-2">
                <span>
                  {entry.slotId ? nameOf(data.slots, entry.slotId) : "Whole day"}
                  {entry.reason ? <span className="text-stone"> · {entry.reason}</span> : null}
                </span>
                <button type="button" className="text-xs underline" disabled={busy} onClick={() => saveBlocked(data.blocked.filter((block) => block.id !== entry.id))}>
                  Unblock
                </button>
              </li>
            ))}
          </ul>
          <div className="space-y-2">
            <select className={inputClass} value={slotId} onChange={(event) => setSlotId(event.target.value)}>
              <option value="">Whole day</option>
              {data.slots.map((slot) => (
                <option key={slot.id} value={slot.id}>
                  {slot.name.en} only
                </option>
              ))}
            </select>
            <input className={inputClass} placeholder="Reason (team only)" value={reason} onChange={(event) => setReason(event.target.value)} />
            <Button
              disabled={busy}
              onClick={async () => {
                await saveBlocked([...data.blocked, { id: "", date: selected, slotId, reason }]);
                setReason("");
              }}
            >
              <Ban className="size-3.5" /> Block
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
}
