"use client";

/* eslint-disable @next/next/no-img-element */
import { ImagePlus, LoaderCircle, X } from "lucide-react";
import { useState } from "react";
import type { Bilingual } from "@/lib/types";
import { uploadImage } from "./api";

export const inputClass = "w-full rounded-xl border border-line bg-paper px-3.5 py-2.5 text-sm outline-none transition focus:border-ink";

export function Field({ label, hint, children, className = "" }: { label: string; hint?: string; children: React.ReactNode; className?: string }) {
  return (
    <label className={`block ${className}`}>
      <span className="mb-1.5 block text-xs font-medium text-graphite">{label}</span>
      {children}
      {hint ? <span className="mt-1 block text-[11px] text-stone">{hint}</span> : null}
    </label>
  );
}

export function BilingualInput({ value, onChange, multiline = false, rows = 3 }: { value: Bilingual; onChange: (value: Bilingual) => void; multiline?: boolean; rows?: number }) {
  const Tag = multiline ? "textarea" : "input";
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <div className="relative">
        <span className="pointer-events-none absolute end-2.5 top-2 text-[10px] font-semibold text-stone">EN</span>
        <Tag dir="ltr" rows={multiline ? rows : undefined} className={inputClass} value={value?.en ?? ""} onChange={(event) => onChange({ ...value, en: event.target.value })} />
      </div>
      <div className="relative">
        <span className="pointer-events-none absolute end-2.5 top-2 text-[10px] font-semibold text-stone">AR</span>
        <Tag dir="rtl" rows={multiline ? rows : undefined} className={inputClass} value={value?.ar ?? ""} onChange={(event) => onChange({ ...value, ar: event.target.value })} />
      </div>
    </div>
  );
}

export function ImageInput({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  return (
    <div className="flex items-center gap-3">
      <div className="relative size-20 shrink-0 overflow-hidden rounded-xl bg-mist">
        {value ? <img src={value} alt="" className="h-full w-full object-cover" /> : null}
        {value ? (
          <button type="button" onClick={() => onChange("")} className="absolute end-1 top-1 rounded-full bg-ink/70 p-0.5 text-white" aria-label="Remove photo">
            <X className="size-3" />
          </button>
        ) : null}
      </div>
      <div className="min-w-0 flex-1 space-y-2">
        <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-line px-3.5 py-2 text-xs font-medium hover:border-ink">
          {busy ? <LoaderCircle className="size-4 animate-spin" /> : <ImagePlus className="size-4" />}
          Upload photo
          <input
            type="file"
            accept="image/*"
            className="hidden"
            onChange={async (event) => {
              const file = event.target.files?.[0];
              event.target.value = "";
              if (!file) {
                return;
              }
              setBusy(true);
              setError("");
              try {
                onChange(await uploadImage(file));
              } catch (caught) {
                setError(caught instanceof Error ? caught.message : "Upload failed");
              } finally {
                setBusy(false);
              }
            }}
          />
        </label>
        <input className={inputClass} placeholder="…or paste an image link" value={value} onChange={(event) => onChange(event.target.value)} />
        {error ? <p className="text-xs text-danger">{error}</p> : null}
      </div>
    </div>
  );
}

export function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (value: boolean) => void; label: string }) {
  return (
    <label className="inline-flex cursor-pointer items-center gap-2.5 text-sm">
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative h-6 w-11 rounded-full transition ${checked ? "bg-ink" : "bg-line"}`}
      >
        <span className={`absolute top-0.5 size-5 rounded-full bg-paper shadow transition-all ${checked ? "start-[22px]" : "start-0.5"}`} />
      </button>
      {label}
    </label>
  );
}

export function Card({ title, actions, children, className = "" }: { title?: string; actions?: React.ReactNode; children: React.ReactNode; className?: string }) {
  return (
    <section className={`rounded-2xl border border-line bg-paper p-5 ${className}`}>
      {title || actions ? (
        <div className="mb-4 flex items-center justify-between gap-3">
          {title ? <h3 className="font-display text-xl">{title}</h3> : <span />}
          {actions}
        </div>
      ) : null}
      {children}
    </section>
  );
}

export function Button({
  children,
  variant = "primary",
  className = "",
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "ghost" | "danger" }) {
  const styles = {
    primary: "bg-ink text-paper hover:bg-graphite",
    ghost: "border border-line hover:border-ink",
    danger: "border border-danger/30 text-danger hover:bg-danger hover:text-white",
  }[variant];
  return (
    <button
      type="button"
      {...props}
      className={`inline-flex items-center justify-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition disabled:opacity-40 ${styles} ${className}`}
    >
      {children}
    </button>
  );
}

export const STATUS_BADGE: Record<string, string> = {
  pending: "bg-warn/12 text-warn",
  confirmed: "bg-success/12 text-success",
  completed: "bg-ink/8 text-graphite",
  cancelled: "bg-danger/10 text-danger",
  declined: "bg-danger/10 text-danger",
  requested: "bg-warn/12 text-warn",
  done: "bg-ink/8 text-graphite",
};

export function StatusBadge({ status }: { status: string }) {
  return <span className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-semibold capitalize ${STATUS_BADGE[status] ?? "bg-mist"}`}>{status}</span>;
}
