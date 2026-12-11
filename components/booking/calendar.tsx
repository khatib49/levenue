"use client";

import { ChevronLeft, ChevronRight, LoaderCircle } from "lucide-react";
import { useEffect, useState } from "react";
import { addMonths, monthDates, weekday } from "@/lib/dates";
import { dayMultiplier } from "@/lib/pricing";
import type { DayAvailability, PublicData } from "@/lib/types";
import { useLocale } from "../locale-provider";

type MonthState = { days: DayAvailability[]; window: { first: string; lastMonth: string } };

/** Month calendar with live availability. Each day shows one bar per time slot; full days cannot be picked. */
export function AvailabilityCalendar({
  content,
  spaceId,
  value,
  onChange,
  onDays,
}: {
  content: PublicData;
  spaceId: string;
  value: string;
  onChange: (date: string) => void;
  onDays?: (day: DayAvailability | undefined) => void;
}) {
  const { t, locale } = useLocale();
  const [month, setMonth] = useState(() => (value || new Date().toISOString()).slice(0, 7));
  const [loaded, setLoaded] = useState<{ key: string; result: MonthState | null } | null>(null);
  const key = `${month}|${spaceId}`;
  const loading = loaded?.key !== key;
  const [lastGood, setLastGood] = useState<MonthState | null>(null);
  const shown = loaded?.key === key ? loaded.result : lastGood;
  const state = shown;

  useEffect(() => {
    let cancelled = false;
    fetch(`/api/availability?month=${month}&space=${encodeURIComponent(spaceId)}`)
      .then(async (response) => {
        const result = (await response.json()) as MonthState;
        if (!response.ok || !Array.isArray(result.days)) {
          throw new Error("Availability could not be loaded");
        }
        return result;
      })
      .then((result) => {
        if (!cancelled) {
          setLoaded({ key: `${month}|${spaceId}`, result });
          setLastGood(result);
        }
      })
      .catch(() => !cancelled && setLoaded({ key: `${month}|${spaceId}`, result: null }));
    return () => {
      cancelled = true;
    };
  }, [month, spaceId]);

  useEffect(() => {
    onDays?.(loading ? undefined : state?.days.find((day) => day.date === value));
  }, [state, value, onDays, loading]);

  const firstMonth = (state?.window.first ?? new Date().toISOString()).slice(0, 7);
  const lastMonth = state?.window.lastMonth ?? addMonths(firstMonth, 24);
  const dates = monthDates(month);
  const offset = weekday(dates[0]);
  const slots = content.slots;
  const monthLabel = new Intl.DateTimeFormat(locale === "ar" ? "ar-LB-u-nu-latn" : "en-GB", { month: "long", year: "numeric", timeZone: "UTC" }).format(
    new Date(`${month}-01T00:00:00Z`),
  );
  const dayNames = Array.from({ length: 7 }, (_, index) =>
    new Intl.DateTimeFormat(locale === "ar" ? "ar-LB-u-nu-latn" : "en-GB", { weekday: "narrow", timeZone: "UTC" }).format(new Date(Date.UTC(2024, 0, 7 + index))),
  );

  return (
    <div className="rounded-[1.75rem] border border-line bg-paper p-5 sm:p-7">
      <div className="mb-6 flex items-center justify-between">
        <button
          type="button"
          onClick={() => setMonth(addMonths(month, -1))}
          disabled={month <= firstMonth}
          className="flex size-10 items-center justify-center rounded-full border border-line transition hover:border-ink disabled:opacity-30"
          aria-label="Previous month"
        >
          <ChevronLeft className="size-5 rtl:rotate-180" strokeWidth={1.4} />
        </button>
        <p className="flex items-center gap-2 font-display text-2xl">
          {monthLabel}
          {loading ? <LoaderCircle className="size-4 animate-spin text-stone" /> : null}
        </p>
        <button
          type="button"
          onClick={() => setMonth(addMonths(month, 1))}
          disabled={month >= lastMonth}
          className="flex size-10 items-center justify-center rounded-full border border-line transition hover:border-ink disabled:opacity-30"
          aria-label="Next month"
        >
          <ChevronRight className="size-5 rtl:rotate-180" strokeWidth={1.4} />
        </button>
      </div>
      <div className="grid grid-cols-7 gap-1.5 text-center">
        {dayNames.map((name, index) => (
          <span key={index} className="pb-2 text-[11px] font-medium uppercase text-stone">
            {name}
          </span>
        ))}
        {Array.from({ length: offset }, (_, index) => (
          <span key={`blank-${index}`} />
        ))}
        {dates.map((date) => {
          const day = state?.days.find((entry) => entry.date === date);
          const taken = slots.filter((slot) => day?.slots[slot.id]).length;
          const full = slots.length > 0 && taken === slots.length;
          const disabled = loading || !day || day.closed || full;
          const selected = value === date;
          const { multiplier } = dayMultiplier(content, date);
          return (
            <button
              key={date}
              type="button"
              disabled={disabled}
              onClick={() => onChange(date)}
              className={`relative flex h-12 flex-col sm:h-16 items-center justify-center rounded-xl text-sm transition ${
                selected
                  ? "bg-ink text-paper"
                  : disabled
                    ? "cursor-not-allowed text-stone/40 line-through decoration-stone/30"
                    : "hover:bg-ivory"
              }`}
            >
              <span className="font-medium">{Number(date.slice(8))}</span>
              {!disabled && multiplier > 1.001 ? <span className={`absolute end-1.5 top-1.5 size-1 rounded-full ${selected ? "bg-paper" : "bg-champagne"}`} /> : null}
              {day && !day.closed && slots.length > 1 ? (
                <span className="mt-1 flex gap-0.5">
                  {slots.map((slot) => (
                    <span
                      key={slot.id}
                      className={`h-0.5 w-2 rounded-full ${
                        day.slots[slot.id] ? (selected ? "bg-paper/30" : "bg-line") : selected ? "bg-paper" : "bg-success/70"
                      }`}
                    />
                  ))}
                </span>
              ) : null}
            </button>
          );
        })}
      </div>
      <div className="mt-6 flex flex-wrap gap-x-5 gap-y-2 border-t border-line pt-5 text-xs text-stone">
        <span className="flex items-center gap-2">
          <span className="h-0.5 w-3 rounded-full bg-success/70" />
          {t("available")}
        </span>
        <span className="flex items-center gap-2">
          <span className="h-0.5 w-3 rounded-full bg-line" />
          {t("booked")}
        </span>
        <span className="flex items-center gap-2">
          <span className="size-1.5 rounded-full bg-champagne" />
          {t("priceHigher")}
        </span>
      </div>
    </div>
  );
}
