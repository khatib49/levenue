"use client";

import { ArrowDown, ArrowUp, ChevronDown, Plus, Save, Trash2 } from "lucide-react";
import { useState } from "react";
import { EVENT_ICONS } from "../event-icon";
import type { Bilingual, Data } from "@/lib/types";
import { api } from "./api";
import { BilingualInput, Button, Card, Field, ImageInput, Toggle, inputClass } from "./ui";

/** How one field of a content item is edited. */
type FieldDef =
  | { key: string; label: string; type: "bi" | "biText" | "text" | "number" | "image" | "bool" | "biList" | "time"; hint?: string; step?: number }
  | { key: string; label: string; type: "select"; options: { value: string; label: string }[]; hint?: string };

type Item = Record<string, unknown>;

function FieldEditor({ def, value, onChange }: { def: FieldDef; value: unknown; onChange: (value: unknown) => void }) {
  switch (def.type) {
    case "bi":
      return <BilingualInput value={value as Bilingual} onChange={onChange} />;
    case "biText":
      return <BilingualInput value={value as Bilingual} onChange={onChange} multiline rows={4} />;
    case "text":
      return <input className={inputClass} value={(value as string) ?? ""} onChange={(event) => onChange(event.target.value)} />;
    case "time":
      return <input type="time" className={inputClass} value={(value as string) ?? ""} onChange={(event) => onChange(event.target.value)} />;
    case "number":
      return (
        <input
          type="number"
          step={def.step ?? 1}
          className={inputClass}
          value={value === undefined || value === null ? "" : String(value)}
          onChange={(event) => onChange(event.target.value === "" ? "" : Number(event.target.value))}
        />
      );
    case "image":
      return <ImageInput value={(value as string) ?? ""} onChange={onChange} />;
    case "bool":
      return <Toggle checked={value === true} onChange={onChange} label={def.label} />;
    case "select":
      return (
        <select className={inputClass} value={(value as string) ?? ""} onChange={(event) => onChange(event.target.value)}>
          {def.options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      );
    case "biList": {
      const list = (value as Bilingual[]) ?? [];
      return (
        <div className="space-y-2">
          {list.map((entry, index) => (
            <div key={index} className="flex items-start gap-2">
              <div className="flex-1">
                <BilingualInput value={entry} onChange={(next) => onChange(list.map((item, position) => (position === index ? next : item)))} />
              </div>
              <button type="button" onClick={() => onChange(list.filter((_, position) => position !== index))} className="mt-2 text-stone hover:text-danger" aria-label="Remove line">
                <Trash2 className="size-4" />
              </button>
            </div>
          ))}
          <Button variant="ghost" onClick={() => onChange([...list, { en: "", ar: "" }])}>
            <Plus className="size-3.5" /> Add line
          </Button>
        </div>
      );
    }
  }
}

function titleOf(item: Item): string {
  const name = (item.name ?? item.question ?? item.caption ?? item.text) as Bilingual | undefined;
  return (item.names as string) || name?.en || name?.ar || (item.url as string)?.slice(-24) || "Untitled";
}

/** Edits a list section (spaces, packages, extras…) and saves it whole. */
export function ListEditor({
  data,
  section,
  fields,
  blank,
  onSaved,
  description,
}: {
  data: Data;
  section: keyof Data;
  fields: FieldDef[];
  blank: () => Item;
  onSaved: (data: Data) => void;
  description?: string;
}) {
  const [items, setItems] = useState<Item[]>(() => structuredClone(data[section] as unknown as Item[]));
  const [open, setOpen] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const dirty = JSON.stringify(items) !== JSON.stringify(data[section]);

  const move = (index: number, by: number) => {
    const next = [...items];
    const [item] = next.splice(index, 1);
    next.splice(index + by, 0, item);
    setItems(next);
    setOpen(null);
  };

  async function save() {
    setBusy(true);
    setMessage("");
    try {
      const saved = await api<Data>(`/api/admin/content/${section}`, "PUT", items);
      setItems(structuredClone(saved[section] as unknown as Item[]));
      onSaved(saved);
      setMessage("Saved ✓");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      {description ? <p className="mb-4 max-w-2xl text-sm text-stone">{description}</p> : null}
      <div className="space-y-2">
        {items.map((item, index) => (
          <div key={(item.id as string) || index} className="rounded-2xl border border-line bg-paper">
            <div className="flex items-center gap-3 p-3 ps-4">
              <button type="button" className="flex flex-1 items-center gap-3 text-start" onClick={() => setOpen(open === index ? null : index)}>
                <ChevronDown className={`size-4 shrink-0 transition ${open === index ? "rotate-180" : ""}`} />
                <span className="font-medium">{titleOf(item)}</span>
                {item.active === false ? <span className="rounded-full bg-mist px-2 py-0.5 text-[10px] text-stone">hidden</span> : null}
                {item.featured === true ? <span className="rounded-full bg-champagne/15 px-2 py-0.5 text-[10px] text-champagne">featured</span> : null}
              </button>
              <button type="button" disabled={index === 0} onClick={() => move(index, -1)} className="p-1 text-stone hover:text-ink disabled:opacity-20" aria-label="Move up">
                <ArrowUp className="size-4" />
              </button>
              <button type="button" disabled={index === items.length - 1} onClick={() => move(index, 1)} className="p-1 text-stone hover:text-ink disabled:opacity-20" aria-label="Move down">
                <ArrowDown className="size-4" />
              </button>
              <button
                type="button"
                onClick={() => confirm(`Remove "${titleOf(item)}"?`) && setItems(items.filter((_, position) => position !== index))}
                className="p-1 text-stone hover:text-danger"
                aria-label="Remove"
              >
                <Trash2 className="size-4" />
              </button>
            </div>
            {open === index ? (
              <div className="grid gap-4 border-t border-line p-4 sm:grid-cols-2">
                {fields.map((def) => {
                  const wide = ["bi", "biText", "biList", "image"].includes(def.type);
                  const editor = (
                    <FieldEditor def={def} value={item[def.key]} onChange={(value) => setItems(items.map((entry, position) => (position === index ? { ...entry, [def.key]: value } : entry)))} />
                  );
                  return def.type === "bool" ? (
                    <div key={def.key} className="self-end">
                      {editor}
                    </div>
                  ) : (
                    <Field key={def.key} label={def.label} hint={def.hint} className={wide ? "sm:col-span-2" : ""}>
                      {editor}
                    </Field>
                  );
                })}
              </div>
            ) : null}
          </div>
        ))}
      </div>
      <div className="sticky bottom-0 mt-4 flex items-center gap-3 bg-ivory/90 py-3 backdrop-blur">
        <Button
          variant="ghost"
          onClick={() => {
            setItems([...items, blank()]);
            setOpen(items.length);
          }}
        >
          <Plus className="size-3.5" /> Add
        </Button>
        <Button disabled={busy || !dirty} onClick={save}>
          <Save className="size-3.5" /> Save changes
        </Button>
        {message ? <span className="text-xs text-stone">{message}</span> : dirty ? <span className="text-xs text-warn">Unsaved changes</span> : null}
      </div>
    </div>
  );
}

const b = (): Bilingual => ({ en: "", ar: "" });
const uid = () => Math.random().toString(36).slice(2, 10);

export const SECTIONS: { key: keyof Data; label: string; description: string; fields: FieldDef[]; blank: () => Item }[] = [
  {
    key: "spaces",
    label: "Spaces",
    description: "The halls and areas clients can book. Venue hire is charged once per event, adjusted by the time slot and the day's pricing.",
    fields: [
      { key: "name", label: "Name", type: "bi" },
      { key: "description", label: "Description", type: "biText" },
      { key: "image", label: "Photo", type: "image" },
      { key: "kind", label: "Type", type: "select", options: [{ value: "indoor", label: "Indoor" }, { value: "outdoor", label: "Outdoor" }, { value: "mixed", label: "Indoor & outdoor" }] },
      { key: "rentalFee", label: "Venue hire", type: "number", hint: "Base price, before day and season pricing" },
      { key: "minGuests", label: "Minimum guests", type: "number" },
      { key: "maxGuests", label: "Maximum guests", type: "number" },
      { key: "features", label: "Highlights", type: "biList" },
      { key: "id", label: "Id (in links)", type: "text" },
      { key: "active", label: "Shown on the site", type: "bool" },
    ],
    blank: () => ({ id: uid(), name: b(), description: b(), kind: "indoor", minGuests: 50, maxGuests: 300, rentalFee: 0, image: "", features: [], active: true }),
  },
  {
    key: "packages",
    label: "Packages",
    description: "Per-guest packages. Clients below the minimum are charged for the minimum.",
    fields: [
      { key: "name", label: "Name", type: "bi" },
      { key: "description", label: "Short description", type: "biText" },
      { key: "pricePerGuest", label: "Price per guest", type: "number" },
      { key: "minGuests", label: "Minimum guests charged", type: "number" },
      { key: "includes", label: "What's included", type: "biList" },
      { key: "image", label: "Photo", type: "image" },
      { key: "id", label: "Id (in links)", type: "text" },
      { key: "featured", label: "Highlight as most loved", type: "bool" },
      { key: "active", label: "Shown on the site", type: "bool" },
    ],
    blank: () => ({ id: uid(), name: b(), description: b(), pricePerGuest: 0, minGuests: 0, includes: [], featured: false, image: "", active: true }),
  },
  {
    key: "addOns",
    label: "Extras",
    description: "Optional extras clients can add while booking. Per-guest extras multiply by the guest count.",
    fields: [
      { key: "name", label: "Name", type: "bi" },
      { key: "description", label: "Description", type: "biText" },
      { key: "category", label: "Category", type: "bi" },
      { key: "price", label: "Price", type: "number" },
      { key: "unit", label: "Charged", type: "select", options: [{ value: "flat", label: "Per event (quantity)" }, { value: "per_guest", label: "Per guest" }] },
      { key: "active", label: "Offered", type: "bool" },
    ],
    blank: () => ({ id: uid(), name: b(), description: b(), category: b(), price: 0, unit: "flat", active: true }),
  },
  {
    key: "eventTypes",
    label: "Occasions",
    description: "The kinds of events clients can book.",
    fields: [
      { key: "name", label: "Name", type: "bi" },
      { key: "icon", label: "Icon", type: "select", options: Object.keys(EVENT_ICONS).map((icon) => ({ value: icon, label: icon })) },
      { key: "active", label: "Offered", type: "bool" },
    ],
    blank: () => ({ id: uid(), name: b(), icon: "sparkles", active: true }),
  },
  {
    key: "slots",
    label: "Time slots",
    description: "The event times of a day. Each slot can host one event (per space when the venue is not exclusive).",
    fields: [
      { key: "name", label: "Name", type: "bi" },
      { key: "start", label: "Starts", type: "time" },
      { key: "end", label: "Ends", type: "time" },
      { key: "multiplier", label: "Venue hire factor", type: "number", step: 0.05, hint: "1 = full price, 0.8 = 20% less" },
      { key: "active", label: "Offered", type: "bool" },
    ],
    blank: () => ({ id: uid(), name: b(), start: "19:00", end: "23:59", multiplier: 1, active: true }),
  },
  {
    key: "gallery",
    label: "Gallery",
    description: "Photos shown in the gallery. Upload them here (they are resized automatically).",
    fields: [
      { key: "url", label: "Photo", type: "image" },
      { key: "caption", label: "Caption", type: "bi" },
      { key: "category", label: "Category", type: "text" },
    ],
    blank: () => ({ id: uid(), url: "", caption: b(), category: "" }),
  },
  {
    key: "testimonials",
    label: "Reviews",
    description: "Words from your couples. Only publish reviews clients agreed to share.",
    fields: [
      { key: "names", label: "Names", type: "text" },
      { key: "date", label: "When (e.g. June 2026)", type: "text" },
      { key: "rating", label: "Stars (1–5)", type: "number" },
      { key: "text", label: "Review", type: "biText" },
      { key: "active", label: "Shown on the site", type: "bool" },
    ],
    blank: () => ({ id: uid(), names: "", date: "", rating: 5, text: b(), active: true }),
  },
  {
    key: "faqs",
    label: "FAQ",
    description: "Questions and answers on the home page.",
    fields: [
      { key: "question", label: "Question", type: "bi" },
      { key: "answer", label: "Answer", type: "biText" },
    ],
    blank: () => ({ id: uid(), question: b(), answer: b() }),
  },
];

export function ContentView({ data, onSaved }: { data: Data; onSaved: (data: Data) => void }) {
  const [section, setSection] = useState(SECTIONS[0].key);
  const current = SECTIONS.find((entry) => entry.key === section)!;
  return (
    <div>
      <div className="no-scrollbar mb-5 flex gap-1.5 overflow-x-auto">
        {SECTIONS.map((entry) => (
          <button
            key={entry.key}
            type="button"
            onClick={() => setSection(entry.key)}
            className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold ${section === entry.key ? "bg-ink text-paper" : "border border-line bg-paper hover:border-ink"}`}
          >
            {entry.label}
          </button>
        ))}
      </div>
      <Card>
        <ListEditor key={`${section}`} data={data} section={current.key} fields={current.fields} blank={current.blank} description={current.description} onSaved={onSaved} />
      </Card>
    </div>
  );
}
