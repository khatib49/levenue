"use client";

import { Plus, Save, Trash2 } from "lucide-react";
import { useState } from "react";
import type { Data, Pricing, Settings } from "@/lib/types";
import { api } from "./api";
import { BilingualInput, Button, Card, Field, ImageInput, Toggle, inputClass } from "./ui";

const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

function SaveBar({ dirty, busy, message, onSave }: { dirty: boolean; busy: boolean; message: string; onSave: () => void }) {
  return (
    <div className="sticky bottom-0 z-10 mt-4 flex items-center gap-3 bg-ivory/90 py-3 backdrop-blur">
      <Button disabled={!dirty || busy} onClick={onSave}>
        <Save className="size-3.5" /> Save changes
      </Button>
      {message ? <span className="text-xs text-stone">{message}</span> : dirty ? <span className="text-xs text-warn">Unsaved changes</span> : null}
    </div>
  );
}

function useSection<T>(section: string, initial: T, onSaved: (data: Data) => void, pick: (data: Data) => T) {
  const [value, setValue] = useState<T>(() => structuredClone(initial));
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const dirty = JSON.stringify(value) !== JSON.stringify(initial);
  const save = async () => {
    setBusy(true);
    setMessage("");
    try {
      const saved = await api<Data>(`/api/admin/content/${section}`, "PUT", value);
      setValue(structuredClone(pick(saved)));
      onSaved(saved);
      setMessage("Saved ✓");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Failed");
    } finally {
      setBusy(false);
    }
  };
  return { value, setValue, busy, message, dirty, save };
}

export function SettingsView({ data, onSaved }: { data: Data; onSaved: (data: Data) => void }) {
  const { value: s, setValue, busy, message, dirty, save } = useSection<Settings>("settings", data.settings, onSaved, (saved) => saved.settings);
  const set = (patch: Partial<Settings>) => setValue({ ...s, ...patch });
  return (
    <div className="space-y-4">
      <Card title="Online booking">
        <div className="flex flex-wrap gap-6">
          <Toggle checked={s.bookingOpen} onChange={(bookingOpen) => set({ bookingOpen })} label="Accept online requests" />
          <Toggle checked={s.exclusiveVenue} onChange={(exclusiveVenue) => set({ exclusiveVenue })} label="One event per time slot for the whole venue" />
        </div>
        <div className="mt-5 grid gap-4 sm:grid-cols-3">
          <Field label="Deposit (% of total)">
            <input type="number" className={inputClass} value={s.depositPercent} onChange={(event) => set({ depositPercent: Number(event.target.value) })} />
          </Field>
          <Field label="Balance due (days before event)">
            <input type="number" className={inputClass} value={s.balanceDueDays} onChange={(event) => set({ balanceDueDays: Number(event.target.value) })} />
          </Field>
          <Field label="Hold a new request for (hours)" hint="The date shows as taken while you call the client">
            <input type="number" className={inputClass} value={s.holdHours} onChange={(event) => set({ holdHours: Number(event.target.value) })} />
          </Field>
          <Field label="Earliest booking (days from today)">
            <input type="number" className={inputClass} value={s.minNoticeDays} onChange={(event) => set({ minNoticeDays: Number(event.target.value) })} />
          </Field>
          <Field label="Book up to (months ahead)">
            <input type="number" className={inputClass} value={s.maxMonthsAhead} onChange={(event) => set({ maxMonthsAhead: Number(event.target.value) })} />
          </Field>
          <Field label="Currency" hint="USD, LBP, EUR…">
            <input className={inputClass} value={s.currency} onChange={(event) => set({ currency: event.target.value })} />
          </Field>
        </div>
        <Field label="Booking terms (shown before sending a request)" className="mt-4">
          <BilingualInput multiline rows={4} value={s.policies} onChange={(policies) => set({ policies })} />
        </Field>
      </Card>

      <Card title="Venue visits">
        <p className="mb-2 text-xs font-medium text-graphite">Days</p>
        <div className="flex flex-wrap gap-1.5">
          {WEEKDAYS.map((day, index) => {
            const active = s.tourDays.includes(index);
            return (
              <button
                key={day}
                type="button"
                onClick={() => set({ tourDays: active ? s.tourDays.filter((entry) => entry !== index) : [...s.tourDays, index].sort() })}
                className={`rounded-full px-3 py-1.5 text-xs font-semibold ${active ? "bg-ink text-paper" : "border border-line"}`}
              >
                {day.slice(0, 3)}
              </button>
            );
          })}
        </div>
        <p className="mb-2 mt-4 text-xs font-medium text-graphite">Times</p>
        <div className="flex flex-wrap items-center gap-2">
          {s.tourTimes.map((time, index) => (
            <span key={index} className="flex items-center gap-1 rounded-full border border-line ps-1">
              <input type="time" value={time} onChange={(event) => set({ tourTimes: s.tourTimes.map((entry, position) => (position === index ? event.target.value : entry)) })} className="bg-transparent px-2 py-1 text-sm outline-none" />
              <button type="button" onClick={() => set({ tourTimes: s.tourTimes.filter((_, position) => position !== index) })} className="pe-2 text-stone hover:text-danger" aria-label="Remove time">
                <Trash2 className="size-3.5" />
              </button>
            </span>
          ))}
          <Button variant="ghost" onClick={() => set({ tourTimes: [...s.tourTimes, "12:00"] })}>
            <Plus className="size-3.5" /> Time
          </Button>
        </div>
      </Card>

      <Card title="Home page">
        <div className="grid gap-4">
          <Field label="Venue name">
            <input className={inputClass} value={s.venueName} onChange={(event) => set({ venueName: event.target.value })} />
          </Field>
          <Field label="Tagline">
            <BilingualInput value={s.tagline} onChange={(tagline) => set({ tagline })} />
          </Field>
          <Field label="Headline">
            <BilingualInput value={s.heroTitle} onChange={(heroTitle) => set({ heroTitle })} />
          </Field>
          <Field label="Intro">
            <BilingualInput multiline value={s.heroSubtitle} onChange={(heroSubtitle) => set({ heroSubtitle })} />
          </Field>
          <Field label="Cover photo (top of the home page)">
            <ImageInput value={s.heroImage} onChange={(heroImage) => set({ heroImage })} />
          </Field>
          <Field label="About">
            <BilingualInput multiline rows={6} value={s.about} onChange={(about) => set({ about })} />
          </Field>
          <Field label="About photo">
            <ImageInput value={s.aboutImage} onChange={(aboutImage) => set({ aboutImage })} />
          </Field>
          <Field label="Announcement bar (leave empty to hide)" hint="e.g. Summer 2027 dates now open">
            <BilingualInput value={s.announcement} onChange={(announcement) => set({ announcement })} />
          </Field>
        </div>
      </Card>

      <Card title="Contact & social">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Phone (shown)">
            <input dir="ltr" className={inputClass} value={s.phone} onChange={(event) => set({ phone: event.target.value })} />
          </Field>
          <Field label="WhatsApp number" hint="Country code and number, digits only, e.g. 96171450041">
            <input dir="ltr" className={inputClass} value={s.whatsapp} onChange={(event) => set({ whatsapp: event.target.value })} />
          </Field>
          <Field label="Email">
            <input dir="ltr" className={inputClass} value={s.email} onChange={(event) => set({ email: event.target.value })} />
          </Field>
          <Field label="Instagram">
            <input dir="ltr" className={inputClass} value={s.instagram} onChange={(event) => set({ instagram: event.target.value })} />
          </Field>
          <Field label="TikTok">
            <input dir="ltr" className={inputClass} value={s.tiktok} onChange={(event) => set({ tiktok: event.target.value })} />
          </Field>
          <Field label="Linktree">
            <input dir="ltr" className={inputClass} value={s.linktree} onChange={(event) => set({ linktree: event.target.value })} />
          </Field>
          <Field label="Google Maps link">
            <input dir="ltr" className={inputClass} value={s.mapsUrl} onChange={(event) => set({ mapsUrl: event.target.value })} />
          </Field>
          <Field label="Map search (for the embedded map)" hint="The place name or 'lat,lng' as on Google Maps">
            <input dir="ltr" className={inputClass} value={s.mapQuery} onChange={(event) => set({ mapQuery: event.target.value })} />
          </Field>
          <Field label="Address" className="sm:col-span-2">
            <BilingualInput value={s.address} onChange={(address) => set({ address })} />
          </Field>
        </div>
      </Card>
      <SaveBar dirty={dirty} busy={busy} message={message} onSave={save} />
    </div>
  );
}

export function PricingView({ data, onSaved }: { data: Data; onSaved: (data: Data) => void }) {
  const { value: pricing, setValue, busy, message, dirty, save } = useSection<Pricing>("pricing", data.pricing, onSaved, (saved) => saved.pricing);
  return (
    <div className="space-y-4">
      <p className="max-w-2xl text-sm text-stone">
        Venue hire = space price × time-slot factor × weekday factor × season factor. Packages and extras are not affected. A factor of 1 is the normal price, 1.2 is 20% more,
        0.85 is 15% less.
      </p>
      <Card title="Weekdays">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
          {WEEKDAYS.map((day, index) => (
            <Field key={day} label={day}>
              <input
                type="number"
                step={0.05}
                className={inputClass}
                value={pricing.weekdayMultipliers[index]}
                onChange={(event) => setValue({ ...pricing, weekdayMultipliers: pricing.weekdayMultipliers.map((entry, position) => (position === index ? Number(event.target.value) : entry)) })}
              />
            </Field>
          ))}
        </div>
      </Card>
      <Card
        title="Seasons"
        actions={
          <Button
            variant="ghost"
            onClick={() => setValue({ ...pricing, seasons: [...pricing.seasons, { id: Math.random().toString(36).slice(2, 8), name: { en: "", ar: "" }, from: "06-01", to: "09-30", multiplier: 1.1 }] })}
          >
            <Plus className="size-3.5" /> Season
          </Button>
        }
      >
        <p className="mb-3 text-xs text-stone">Dates repeat every year (month-day). A range like 12-20 → 01-05 runs over the new year. Days in two seasons get both factors.</p>
        <div className="space-y-3">
          {pricing.seasons.map((season, index) => {
            const update = (patch: Partial<typeof season>) => setValue({ ...pricing, seasons: pricing.seasons.map((entry, position) => (position === index ? { ...entry, ...patch } : entry)) });
            return (
              <div key={season.id} className="grid items-end gap-3 rounded-xl bg-ivory p-3 sm:grid-cols-[2fr_1fr_1fr_1fr_auto]">
                <Field label="Name">
                  <BilingualInput value={season.name} onChange={(name) => update({ name })} />
                </Field>
                <Field label="From (MM-DD)">
                  <input className={inputClass} value={season.from} onChange={(event) => update({ from: event.target.value })} />
                </Field>
                <Field label="To (MM-DD)">
                  <input className={inputClass} value={season.to} onChange={(event) => update({ to: event.target.value })} />
                </Field>
                <Field label="Factor">
                  <input type="number" step={0.05} className={inputClass} value={season.multiplier} onChange={(event) => update({ multiplier: Number(event.target.value) })} />
                </Field>
                <button type="button" onClick={() => setValue({ ...pricing, seasons: pricing.seasons.filter((_, position) => position !== index) })} className="mb-2 text-stone hover:text-danger" aria-label="Remove season">
                  <Trash2 className="size-4" />
                </button>
              </div>
            );
          })}
        </div>
      </Card>
      <SaveBar dirty={dirty} busy={busy} message={message} onSave={save} />
    </div>
  );
}
