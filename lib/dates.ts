/** Calendar dates are plain "YYYY-MM-DD" strings, read in UTC so a date never shifts with the server's time zone. */

export function parseIso(date: string): Date {
  const [year, month, day] = date.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day));
}

export function toIso(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function isIsoDate(value: unknown): value is string {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }
  return toIso(parseIso(value)) === value;
}

export function addDays(date: string, days: number): string {
  const next = parseIso(date);
  next.setUTCDate(next.getUTCDate() + days);
  return toIso(next);
}

export function weekday(date: string): number {
  return parseIso(date).getUTCDay();
}

/** Today in Lebanon, where the venue is. */
export function todayInBeirut(now: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Beirut" }).format(now);
}

export function daysBetween(from: string, to: string): number {
  return Math.round((parseIso(to).getTime() - parseIso(from).getTime()) / 86_400_000);
}

/** Every date of a "YYYY-MM" month. */
export function monthDates(month: string): string[] {
  const [year, monthIndex] = month.split("-").map(Number);
  const count = new Date(Date.UTC(year, monthIndex, 0)).getUTCDate();
  return Array.from({ length: count }, (_, index) => `${month}-${String(index + 1).padStart(2, "0")}`);
}

export function addMonths(month: string, count: number): string {
  const [year, monthIndex] = month.split("-").map(Number);
  const date = new Date(Date.UTC(year, monthIndex - 1 + count, 1));
  return toIso(date).slice(0, 7);
}

/** True when the date's MM-DD falls inside the range; a range such as 12-15 → 01-10 wraps over the new year. */
export function inYearlyRange(date: string, from: string, to: string): boolean {
  const monthDay = date.slice(5);
  return from <= to ? monthDay >= from && monthDay <= to : monthDay >= from || monthDay <= to;
}
