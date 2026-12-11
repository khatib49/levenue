import { isAdmin } from "@/lib/auth";
import { amountPaid, bookingTotal } from "@/lib/pricing";
import { readData } from "@/lib/store";

/** All bookings as a spreadsheet (CSV, opens in Excel and Google Sheets). */
export async function GET() {
  if (!(await isAdmin())) {
    return new Response("Please sign in", { status: 401 });
  }
  const data = await readData();
  const name = <T extends { id: string; name: { en: string } }>(items: T[], id: string) => items.find((entry) => entry.id === id)?.name.en ?? id;
  const cell = (value: unknown) => {
    let textValue = String(value ?? "");
    // Text typed by the public must never run as a spreadsheet formula.
    if (typeof value === "string" && /^[=+\-@\t\r]/.test(textValue)) {
      textValue = `'${textValue}`;
    }
    return /[",\n\r]/.test(textValue) ? `"${textValue.replace(/"/g, '""')}"` : textValue;
  };
  const header = ["Ref", "Status", "Event date", "Time", "Event", "Space", "Guests", "Package", "Name", "Partner", "Phone", "Email", "Total", "Paid", "Balance", "Source", "Created", "Customer notes", "Team notes"];
  const rows = [...data.bookings]
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((booking) => {
      const total = bookingTotal(booking);
      const paid = amountPaid(booking);
      return [
        booking.ref,
        booking.status,
        booking.date,
        name(data.slots, booking.slotId),
        name(data.eventTypes, booking.eventTypeId),
        name(data.spaces, booking.spaceId),
        booking.guests,
        booking.packageId ? name(data.packages, booking.packageId) : "",
        booking.customer.name,
        booking.customer.partnerName,
        booking.customer.phone,
        booking.customer.email,
        total,
        paid,
        total - paid,
        booking.source,
        booking.createdAt.slice(0, 10),
        booking.customer.notes,
        booking.adminNotes,
      ];
    });
  const csv = "﻿" + [header, ...rows].map((row) => row.map(cell).join(",")).join("\r\n");
  return new Response(csv, {
    headers: { "content-type": "text/csv; charset=utf-8", "content-disposition": 'attachment; filename="levenue-bookings.csv"' },
  });
}
