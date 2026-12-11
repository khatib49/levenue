import { addDays } from "./dates.ts";

/** A one-event calendar file. Times are Beirut local time; an end before the start runs past midnight. */
export function buildIcs(event: { uid: string; date: string; start: string; end: string; title: string; description: string; location: string }): string {
  const stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d+/, "");
  const at = (date: string, time: string) => `${date.replace(/-/g, "")}T${time.replace(":", "")}00`;
  const endDate = event.end <= event.start ? addDays(event.date, 1) : event.date;
  const escape = (value: string) =>
    value
      .replace(/[\\;,]/g, (match) => `\\${match}`)
      .replace(/\r?\n|\r/g, "\\n");
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Le Venue//Booking//EN",
    "BEGIN:VEVENT",
    `UID:${event.uid}`,
    `DTSTAMP:${stamp}`,
    `DTSTART;TZID=Asia/Beirut:${at(event.date, event.start)}`,
    `DTEND;TZID=Asia/Beirut:${at(endDate, event.end)}`,
    `SUMMARY:${escape(event.title)}`,
    `DESCRIPTION:${escape(event.description)}`,
    `LOCATION:${escape(event.location)}`,
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ].join("\r\n");
}
