import "server-only";
import { cookies } from "next/headers";
import type { Locale } from "./types";

export const LOCALE_COOKIE = "lv_lang";

export async function getLocale(): Promise<Locale> {
  const value = (await cookies()).get(LOCALE_COOKIE)?.value;
  return value === "ar" ? "ar" : "en";
}
