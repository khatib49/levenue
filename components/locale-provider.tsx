"use client";

import { useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useMemo } from "react";
import { formatDate, pick, translate, type StringKey } from "@/lib/i18n";
import type { Bilingual, Locale } from "@/lib/types";

type LocaleContextValue = {
  locale: Locale;
  t: (key: StringKey) => string;
  p: (value: Bilingual | undefined) => string;
  date: (date: string, options?: Intl.DateTimeFormatOptions) => string;
  toggle: () => void;
};

const LocaleContext = createContext<LocaleContextValue | null>(null);

export function LocaleProvider({ locale, children }: { locale: Locale; children: React.ReactNode }) {
  const router = useRouter();
  const toggle = useCallback(() => {
    const next = locale === "ar" ? "en" : "ar";
    document.cookie = `lv_lang=${next}; path=/; max-age=31536000; samesite=lax`;
    router.refresh();
  }, [locale, router]);
  const value = useMemo<LocaleContextValue>(
    () => ({
      locale,
      t: (key) => translate(locale, key),
      p: (text) => pick(text, locale),
      date: (date, options) => formatDate(date, locale, options),
      toggle,
    }),
    [locale, toggle],
  );
  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}

export function useLocale(): LocaleContextValue {
  const value = useContext(LocaleContext);
  if (!value) {
    throw new Error("useLocale must be used inside LocaleProvider");
  }
  return value;
}
