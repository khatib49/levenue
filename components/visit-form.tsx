"use client";

import { Check, LoaderCircle } from "lucide-react";
import { useEffect, useState } from "react";
import { addDays, todayInBeirut, weekday } from "@/lib/dates";
import type { Settings } from "@/lib/types";
import { useLocale } from "./locale-provider";

const inputClass = "w-full rounded-2xl border border-line bg-paper px-5 py-4 outline-none transition focus:border-ink";

/** Booking a visit of the venue: a day strip, the free times of that day, then name and phone. */
export function VisitForm({ settings }: { settings: Settings }) {
  const { t, date: formatDate, locale } = useLocale();
  const days = Array.from({ length: 28 }, (_, index) => addDays(todayInBeirut(), index + 1)).filter((day) => settings.tourDays.includes(weekday(day)));
  const [date, setDate] = useState(days[0] ?? "");
  const [loadedTimes, setLoadedTimes] = useState<{ date: string; times: string[] } | null>(null);
  const times = loadedTimes?.date === date ? loadedTimes.times : null;
  const [time, setTime] = useState("");
  const [form, setForm] = useState({ name: "", phone: "", guests: "", eventDate: "", notes: "" });
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState<{ ref: string; date: string; time: string } | null>(null);

  useEffect(() => {
    if (!date) {
      return;
    }
    let cancelled = false;
    fetch(`/api/tours/times?date=${date}`)
      .then((response) => response.json())
      .then((result) => !cancelled && setLoadedTimes({ date, times: result.times ?? [] }))
      .catch(() => !cancelled && setLoadedTimes({ date, times: [] }));
    return () => {
      cancelled = true;
    };
  }, [date]);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setSending(true);
    setError("");
    try {
      const response = await fetch("/api/tours", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ ...form, date, time }),
      });
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.message);
      }
      setDone(result);
    } catch (caught) {
      setError(caught instanceof Error && caught.message ? caught.message : t("error"));
    } finally {
      setSending(false);
    }
  }

  if (done) {
    return (
      <div className="reveal mx-auto max-w-lg py-16 text-center">
        <span className="mx-auto flex size-20 items-center justify-center rounded-full bg-ink text-paper">
          <Check className="size-9" strokeWidth={1.5} />
        </span>
        <h1 className="mt-8 font-display text-5xl">{t("visitBooked")}</h1>
        <p className="mt-6 font-display text-2xl">
          {formatDate(done.date)} · <span dir="ltr">{done.time}</span>
        </p>
        <p className="mt-4 text-graphite/75">{t("visitBookedLead")}</p>
        <p dir="ltr" className="tracking-caps mt-6 text-[11px] uppercase text-stone">
          {done.ref}
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl">
      <div className="text-center">
        <h1 className="font-display text-5xl sm:text-6xl">{t("visitTitle")}</h1>
        <p className="mx-auto mt-5 max-w-xl text-graphite/75">{t("visitLead")}</p>
      </div>
      <form onSubmit={submit} className="mt-14 space-y-10">
        <div>
          <p className="mb-4 font-display text-2xl">{t("visitDate")}</p>
          <div className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 pb-2">
            {days.map((day) => (
              <button
                key={day}
                type="button"
                onClick={() => {
                  setDate(day);
                  setTime("");
                }}
                className={`flex w-20 shrink-0 flex-col items-center rounded-2xl border py-4 transition ${date === day ? "border-ink bg-ink text-paper" : "border-line hover:border-ink"}`}
              >
                <span className="text-[11px] uppercase opacity-60">{formatDate(day, { weekday: "short" })}</span>
                <span className="font-display text-2xl">{Number(day.slice(8))}</span>
                <span className="text-[11px] opacity-60">{formatDate(day, { month: "short" })}</span>
              </button>
            ))}
          </div>
        </div>
        <div>
          <p className="mb-4 font-display text-2xl">{t("visitTime")}</p>
          {times === null ? (
            <LoaderCircle className="size-5 animate-spin text-stone" />
          ) : times.length === 0 ? (
            <p className="text-stone">{t("noVisitTimes")}</p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {times.map((entry) => (
                <button
                  key={entry}
                  type="button"
                  dir="ltr"
                  onClick={() => setTime(entry)}
                  className={`rounded-full px-6 py-3 transition ${time === entry ? "bg-ink text-paper" : "border border-line hover:border-ink"}`}
                >
                  {entry}
                </button>
              ))}
            </div>
          )}
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <label>
            <span className="mb-2 block text-sm text-stone">{t("yourName")} *</span>
            <input required className={inputClass} value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} />
          </label>
          <label>
            <span className="mb-2 block text-sm text-stone">{t("phone")} *</span>
            <input required dir="ltr" type="tel" className={inputClass} value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} />
          </label>
          <label>
            <span className="mb-2 block text-sm text-stone">{t("eventDateOptional")}</span>
            <input type="date" className={inputClass} value={form.eventDate} onChange={(event) => setForm({ ...form, eventDate: event.target.value })} />
          </label>
          <label>
            <span className="mb-2 block text-sm text-stone">{t("expectedGuests")}</span>
            <input type="number" min={0} className={inputClass} value={form.guests} onChange={(event) => setForm({ ...form, guests: event.target.value })} />
          </label>
          <label className="sm:col-span-2">
            <span className="mb-2 block text-sm text-stone">{t("notes")}</span>
            <textarea rows={3} className={inputClass} value={form.notes} onChange={(event) => setForm({ ...form, notes: event.target.value })} />
          </label>
        </div>
        {error ? <p className="rounded-2xl bg-danger/10 px-5 py-4 text-sm text-danger">{error}</p> : null}
        <button
          type="submit"
          disabled={!time || sending}
          lang={locale}
          className="tracking-caps w-full rounded-full bg-ink py-5 text-[11px] font-semibold uppercase text-paper transition hover:bg-graphite disabled:opacity-30"
        >
          {sending ? t("sending") : t("bookVisit")}
        </button>
      </form>
    </div>
  );
}
