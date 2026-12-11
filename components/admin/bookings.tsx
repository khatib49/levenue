"use client";

import { Download, ExternalLink, MessageCircle, Plus, Search, Trash2, X } from "lucide-react";
import { useMemo, useState } from "react";
import { todayInBeirut } from "@/lib/dates";
import { buildQuote } from "@/lib/pricing";
import type { Booking, BookingRequest, BookingStatus, Data, PaymentMethod } from "@/lib/types";
import { api } from "./api";
import { customerMessages, figures, money, nameOf, shortDate } from "./helpers";
import { Button, Card, Field, StatusBadge, inputClass } from "./ui";

const STATUSES: BookingStatus[] = ["pending", "confirmed", "completed", "cancelled", "declined"];
const METHODS: PaymentMethod[] = ["cash", "transfer", "whish", "omt", "card", "other"];

function publicOf(data: Data) {
  const { bookings: _b, tours: _t, blocked: _x, ...content } = data;
  void _b;
  void _t;
  void _x;
  return content;
}

/** Date, time, space, guests, package and extras: used to add a booking and to change one. */
function RequestFields({ data, value, onChange }: { data: Data; value: BookingRequest; onChange: (value: BookingRequest) => void }) {
  const set = (patch: Partial<BookingRequest>) => onChange({ ...value, ...patch });
  const qty = (id: string) => value.addOns.find((entry) => entry.id === id)?.qty ?? 0;
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <Field label="Occasion">
        <select className={inputClass} value={value.eventTypeId} onChange={(event) => set({ eventTypeId: event.target.value })}>
          <option value="">Choose…</option>
          {data.eventTypes.map((entry) => (
            <option key={entry.id} value={entry.id}>
              {entry.name.en}
            </option>
          ))}
        </select>
      </Field>
      <Field label="Date">
        <input type="date" className={inputClass} value={value.date} onChange={(event) => set({ date: event.target.value })} />
      </Field>
      <Field label="Time">
        <select className={inputClass} value={value.slotId} onChange={(event) => set({ slotId: event.target.value })}>
          <option value="">Choose…</option>
          {data.slots.map((entry) => (
            <option key={entry.id} value={entry.id}>
              {entry.name.en} ({entry.start}–{entry.end})
            </option>
          ))}
        </select>
      </Field>
      <Field label="Space">
        <select className={inputClass} value={value.spaceId} onChange={(event) => set({ spaceId: event.target.value })}>
          <option value="">Choose…</option>
          {data.spaces.map((entry) => (
            <option key={entry.id} value={entry.id}>
              {entry.name.en} (up to {entry.maxGuests})
            </option>
          ))}
        </select>
      </Field>
      <Field label="Guests">
        <input type="number" min={1} className={inputClass} value={value.guests || ""} onChange={(event) => set({ guests: Number(event.target.value) })} />
      </Field>
      <Field label="Package">
        <select className={inputClass} value={value.packageId} onChange={(event) => set({ packageId: event.target.value })}>
          <option value="">None</option>
          {data.packages.map((entry) => (
            <option key={entry.id} value={entry.id}>
              {entry.name.en} ({money(data, entry.pricePerGuest)}/guest)
            </option>
          ))}
        </select>
      </Field>
      <div className="sm:col-span-2">
        <p className="mb-1.5 text-xs font-medium text-graphite">Extras</p>
        <div className="flex flex-wrap gap-2">
          {data.addOns.map((addOn) => {
            const count = qty(addOn.id);
            return (
              <span key={addOn.id} className={`inline-flex items-center gap-1 rounded-full border text-xs ${count ? "border-ink bg-ink text-paper" : "border-line"}`}>
                <button
                  type="button"
                  className="px-3 py-1.5"
                  onClick={() =>
                    set({ addOns: count ? value.addOns.filter((entry) => entry.id !== addOn.id) : [...value.addOns, { id: addOn.id, qty: 1 }] })
                  }
                >
                  {addOn.name.en}
                </button>
                {count && addOn.unit === "flat" ? (
                  <input
                    type="number"
                    min={1}
                    max={20}
                    value={count}
                    onChange={(event) => set({ addOns: value.addOns.map((entry) => (entry.id === addOn.id ? { ...entry, qty: Math.max(1, Number(event.target.value)) } : entry)) })}
                    className="me-1 w-10 rounded-full bg-paper/20 px-1 text-center"
                  />
                ) : null}
              </span>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function BookingDrawer({ data, booking, onClose, onSaved }: { data: Data; booking: Booking; onClose: () => void; onSaved: (data?: Booking) => void }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState(false);
  const [request, setRequest] = useState<BookingRequest>(booking);
  const [customer, setCustomer] = useState(booking.customer);
  const [notes, setNotes] = useState(booking.adminNotes);
  const [agreed, setAgreed] = useState(booking.agreedTotal === null ? "" : String(booking.agreedTotal));
  const [payment, setPayment] = useState({ amount: "", method: "cash" as PaymentMethod, date: todayInBeirut(), note: "" });
  const { total, paid, balance, balanceDue } = figures(data, booking);

  /** Runs a change and reports whether it worked. */
  async function run(work: () => Promise<Booking | void>): Promise<boolean> {
    setBusy(true);
    setError("");
    try {
      const result = await work();
      onSaved(result ?? undefined);
      return true;
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Failed");
      return false;
    } finally {
      setBusy(false);
    }
  }
  /** Saves a change; when another request is on hold for the same date, asks before going ahead. */
  const patch = (body: Record<string, unknown>) =>
    run(async () => {
      try {
        return await api<Booking>(`/api/admin/bookings/${booking.id}`, "PATCH", body);
      } catch (caught) {
        const message = caught instanceof Error ? caught.message : "";
        if (message.startsWith("ON_HOLD: ") && confirm(message.slice(9))) {
          return api<Booking>(`/api/admin/bookings/${booking.id}`, "PATCH", { ...body, force: true });
        }
        throw new Error(message.replace(/^ON_HOLD: /, ""));
      }
    });

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/40" onClick={onClose}>
      <aside className="h-full w-full max-w-2xl overflow-y-auto bg-ivory p-5 sm:p-7" onClick={(event) => event.stopPropagation()}>
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="font-mono text-xs text-stone">{booking.ref}</p>
            <h2 className="mt-1 font-display text-3xl">
              {booking.customer.name}
              {booking.customer.partnerName ? ` & ${booking.customer.partnerName}` : ""}
            </h2>
            <p className="mt-1 text-sm text-graphite">
              {nameOf(data.eventTypes, booking.eventTypeId)} · {shortDate(booking.date)} · {nameOf(data.slots, booking.slotId)} · {nameOf(data.spaces, booking.spaceId)} · {booking.guests} guests
            </p>
          </div>
          <button type="button" onClick={onClose} className="rounded-full p-2 hover:bg-mist" aria-label="Close">
            <X className="size-5" />
          </button>
        </div>

        {error ? <p className="mt-4 rounded-xl bg-danger/10 px-4 py-3 text-sm text-danger">{error}</p> : null}

        <div className="mt-5 flex flex-wrap gap-2">
          {STATUSES.map((status) => (
            <button
              key={status}
              type="button"
              disabled={busy}
              onClick={() => status !== booking.status && patch({ status })}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold capitalize transition ${booking.status === status ? "bg-ink text-paper" : "border border-line bg-paper hover:border-ink"}`}
            >
              {status}
            </button>
          ))}
        </div>

        <div className="mt-5 grid gap-4">
          <Card
            title="Money"
            actions={
              <span className="text-xs text-stone">
                Balance due {shortDate(balanceDue)}
              </span>
            }
          >
            <div className="grid grid-cols-3 gap-2 text-center">
              {[
                ["Total", total],
                ["Paid", paid],
                ["Balance", balance],
              ].map(([label, amount]) => (
                <div key={label as string} className="rounded-xl bg-ivory p-3">
                  <p className="text-[11px] text-stone">{label}</p>
                  <p className={`font-display text-xl ${label === "Balance" && (amount as number) > 0 ? "text-warn" : ""}`}>{money(data, amount as number)}</p>
                </div>
              ))}
            </div>
            <details className="mt-3 text-sm">
              <summary className="cursor-pointer text-xs text-stone">Quote: {money(data, booking.quote.total)} (deposit {money(data, booking.quote.deposit)})</summary>
              <ul className="mt-2 space-y-1 text-xs">
                {booking.quote.lines.map((line) => (
                  <li key={line.key} className="flex justify-between">
                    <span>
                      {line.label.en} <span className="text-stone">{line.detail}</span>
                    </span>
                    <span>{money(data, line.amount)}</span>
                  </li>
                ))}
                {booking.quote.multiplier !== 1 ? <li className="text-stone">Venue hire ×{booking.quote.multiplier.toFixed(2)} ({booking.quote.multiplierNote.map((note) => note.en).join(", ")})</li> : null}
              </ul>
            </details>
            <div className="mt-4 flex items-end gap-2">
              <Field label="Agreed price (leave empty to use the quote)" className="flex-1">
                <input type="number" min={0} className={inputClass} value={agreed} onChange={(event) => setAgreed(event.target.value)} />
              </Field>
              <Button variant="ghost" disabled={busy} onClick={() => patch({ agreedTotal: agreed === "" ? null : Number(agreed) })}>
                Save
              </Button>
            </div>
            <div className="mt-5 border-t border-line pt-4">
              <p className="mb-2 text-xs font-medium text-graphite">Payments</p>
              <ul className="space-y-1.5 text-sm">
                {booking.payments.length === 0 ? <li className="text-xs text-stone">No payments yet.</li> : null}
                {booking.payments.map((entry) => (
                  <li key={entry.id} className="flex items-center justify-between gap-2 rounded-lg bg-ivory px-3 py-2">
                    <span>
                      {shortDate(entry.date)} · <span className="capitalize">{entry.method}</span>
                      {entry.note ? <span className="text-stone"> · {entry.note}</span> : null}
                    </span>
                    <span className="flex items-center gap-2">
                      {money(data, entry.amount)}
                      <button
                        type="button"
                        aria-label="Remove payment"
                        className="text-stone hover:text-danger"
                        onClick={() => confirm("Remove this payment?") && run(() => api<Booking>(`/api/admin/bookings/${booking.id}/payments/${entry.id}`, "DELETE"))}
                      >
                        <Trash2 className="size-3.5" />
                      </button>
                    </span>
                  </li>
                ))}
              </ul>
              <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-[1fr_1fr_1fr_1.4fr_auto]">
                <input type="number" placeholder="Amount" className={inputClass} value={payment.amount} onChange={(event) => setPayment({ ...payment, amount: event.target.value })} />
                <select className={inputClass} value={payment.method} onChange={(event) => setPayment({ ...payment, method: event.target.value as PaymentMethod })}>
                  {METHODS.map((method) => (
                    <option key={method} value={method}>
                      {method}
                    </option>
                  ))}
                </select>
                <input type="date" className={inputClass} value={payment.date} onChange={(event) => setPayment({ ...payment, date: event.target.value })} />
                <input placeholder="Note (e.g. deposit)" className={inputClass} value={payment.note} onChange={(event) => setPayment({ ...payment, note: event.target.value })} />
                <Button
                  disabled={busy || !payment.amount}
                  onClick={() =>
                    run(async () => {
                      const result = await api<Booking>(`/api/admin/bookings/${booking.id}/payments`, "POST", { ...payment, amount: Number(payment.amount) });
                      setPayment({ ...payment, amount: "", note: "" });
                      return result;
                    })
                  }
                >
                  <Plus className="size-3.5" /> Add
                </Button>
              </div>
            </div>
          </Card>

          <Card title="Message the customer">
            <div className="flex flex-wrap gap-2">
              {customerMessages(data, booking).map((message) => (
                <a key={message.label} href={message.href} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 rounded-full border border-line px-3 py-1.5 text-xs hover:border-ink">
                  <MessageCircle className="size-3.5" />
                  {message.label}
                </a>
              ))}
              <a href={`/booking/${booking.ref}`} target="_blank" className="inline-flex items-center gap-1.5 rounded-full border border-line px-3 py-1.5 text-xs hover:border-ink">
                <ExternalLink className="size-3.5" />
                Customer page
              </a>
            </div>
          </Card>

          <Card
            title="Event details"
            actions={
              <Button variant="ghost" onClick={() => setEditing(!editing)}>
                {editing ? "Cancel" : "Change"}
              </Button>
            }
          >
            {editing ? (
              <>
                <RequestFields data={data} value={request} onChange={setRequest} />
                <p className="mt-3 text-xs text-stone">New quote: {money(data, buildQuote(publicOf(data), request).total)}</p>
                <Button
                  className="mt-3"
                  disabled={busy}
                  onClick={async () => {
                    if (await patch({ request })) {
                      setEditing(false);
                    }
                  }}
                >
                  Save details
                </Button>
              </>
            ) : (
              <dl className="grid grid-cols-2 gap-2 text-sm">
                <dt className="text-stone">Package</dt>
                <dd>{booking.packageId ? nameOf(data.packages, booking.packageId) : "—"}</dd>
                <dt className="text-stone">Extras</dt>
                <dd>{booking.addOns.map((entry) => `${nameOf(data.addOns, entry.id)}${entry.qty > 1 ? ` ×${entry.qty}` : ""}`).join(", ") || "—"}</dd>
                <dt className="text-stone">Source</dt>
                <dd className="capitalize">
                  {booking.source}
                  {booking.customer.heardFrom ? ` · ${booking.customer.heardFrom}` : ""}
                </dd>
                <dt className="text-stone">Customer notes</dt>
                <dd className="whitespace-pre-line">{booking.customer.notes || "—"}</dd>
              </dl>
            )}
          </Card>

          <Card title="Customer">
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Name">
                <input className={inputClass} value={customer.name} onChange={(event) => setCustomer({ ...customer, name: event.target.value })} />
              </Field>
              <Field label="Partner">
                <input className={inputClass} value={customer.partnerName} onChange={(event) => setCustomer({ ...customer, partnerName: event.target.value })} />
              </Field>
              <Field label="Phone">
                <input dir="ltr" className={inputClass} value={customer.phone} onChange={(event) => setCustomer({ ...customer, phone: event.target.value })} />
              </Field>
              <Field label="Email">
                <input dir="ltr" className={inputClass} value={customer.email} onChange={(event) => setCustomer({ ...customer, email: event.target.value })} />
              </Field>
            </div>
            <div className="mt-3 flex gap-2">
              <Button variant="ghost" disabled={busy} onClick={() => patch({ customer })}>
                Save customer
              </Button>
              <a href={`tel:${booking.customer.phone}`} className="inline-flex items-center rounded-full border border-line px-4 py-2 text-xs font-semibold hover:border-ink">
                Call
              </a>
            </div>
          </Card>

          <Card title="Team notes">
            <textarea rows={4} className={inputClass} value={notes} onChange={(event) => setNotes(event.target.value)} placeholder="Menu choices, decor, timings, who to call…" />
            <Button className="mt-2" variant="ghost" disabled={busy} onClick={() => patch({ adminNotes: notes })}>
              Save notes
            </Button>
          </Card>

          <Card title="History">
            <ul className="space-y-1 text-xs">
              {[...booking.history].reverse().map((entry, index) => (
                <li key={index} className="flex gap-3">
                  <span className="shrink-0 text-stone">{new Date(entry.at).toLocaleString("en-GB", { dateStyle: "short", timeStyle: "short" })}</span>
                  <span>{entry.text}</span>
                </li>
              ))}
            </ul>
          </Card>

          <Button
            variant="danger"
            className="justify-self-start"
            disabled={busy}
            onClick={() =>
              confirm(`Delete booking ${booking.ref} for good? Prefer "cancelled" to keep a record.`) &&
              run(async () => {
                await api(`/api/admin/bookings/${booking.id}`, "DELETE");
                onClose();
              })
            }
          >
            <Trash2 className="size-3.5" /> Delete booking
          </Button>
        </div>
      </aside>
    </div>
  );
}

function NewBooking({ data, onClose, onSaved }: { data: Data; onClose: () => void; onSaved: (booking: Booking) => void }) {
  const [request, setRequest] = useState<BookingRequest>({
    eventTypeId: data.eventTypes[0]?.id ?? "",
    date: "",
    slotId: data.slots.find((slot) => slot.active)?.id ?? "",
    spaceId: data.spaces[0]?.id ?? "",
    guests: 150,
    packageId: "",
    addOns: [],
  });
  const [customer, setCustomer] = useState({ name: "", partnerName: "", phone: "", email: "", notes: "", heardFrom: "" });
  const [status, setStatus] = useState<"pending" | "confirmed">("confirmed");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/40" onClick={onClose}>
      <aside className="h-full w-full max-w-2xl overflow-y-auto bg-ivory p-5 sm:p-7" onClick={(event) => event.stopPropagation()}>
        <div className="flex items-center justify-between">
          <h2 className="font-display text-3xl">New booking</h2>
          <button type="button" onClick={onClose} className="rounded-full p-2 hover:bg-mist" aria-label="Close">
            <X className="size-5" />
          </button>
        </div>
        <p className="mt-1 text-sm text-stone">For bookings taken by phone, WhatsApp or at the venue.</p>
        <div className="mt-5 grid gap-4">
          <Card>
            <RequestFields data={data} value={request} onChange={setRequest} />
            <p className="mt-3 text-xs text-stone">Quote: {money(data, buildQuote(publicOf(data), request).total)}</p>
          </Card>
          <Card>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Name *">
                <input className={inputClass} value={customer.name} onChange={(event) => setCustomer({ ...customer, name: event.target.value })} />
              </Field>
              <Field label="Partner">
                <input className={inputClass} value={customer.partnerName} onChange={(event) => setCustomer({ ...customer, partnerName: event.target.value })} />
              </Field>
              <Field label="Phone *">
                <input dir="ltr" className={inputClass} value={customer.phone} onChange={(event) => setCustomer({ ...customer, phone: event.target.value })} />
              </Field>
              <Field label="Email">
                <input dir="ltr" className={inputClass} value={customer.email} onChange={(event) => setCustomer({ ...customer, email: event.target.value })} />
              </Field>
              <Field label="Notes" className="sm:col-span-2">
                <textarea rows={3} className={inputClass} value={customer.notes} onChange={(event) => setCustomer({ ...customer, notes: event.target.value })} />
              </Field>
            </div>
            <div className="mt-4 flex gap-2">
              {(["confirmed", "pending"] as const).map((entry) => (
                <button key={entry} type="button" onClick={() => setStatus(entry)} className={`rounded-full px-3.5 py-1.5 text-xs font-semibold capitalize ${status === entry ? "bg-ink text-paper" : "border border-line"}`}>
                  {entry}
                </button>
              ))}
            </div>
          </Card>
          {error ? <p className="rounded-xl bg-danger/10 px-4 py-3 text-sm text-danger">{error}</p> : null}
          <Button
            disabled={busy}
            className="justify-self-start px-6 py-3"
            onClick={async () => {
              setBusy(true);
              setError("");
              try {
                onSaved(await api<Booking>("/api/admin/bookings", "POST", { ...request, customer, status }));
              } catch (caught) {
                setError(caught instanceof Error ? caught.message : "Failed");
              } finally {
                setBusy(false);
              }
            }}
          >
            Save booking
          </Button>
        </div>
      </aside>
    </div>
  );
}

export function BookingsView({ data, reload, openId, setOpenId }: { data: Data; reload: () => Promise<void>; openId: string | null; setOpenId: (id: string | null) => void }) {
  const [status, setStatus] = useState<BookingStatus | "all">("all");
  const [when, setWhen] = useState<"upcoming" | "past" | "all">("upcoming");
  const [query, setQuery] = useState("");
  const [creating, setCreating] = useState(false);
  const today = todayInBeirut();

  const rows = useMemo(() => {
    const search = query.trim().toLowerCase();
    return data.bookings
      .filter((booking) => status === "all" || booking.status === status)
      .filter((booking) => (when === "all" ? true : when === "upcoming" ? booking.date >= today : booking.date < today))
      .filter(
        (booking) =>
          !search ||
          [booking.ref, booking.customer.name, booking.customer.partnerName, booking.customer.phone, booking.customer.email].join(" ").toLowerCase().includes(search),
      )
      .sort((a, b) => (when === "past" ? b.date.localeCompare(a.date) : a.date.localeCompare(b.date)));
  }, [data.bookings, status, when, query, today]);

  const open = data.bookings.find((booking) => booking.id === openId);
  const counts = Object.fromEntries(STATUSES.map((entry) => [entry, data.bookings.filter((booking) => booking.status === entry).length]));

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {(["all", ...STATUSES] as const).map((entry) => (
            <button
              key={entry}
              type="button"
              onClick={() => setStatus(entry)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold capitalize ${status === entry ? "bg-ink text-paper" : "border border-line bg-paper hover:border-ink"}`}
            >
              {entry}
              {entry !== "all" && counts[entry] ? <span className="ms-1.5 opacity-60">{counts[entry]}</span> : null}
            </button>
          ))}
        </div>
        <div className="flex gap-2">
          <a href="/api/admin/export" className="inline-flex items-center gap-2 rounded-full border border-line bg-paper px-4 py-2 text-xs font-semibold hover:border-ink">
            <Download className="size-3.5" /> Export
          </a>
          <Button onClick={() => setCreating(true)}>
            <Plus className="size-3.5" /> New booking
          </Button>
        </div>
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <label className="relative min-w-60 flex-1">
          <Search className="absolute start-3 top-1/2 size-4 -translate-y-1/2 text-stone" />
          <input className={`${inputClass} ps-9`} placeholder="Search name, phone, reference…" value={query} onChange={(event) => setQuery(event.target.value)} />
        </label>
        <div className="flex rounded-full border border-line bg-paper p-1">
          {(["upcoming", "past", "all"] as const).map((entry) => (
            <button key={entry} type="button" onClick={() => setWhen(entry)} className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${when === entry ? "bg-ink text-paper" : ""}`}>
              {entry}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4 overflow-x-auto rounded-2xl border border-line bg-paper">
        <table className="w-full min-w-[820px] text-sm">
          <thead className="bg-ivory text-start text-xs text-stone">
            <tr>
              {["Date", "Couple / client", "Occasion", "Space", "Guests", "Total", "Balance", "Status"].map((head) => (
                <th key={head} className="px-4 py-3 text-start font-medium">
                  {head}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={8} className="px-4 py-12 text-center text-stone">
                  No bookings here yet.
                </td>
              </tr>
            ) : null}
            {rows.map((booking) => {
              const { total, balance } = figures(data, booking);
              return (
                <tr key={booking.id} onClick={() => setOpenId(booking.id)} className="cursor-pointer border-t border-line transition hover:bg-ivory">
                  <td className="px-4 py-3">
                    <p className="font-medium">{shortDate(booking.date)}</p>
                    <p className="text-xs text-stone">{nameOf(data.slots, booking.slotId)}</p>
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-medium">
                      {booking.customer.name}
                      {booking.customer.partnerName ? ` & ${booking.customer.partnerName}` : ""}
                    </p>
                    <p className="text-xs text-stone" dir="ltr">
                      {booking.customer.phone} · {booking.ref}
                    </p>
                  </td>
                  <td className="px-4 py-3">{nameOf(data.eventTypes, booking.eventTypeId)}</td>
                  <td className="px-4 py-3">{nameOf(data.spaces, booking.spaceId)}</td>
                  <td className="px-4 py-3">{booking.guests}</td>
                  <td className="px-4 py-3">{money(data, total)}</td>
                  <td className={`px-4 py-3 ${balance > 0 ? "text-warn" : "text-success"}`}>{money(data, balance)}</td>
                  <td className="px-4 py-3">
                    <StatusBadge status={booking.status} />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {open ? <BookingDrawer key={`${open.id}-${open.updatedAt}`} data={data} booking={open} onClose={() => setOpenId(null)} onSaved={() => reload()} /> : null}
      {creating ? (
        <NewBooking
          data={data}
          onClose={() => setCreating(false)}
          onSaved={async (booking) => {
            setCreating(false);
            await reload();
            setOpenId(booking.id);
          }}
        />
      ) : null}
    </div>
  );
}
