"use client";

import Link from "next/link";
import { CalendarDays, ExternalLink, LayoutDashboard, List, LoaderCircle, LogOut, Palette, Settings, Tag, Users } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import type { Data } from "@/lib/types";
import { Wordmark } from "../wordmark";
import { api } from "./api";
import { BookingsView } from "./bookings";
import { CalendarView } from "./calendar-view";
import { ContentView } from "./content-editor";
import { Overview } from "./overview";
import { PricingView, SettingsView } from "./settings-view";
import { VisitsView } from "./visits";

const TABS = [
  { key: "overview", label: "Overview", Icon: LayoutDashboard },
  { key: "calendar", label: "Calendar", Icon: CalendarDays },
  { key: "bookings", label: "Bookings", Icon: List },
  { key: "visits", label: "Visits", Icon: Users },
  { key: "content", label: "Spaces & packages", Icon: Palette },
  { key: "pricing", label: "Pricing", Icon: Tag },
  { key: "settings", label: "Settings", Icon: Settings },
] as const;

type TabKey = (typeof TABS)[number]["key"];

export function AdminApp() {
  const router = useRouter();
  const [data, setData] = useState<Data | null>(null);
  const [error, setError] = useState("");
  const [tab, setTab] = useState<TabKey>("overview");
  const [openId, setOpenId] = useState<string | null>(null);

  const reload = useCallback(async () => {
    try {
      setData(await api<Data>("/api/admin/data"));
      setError("");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not load");
    }
  }, []);

  useEffect(() => {
    const fromHash = window.location.hash.slice(1) as TabKey;
    if (TABS.some((entry) => entry.key === fromHash)) {
      // The tab comes from the address hash, which only exists in the browser.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setTab(fromHash);
    }
    reload();
    const timer = window.setInterval(reload, 60_000);
    return () => window.clearInterval(timer);
  }, [reload]);

  const go = (key: string) => {
    setTab(key as TabKey);
    window.history.replaceState(null, "", `#${key}`);
  };
  const openBooking = (id: string) => {
    setOpenId(id);
    go("bookings");
  };
  const pending = data?.bookings.filter((booking) => booking.status === "pending").length ?? 0;
  const newVisits = data?.tours.filter((tour) => tour.status === "requested").length ?? 0;
  const title = TABS.find((entry) => entry.key === tab)?.label;

  return (
    <div className="min-h-screen bg-ivory lg:grid lg:grid-cols-[240px_1fr]">
      <aside className="border-b border-line bg-night text-white lg:sticky lg:top-0 lg:h-screen lg:border-b-0">
        <div className="flex items-center justify-between p-5 lg:block lg:p-7">
          <Wordmark size="sm" />
          <p className="tracking-caps mt-1 hidden text-[9px] uppercase text-white/40 lg:block">Team</p>
        </div>
        <nav className="no-scrollbar flex gap-1 overflow-x-auto px-3 pb-3 lg:flex-col lg:px-4">
          {TABS.map(({ key, label, Icon }) => (
            <button
              key={key}
              type="button"
              onClick={() => go(key)}
              className={`flex shrink-0 items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm transition ${tab === key ? "bg-white text-ink" : "text-white/70 hover:bg-white/10 hover:text-white"}`}
            >
              <Icon className="size-4" strokeWidth={1.6} />
              {label}
              {key === "bookings" && pending ? <span className="ms-auto rounded-full bg-warn px-1.5 text-[10px] font-bold text-white">{pending}</span> : null}
              {key === "visits" && newVisits ? <span className="ms-auto rounded-full bg-warn px-1.5 text-[10px] font-bold text-white">{newVisits}</span> : null}
            </button>
          ))}
        </nav>
        <div className="hidden space-y-1 px-4 pt-6 lg:block">
          <Link href="/" target="_blank" className="flex items-center gap-3 rounded-xl px-3.5 py-2 text-sm text-white/60 hover:text-white">
            <ExternalLink className="size-4" strokeWidth={1.6} /> View site
          </Link>
          <button
            type="button"
            onClick={async () => {
              await api("/api/admin/logout", "POST");
              router.refresh();
            }}
            className="flex items-center gap-3 rounded-xl px-3.5 py-2 text-sm text-white/60 hover:text-white"
          >
            <LogOut className="size-4" strokeWidth={1.6} /> Sign out
          </button>
        </div>
      </aside>
      <main className="min-w-0 p-4 sm:p-8">
        <h1 className="mb-6 font-display text-4xl">{title}</h1>
        {error ? <p className="mb-4 rounded-xl bg-danger/10 px-4 py-3 text-sm text-danger">{error}</p> : null}
        {!data ? (
          <LoaderCircle className="size-6 animate-spin text-stone" />
        ) : tab === "overview" ? (
          <Overview data={data} openBooking={openBooking} goTo={go} />
        ) : tab === "calendar" ? (
          <CalendarView data={data} reload={reload} openBooking={openBooking} />
        ) : tab === "bookings" ? (
          <BookingsView data={data} reload={reload} openId={openId} setOpenId={setOpenId} />
        ) : tab === "visits" ? (
          <VisitsView data={data} reload={reload} />
        ) : tab === "content" ? (
          <ContentView data={data} onSaved={setData} />
        ) : tab === "pricing" ? (
          <PricingView data={data} onSaved={setData} />
        ) : (
          <SettingsView data={data} onSaved={setData} />
        )}
      </main>
    </div>
  );
}
