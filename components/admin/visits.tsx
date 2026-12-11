"use client";

import { MessageCircle } from "lucide-react";
import { useState } from "react";
import { todayInBeirut } from "@/lib/dates";
import { whatsappLink } from "@/lib/i18n";
import type { Data, TourStatus } from "@/lib/types";
import { api } from "./api";
import { shortDate } from "./helpers";
import { StatusBadge } from "./ui";

const STATUSES: TourStatus[] = ["requested", "confirmed", "done", "cancelled"];

export function VisitsView({ data, reload }: { data: Data; reload: () => Promise<void> }) {
  const [showPast, setShowPast] = useState(false);
  const today = todayInBeirut();
  const tours = data.tours
    .filter((tour) => (showPast ? tour.date < today : tour.date >= today))
    .sort((a, b) => (showPast ? -1 : 1) * `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`));
  return (
    <div>
      <div className="mb-4 flex rounded-full border border-line bg-paper p-1 text-xs font-semibold w-fit">
        <button type="button" onClick={() => setShowPast(false)} className={`rounded-full px-3 py-1 ${!showPast ? "bg-ink text-paper" : ""}`}>
          Upcoming
        </button>
        <button type="button" onClick={() => setShowPast(true)} className={`rounded-full px-3 py-1 ${showPast ? "bg-ink text-paper" : ""}`}>
          Past
        </button>
      </div>
      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {tours.length === 0 ? <p className="text-sm text-stone">No visits.</p> : null}
        {tours.map((tour) => (
          <article key={tour.id} className="rounded-2xl border border-line bg-paper p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-display text-xl">{tour.name}</p>
                <p className="text-sm" dir="ltr">
                  {tour.phone}
                </p>
              </div>
              <StatusBadge status={tour.status} />
            </div>
            <p className="mt-3 text-sm font-medium">
              {shortDate(tour.date)} · {tour.time}
            </p>
            <p className="mt-1 text-xs text-stone">
              {tour.eventDate ? `Event ${shortDate(tour.eventDate)}` : "No event date yet"}
              {tour.guests ? ` · ${tour.guests} guests` : ""}
            </p>
            {tour.notes ? <p className="mt-2 rounded-lg bg-ivory p-2 text-xs">{tour.notes}</p> : null}
            <div className="mt-4 flex flex-wrap gap-1.5">
              {STATUSES.map((status) => (
                <button
                  key={status}
                  type="button"
                  onClick={async () => {
                    await api(`/api/admin/tours/${tour.id}`, "PATCH", { status });
                    await reload();
                  }}
                  className={`rounded-full px-2.5 py-1 text-[11px] font-semibold capitalize ${tour.status === status ? "bg-ink text-paper" : "border border-line hover:border-ink"}`}
                >
                  {status}
                </button>
              ))}
              <a
                href={whatsappLink(
                  tour.phone.replace(/^0/, "961"),
                  `Hello ${tour.name.split(" ")[0]}, your visit to ${data.settings.venueName} is confirmed for ${shortDate(tour.date)} at ${tour.time}. ${data.settings.mapsUrl ? `Location: ${data.settings.mapsUrl}` : ""} See you soon!`,
                )}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 rounded-full border border-line px-2.5 py-1 text-[11px] font-semibold hover:border-ink"
              >
                <MessageCircle className="size-3" /> Confirm on WhatsApp
              </a>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
