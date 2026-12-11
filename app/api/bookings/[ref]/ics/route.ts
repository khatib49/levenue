import { findByRef } from "@/lib/bookings";
import { buildIcs } from "@/lib/ics";
import { readData } from "@/lib/store";

export async function GET(_request: Request, context: RouteContext<"/api/bookings/[ref]/ics">) {
  const booking = await findByRef((await context.params).ref);
  if (!booking) {
    return new Response("Not found", { status: 404 });
  }
  const data = await readData();
  const slot = data.slots.find((entry) => entry.id === booking.slotId);
  const eventType = data.eventTypes.find((entry) => entry.id === booking.eventTypeId);
  const ics = buildIcs({
    uid: `${booking.ref}@levenue`,
    date: booking.date,
    start: slot?.start ?? "19:00",
    end: slot?.end ?? "23:59",
    title: `${eventType?.name.en ?? "Event"} · ${data.settings.venueName}`,
    description: `Booking ${booking.ref}`,
    location: data.settings.mapsUrl || data.settings.address.en,
  });
  return new Response(ics, {
    headers: { "content-type": "text/calendar; charset=utf-8", "content-disposition": `attachment; filename="${booking.ref}.ics"` },
  });
}
