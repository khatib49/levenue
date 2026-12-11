"use client";

import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { useState } from "react";
import { useLocale } from "../locale-provider";

export function BookingLookup({ notFound = false }: { notFound?: boolean }) {
  const { t } = useLocale();
  const router = useRouter();
  const [ref, setRef] = useState("");
  return (
    <div className="mx-auto max-w-lg py-16 text-center">
      <h1 className="font-display text-5xl">{t("findBooking")}</h1>
      {notFound ? <p className="mt-4 text-danger">{t("notFound")}</p> : null}
      <form
        className="mt-10 flex gap-2 rounded-full border border-line p-2"
        onSubmit={(event) => {
          event.preventDefault();
          if (ref.trim()) {
            router.push(`/booking/${encodeURIComponent(ref.trim().toUpperCase())}`);
          }
        }}
      >
        <input
          dir="ltr"
          value={ref}
          onChange={(event) => setRef(event.target.value)}
          placeholder={t("refPlaceholder")}
          className="min-w-0 flex-1 bg-transparent px-4 text-lg uppercase tracking-wider outline-none"
        />
        <button type="submit" className="tracking-caps flex shrink-0 items-center gap-2 rounded-full bg-ink px-5 py-3.5 text-[11px] font-semibold uppercase text-paper">
          <Search className="size-4" />
          {t("find")}
        </button>
      </form>
    </div>
  );
}
