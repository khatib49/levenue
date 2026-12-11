"use client";

import Link from "next/link";
import { ArrowLeft, ArrowRight, Check, Minus, Plus, Users } from "lucide-react";
import { useCallback, useMemo, useState } from "react";
import { formatMoney, whatsappLink } from "@/lib/i18n";
import { buildQuote, dayMultiplier } from "@/lib/pricing";
import type { BookingRequest, Customer, DayAvailability, PublicData } from "@/lib/types";
import { WhatsAppIcon } from "../brand-icons";
import { EventIcon } from "../event-icon";
import { Frame } from "../frame";
import { AvailabilityCalendar } from "./calendar";
import { useLocale } from "../locale-provider";

type Initial = { date?: string; type?: string; space?: string; package?: string };

const STEPS = ["stepEvent", "stepSpace", "stepDate", "stepPackage", "stepExtras", "stepDetails"] as const;

const inputClass = "w-full rounded-2xl border border-line bg-paper px-5 py-4 text-[15px] outline-none transition focus:border-ink";

export function BookingWizard({ content, initial }: { content: PublicData; initial: Initial }) {
  const { t, p, date: formatDate, locale } = useLocale();
  const { settings } = content;
  const currency = settings.currency;
  const [step, setStep] = useState(() => (content.eventTypes.some((entry) => entry.id === initial.type) ? 1 : 0));
  const [request, setRequest] = useState<BookingRequest>(() => ({
    eventTypeId: content.eventTypes.some((entry) => entry.id === initial.type) ? initial.type! : "",
    date: initial.date && /^\d{4}-\d{2}-\d{2}$/.test(initial.date) ? initial.date : "",
    slotId: "",
    spaceId: content.spaces.some((entry) => entry.id === initial.space) ? initial.space! : content.spaces.length === 1 ? content.spaces[0].id : "",
    guests: 150,
    packageId: content.packages.some((entry) => entry.id === initial.package) ? initial.package! : "",
    addOns: [],
  }));
  const [customer, setCustomer] = useState<Customer>({ name: "", partnerName: "", phone: "", email: "", notes: "", heardFrom: "" });
  const [agreed, setAgreed] = useState(false);
  const [dayInfo, setDayInfo] = useState<DayAvailability | undefined>();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [doneRef, setDoneRef] = useState("");

  const update = (patch: Partial<BookingRequest>) => setRequest((current) => ({ ...current, ...patch }));
  const quote = useMemo(() => buildQuote(content, request), [content, request]);
  const space = content.spaces.find((entry) => entry.id === request.spaceId);
  const slot = content.slots.find((entry) => entry.id === request.slotId);
  const eventType = content.eventTypes.find((entry) => entry.id === request.eventTypeId);
  const chosenPackage = content.packages.find((entry) => entry.id === request.packageId);
  const onDays = useCallback((day: DayAvailability | undefined) => setDayInfo(day), []);

  const guestProblem = space
    ? request.guests > space.maxGuests
      ? `${t("tooManyGuests")} ${space.maxGuests} ${t("guests")}`
      : request.guests < space.minGuests
        ? `${t("fewGuests")} ${space.minGuests} ${t("guests")}`
        : ""
    : "";

  const canContinue = [
    Boolean(request.eventTypeId),
    Boolean(request.spaceId) && request.guests > 0 && !guestProblem,
    Boolean(request.date && request.slotId && dayInfo && !dayInfo.closed && !dayInfo.slots[request.slotId]),
    true,
    true,
    customer.name.trim().length > 1 && customer.phone.replace(/\D/g, "").length >= 7 && agreed,
  ][step];

  const addOnQty = (id: string) => request.addOns.find((entry) => entry.id === id)?.qty ?? 0;
  const setAddOn = (id: string, qty: number) =>
    update({ addOns: qty <= 0 ? request.addOns.filter((entry) => entry.id !== id) : [...request.addOns.filter((entry) => entry.id !== id), { id, qty }] });

  async function submit() {
    setSubmitting(true);
    setError("");
    try {
      const response = await fetch("/api/bookings", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ ...request, customer }),
      });
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.message || t("error"));
      }
      setDoneRef(result.ref);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : t("error"));
      if (String(caught).includes("taken")) {
        setStep(2);
      }
    } finally {
      setSubmitting(false);
    }
  }

  if (!settings.bookingOpen) {
    return (
      <div className="mx-auto max-w-xl py-20 text-center">
        <p className="font-display text-3xl">{t("bookingPaused")}</p>
        <a href={`https://wa.me/${settings.whatsapp}`} className="tracking-caps mt-10 inline-flex items-center gap-3 rounded-full bg-ink px-7 py-4 text-[11px] font-semibold uppercase text-paper">
          <WhatsAppIcon className="size-5" />
          {t("whatsappUs")}
        </a>
      </div>
    );
  }

  if (doneRef) {
    const message = [
      `Hello ${settings.venueName}! I just sent a booking request.`,
      `Ref: ${doneRef}`,
      `${eventType?.name.en ?? ""} · ${formatDate(request.date)} · ${slot?.name.en ?? ""}`,
      `${space?.name.en ?? ""} · ${request.guests} guests`,
      `Name: ${customer.name}${customer.partnerName ? ` & ${customer.partnerName}` : ""}`,
    ].join("\n");
    return (
      <div className="reveal mx-auto max-w-xl py-16 text-center">
        <span className="mx-auto flex size-20 items-center justify-center rounded-full bg-ink text-paper">
          <Check className="size-9" strokeWidth={1.5} />
        </span>
        <h1 className="mt-8 font-display text-5xl">{t("requestSent")}</h1>
        <p className="mt-4 text-graphite/80">{t("requestSentLead")}</p>
        <div className="mt-10 rounded-[1.75rem] border border-line p-8">
          <p className="tracking-caps text-[11px] uppercase text-stone">{t("yourRef")}</p>
          <p dir="ltr" className="mt-3 font-display text-4xl tracking-wide">
            {doneRef}
          </p>
          <p className="mt-2 text-sm text-stone">{t("saveRef")}</p>
        </div>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Link href={`/booking/${doneRef}`} className="tracking-caps rounded-full bg-ink px-7 py-4 text-[11px] font-semibold uppercase text-paper">
            {t("viewBooking")}
          </Link>
          {settings.whatsapp ? (
            <a
              href={whatsappLink(settings.whatsapp, message)}
              target="_blank"
              rel="noreferrer"
              className="tracking-caps inline-flex items-center justify-center gap-2 rounded-full border border-ink px-7 py-4 text-[11px] font-semibold uppercase"
            >
              <WhatsAppIcon className="size-4" />
              {t("sendOnWhatsapp")}
            </a>
          ) : null}
        </div>
      </div>
    );
  }

  return (
    <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_360px]">
      <div className="min-w-0">
        <ol className="no-scrollbar mb-10 flex gap-2 overflow-x-auto">
          {STEPS.map((key, index) => (
            <li key={key} className="shrink-0">
              <button
                type="button"
                disabled={index > step}
                onClick={() => setStep(index)}
                className={`tracking-caps flex items-center gap-2 rounded-full px-4 py-2 text-[10px] font-semibold uppercase transition ${
                  index === step ? "bg-ink text-paper" : index < step ? "bg-ivory text-ink hover:bg-mist" : "text-stone"
                }`}
              >
                <span>{index < step ? <Check className="size-3" /> : index + 1}</span>
                {t(key)}
              </button>
            </li>
          ))}
        </ol>

        <div key={step} className="reveal">
          {step === 0 ? (
            <section>
              <h2 className="font-display text-4xl">{t("whatCelebrating")}</h2>
              <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3">
                {content.eventTypes.map((type) => {
                  const active = request.eventTypeId === type.id;
                  return (
                    <button
                      key={type.id}
                      type="button"
                      onClick={() => {
                        update({ eventTypeId: type.id });
                        setStep(1);
                      }}
                      className={`flex flex-col items-start gap-6 rounded-[1.5rem] border p-6 text-start transition ${active ? "border-ink bg-ink text-paper" : "border-line hover:border-ink"}`}
                    >
                      <EventIcon name={type.icon} className="size-7" />
                      <span className="font-display text-xl">{p(type.name)}</span>
                    </button>
                  );
                })}
              </div>
            </section>
          ) : null}

          {step === 1 ? (
            <section>
              <h2 className="font-display text-4xl">{t("chooseSpace")}</h2>
              <div className="mt-8 grid gap-4 sm:grid-cols-2">
                {content.spaces.map((entry) => {
                  const active = request.spaceId === entry.id;
                  return (
                    <button
                      key={entry.id}
                      type="button"
                      onClick={() => update({ spaceId: entry.id, slotId: "" })}
                      className={`overflow-hidden rounded-[1.5rem] border text-start transition ${active ? "border-ink ring-2 ring-ink" : "border-line hover:border-ink"}`}
                    >
                      <div className="aspect-[16/9]">
                        <Frame src={entry.image} alt={p(entry.name)} tone="dark" />
                      </div>
                      <div className="p-5">
                        <div className="flex items-center justify-between gap-3">
                          <span className="font-display text-xl">{p(entry.name)}</span>
                          {active ? <Check className="size-5" /> : null}
                        </div>
                        <p className="mt-1 flex items-center gap-2 text-sm text-stone">
                          <Users className="size-4" strokeWidth={1.4} />
                          {entry.minGuests}–{entry.maxGuests} {t("guests")} · {t(entry.kind)}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
              <h3 className="mt-12 font-display text-2xl">{t("howManyGuests")}</h3>
              <div className="mt-5 flex items-center gap-4">
                <button
                  type="button"
                  onClick={() => update({ guests: Math.max(1, request.guests - 10) })}
                  className="flex size-12 items-center justify-center rounded-full border border-line hover:border-ink"
                  aria-label="−10"
                >
                  <Minus className="size-5" strokeWidth={1.4} />
                </button>
                <input
                  type="number"
                  inputMode="numeric"
                  min={1}
                  value={request.guests || ""}
                  onChange={(event) => update({ guests: Math.max(0, Math.round(Number(event.target.value))) })}
                  className="w-32 rounded-2xl border border-line py-3 text-center font-display text-3xl outline-none focus:border-ink"
                />
                <button
                  type="button"
                  onClick={() => update({ guests: request.guests + 10 })}
                  className="flex size-12 items-center justify-center rounded-full border border-line hover:border-ink"
                  aria-label="+10"
                >
                  <Plus className="size-5" strokeWidth={1.4} />
                </button>
              </div>
              {space ? (
                <input
                  type="range"
                  min={Math.max(1, space.minGuests)}
                  max={space.maxGuests}
                  step={5}
                  value={Math.min(space.maxGuests, Math.max(space.minGuests, request.guests))}
                  onChange={(event) => update({ guests: Number(event.target.value) })}
                  className="mt-6 w-full max-w-md accent-ink"
                />
              ) : null}
              {guestProblem ? <p className="mt-3 text-sm text-danger">{guestProblem}</p> : null}
            </section>
          ) : null}

          {step === 2 ? (
            <section>
              <h2 className="font-display text-4xl">{t("pickDate")}</h2>
              <div className="mt-8">
                <AvailabilityCalendar content={content} spaceId={request.spaceId} value={request.date} onChange={(date) => update({ date, slotId: "" })} onDays={onDays} />
              </div>
              {request.date ? (
                <div className="mt-8">
                  <h3 className="font-display text-2xl">
                    {t("pickTime")} · <span className="text-stone">{formatDate(request.date)}</span>
                  </h3>
                  <div className="mt-5 grid gap-3 sm:grid-cols-2">
                    {content.slots.map((entry) => {
                      const state = dayInfo?.slots[entry.id];
                      const active = request.slotId === entry.id;
                      return (
                        <button
                          key={entry.id}
                          type="button"
                          disabled={Boolean(state) || !dayInfo || dayInfo.closed}
                          onClick={() => update({ slotId: entry.id })}
                          className={`flex items-center justify-between rounded-[1.25rem] border p-5 text-start transition disabled:cursor-not-allowed disabled:opacity-40 ${active ? "border-ink bg-ink text-paper" : "border-line hover:border-ink"}`}
                        >
                          <span>
                            <span className="block font-display text-xl">{p(entry.name)}</span>
                            <span dir="ltr" className={`text-sm ${active ? "text-paper/70" : "text-stone"}`}>
                              {entry.start} – {entry.end}
                            </span>
                          </span>
                          <span className="tracking-caps text-[10px] font-semibold uppercase">{state ? t(state) : t("available")}</span>
                        </button>
                      );
                    })}
                  </div>
                  {dayMultiplier(content, request.date).notes.length > 0 ? (
                    <p className="mt-4 text-xs text-stone">
                      {dayMultiplier(content, request.date)
                        .notes.map((note) => p(note))
                        .join(" · ")}
                    </p>
                  ) : null}
                </div>
              ) : null}
            </section>
          ) : null}

          {step === 3 ? (
            <section>
              <h2 className="font-display text-4xl">{t("choosePackageTitle")}</h2>
              <div className="mt-8 space-y-4">
                {content.packages.map((entry) => {
                  const active = request.packageId === entry.id;
                  return (
                    <button
                      key={entry.id}
                      type="button"
                      onClick={() => update({ packageId: active ? "" : entry.id })}
                      className={`block w-full rounded-[1.5rem] border p-6 text-start transition ${active ? "border-ink bg-ink text-paper" : "border-line hover:border-ink"}`}
                    >
                      <div className="flex flex-wrap items-baseline justify-between gap-3">
                        <span className="font-display text-2xl">
                          {p(entry.name)}
                          {entry.featured ? <span className="tracking-caps ms-3 align-middle text-[10px] font-semibold uppercase text-champagne">{t("mostLoved")}</span> : null}
                        </span>
                        <span>
                          <span className="font-display text-2xl">{formatMoney(entry.pricePerGuest, currency)}</span>
                          <span className={`ms-1 text-xs ${active ? "text-paper/60" : "text-stone"}`}>{t("perGuest")}</span>
                        </span>
                      </div>
                      <p className={`mt-2 text-sm ${active ? "text-paper/70" : "text-graphite/75"}`}>{p(entry.description)}</p>
                      <ul className="mt-4 grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
                        {entry.includes.map((item, index) => (
                          <li key={index} className="flex gap-2">
                            <Check className="mt-0.5 size-4 shrink-0 opacity-70" />
                            {p(item)}
                          </li>
                        ))}
                      </ul>
                      {entry.minGuests > request.guests ? (
                        <p className={`mt-4 text-xs ${active ? "text-paper/60" : "text-stone"}`}>
                          {t("minGuests")} {entry.minGuests} {t("guests")}
                        </p>
                      ) : null}
                    </button>
                  );
                })}
                <button
                  type="button"
                  onClick={() => update({ packageId: "" })}
                  className={`block w-full rounded-[1.5rem] border border-dashed p-6 text-start transition ${request.packageId === "" ? "border-ink" : "border-line hover:border-ink"}`}
                >
                  <span className="flex items-center gap-3">
                    {request.packageId === "" ? <Check className="size-4" /> : null}
                    {t("noPackage")}
                  </span>
                </button>
              </div>
            </section>
          ) : null}

          {step === 4 ? (
            <section>
              <h2 className="font-display text-4xl">{t("addExtras")}</h2>
              <div className="mt-8 grid gap-3 sm:grid-cols-2">
                {content.addOns.map((addOn) => {
                  const qty = addOnQty(addOn.id);
                  const active = qty > 0;
                  return (
                    <div key={addOn.id} className={`flex flex-col rounded-[1.25rem] border p-5 transition ${active ? "border-ink bg-ivory" : "border-line"}`}>
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="tracking-caps text-[10px] uppercase text-stone">{p(addOn.category)}</p>
                          <p className="mt-1 font-display text-lg">{p(addOn.name)}</p>
                        </div>
                        <span className="shrink-0 text-sm">
                          {formatMoney(addOn.price, currency)}
                          {addOn.unit === "per_guest" ? <span className="text-xs text-stone"> / {t("perGuest")}</span> : null}
                        </span>
                      </div>
                      <p className="mt-2 flex-1 text-sm text-graphite/70">{p(addOn.description)}</p>
                      <div className="mt-4 flex items-center justify-end gap-2">
                        {active && addOn.unit === "flat" ? (
                          <>
                            <button type="button" onClick={() => setAddOn(addOn.id, qty - 1)} className="flex size-9 items-center justify-center rounded-full border border-line hover:border-ink" aria-label="−">
                              <Minus className="size-4" />
                            </button>
                            <span className="w-6 text-center font-medium">{qty}</span>
                            <button type="button" onClick={() => setAddOn(addOn.id, qty + 1)} className="flex size-9 items-center justify-center rounded-full border border-line hover:border-ink" aria-label="+">
                              <Plus className="size-4" />
                            </button>
                          </>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setAddOn(addOn.id, active ? 0 : 1)}
                            className={`tracking-caps flex items-center gap-2 rounded-full px-4 py-2 text-[10px] font-semibold uppercase transition ${active ? "bg-ink text-paper" : "border border-ink hover:bg-ink hover:text-paper"}`}
                          >
                            {active ? <Check className="size-3.5" /> : <Plus className="size-3.5" />}
                            {active ? t("extras") : t("addExtras")}
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          ) : null}

          {step === 5 ? (
            <section>
              <h2 className="font-display text-4xl">{t("yourDetails")}</h2>
              <div className="mt-8 grid gap-4 sm:grid-cols-2">
                <label className="block">
                  <span className="mb-2 block text-sm text-stone">{t("yourName")} *</span>
                  <input className={inputClass} value={customer.name} onChange={(event) => setCustomer({ ...customer, name: event.target.value })} autoComplete="name" />
                </label>
                <label className="block">
                  <span className="mb-2 block text-sm text-stone">{t("partnerName")}</span>
                  <input className={inputClass} value={customer.partnerName} onChange={(event) => setCustomer({ ...customer, partnerName: event.target.value })} />
                </label>
                <label className="block">
                  <span className="mb-2 block text-sm text-stone">{t("phone")} *</span>
                  <input
                    dir="ltr"
                    className={inputClass}
                    type="tel"
                    placeholder="+961 …"
                    value={customer.phone}
                    onChange={(event) => setCustomer({ ...customer, phone: event.target.value })}
                    autoComplete="tel"
                  />
                </label>
                <label className="block">
                  <span className="mb-2 block text-sm text-stone">{t("email")}</span>
                  <input dir="ltr" className={inputClass} type="email" value={customer.email} onChange={(event) => setCustomer({ ...customer, email: event.target.value })} autoComplete="email" />
                </label>
                <label className="block sm:col-span-2">
                  <span className="mb-2 block text-sm text-stone">{t("notes")}</span>
                  <textarea rows={4} className={inputClass} value={customer.notes} onChange={(event) => setCustomer({ ...customer, notes: event.target.value })} />
                </label>
                <div className="block sm:col-span-2" role="group" aria-label={t("heardFrom")}>
                  <span className="mb-2 block text-sm text-stone">{t("heardFrom")}</span>
                  <div className="flex flex-wrap gap-2">
                    {["Instagram", "TikTok", "Google", locale === "ar" ? "صديق" : "Friend", locale === "ar" ? "حضرت مناسبة هنا" : "Attended an event"].map((source) => (
                      <button
                        key={source}
                        type="button"
                        onClick={() => setCustomer({ ...customer, heardFrom: customer.heardFrom === source ? "" : source })}
                        className={`rounded-full px-4 py-2 text-sm transition ${customer.heardFrom === source ? "bg-ink text-paper" : "border border-line hover:border-ink"}`}
                      >
                        {source}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
              {p(settings.policies) ? (
                <div className="mt-8 rounded-[1.25rem] bg-ivory p-6 text-sm text-graphite/85">
                  <p className="tracking-caps mb-2 text-[10px] font-semibold uppercase text-stone">{t("policiesTitle")}</p>
                  <p className="whitespace-pre-line">{p(settings.policies)}</p>
                </div>
              ) : null}
              <label className="mt-6 flex cursor-pointer items-center gap-3 text-sm">
                <input type="checkbox" checked={agreed} onChange={(event) => setAgreed(event.target.checked)} className="size-5 accent-ink" />
                {t("agree")}
              </label>
            </section>
          ) : null}
        </div>

        {error ? <p className="mt-6 rounded-2xl bg-danger/10 px-5 py-4 text-sm text-danger">{error}</p> : null}

        <div className="mt-12 flex items-center justify-between gap-4 border-t border-line pt-6">
          <button
            type="button"
            onClick={() => setStep(Math.max(0, step - 1))}
            className={`tracking-caps flex items-center gap-2 text-[11px] font-semibold uppercase ${step === 0 ? "invisible" : ""}`}
          >
            <ArrowLeft className="size-4 rtl:rotate-180" />
            {t("back")}
          </button>
          {step < STEPS.length - 1 ? (
            <button
              type="button"
              disabled={!canContinue}
              onClick={() => setStep(step + 1)}
              className="tracking-caps flex items-center gap-2 rounded-full bg-ink px-8 py-4 text-[11px] font-semibold uppercase text-paper transition hover:bg-graphite disabled:opacity-30"
            >
              {t("next")}
              <ArrowRight className="size-4 rtl:rotate-180" />
            </button>
          ) : (
            <button
              type="button"
              disabled={!canContinue || submitting}
              onClick={submit}
              className="tracking-caps flex items-center gap-2 rounded-full bg-ink px-8 py-4 text-[11px] font-semibold uppercase text-paper transition hover:bg-graphite disabled:opacity-30"
            >
              {submitting ? t("sending") : t("sendRequest")}
            </button>
          )}
        </div>
      </div>

      <aside className="lg:sticky lg:top-28 lg:self-start">
        <div className="rounded-[1.75rem] bg-night p-7 text-white">
          <p className="tracking-caps text-[10px] uppercase text-white/50">{t("yourEvent")}</p>
          <dl className="mt-5 space-y-3 text-sm">
            {[
              [t("occasion"), eventType ? p(eventType.name) : ""],
              [t("space"), space ? p(space.name) : ""],
              [t("guestsLabel"), request.guests ? String(request.guests) : ""],
              [t("stepDate"), request.date ? formatDate(request.date, { day: "numeric", month: "short", year: "numeric", weekday: "short" }) : ""],
              [t("time"), slot ? `${p(slot.name)} · ${slot.start}` : ""],
              [t("package"), chosenPackage ? p(chosenPackage.name) : ""],
            ].map(([label, value]) => (
              <div key={label} className="flex justify-between gap-4">
                <dt className="text-white/50">{label}</dt>
                <dd className={value ? "text-end" : "text-end text-white/30"}>{value || "—"}</dd>
              </div>
            ))}
          </dl>
          {quote.lines.length > 0 ? (
            <ul className="mt-6 space-y-2 border-t border-white/10 pt-5 text-sm">
              {quote.lines.map((line) => (
                <li key={line.key} className="flex justify-between gap-4">
                  <span className="text-white/70">{p(line.label)}</span>
                  <span>{formatMoney(line.amount, currency)}</span>
                </li>
              ))}
            </ul>
          ) : null}
          <div className="mt-6 border-t border-white/10 pt-5">
            <div className="flex items-baseline justify-between">
              <span className="text-sm text-white/60">{t("estimate")}</span>
              <span className="font-display text-4xl">{formatMoney(quote.total, currency)}</span>
            </div>
            {quote.deposit > 0 ? (
              <div className="mt-2 flex justify-between text-sm text-white/60">
                <span>
                  {t("deposit")} ({settings.depositPercent}%)
                </span>
                <span>{formatMoney(quote.deposit, currency)}</span>
              </div>
            ) : null}
            <p className="mt-4 text-xs text-white/40">{t("estimateNote")}</p>
          </div>
        </div>
        {settings.whatsapp ? (
          <a
            href={`https://wa.me/${settings.whatsapp}`}
            target="_blank"
            rel="noreferrer"
            className="mt-4 flex items-center justify-center gap-2 rounded-full border border-line py-3 text-sm transition hover:border-ink"
          >
            <WhatsAppIcon className="size-4" />
            {t("whatsappUs")}
          </a>
        ) : null}
      </aside>
    </div>
  );
}
