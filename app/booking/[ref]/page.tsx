import type { Metadata } from "next";
import { BookingLookup } from "@/components/booking/booking-lookup";
import { BookingStatus } from "@/components/booking/booking-status";
import { PageShell } from "@/components/page-shell";
import { findByRef, publicContent } from "@/lib/bookings";
import { readData } from "@/lib/store";

export const metadata: Metadata = { title: "My booking", robots: { index: false } };

export default async function BookingPage({ params }: PageProps<"/booking/[ref]">) {
  const { ref } = await params;
  const data = await readData();
  const booking = await findByRef(decodeURIComponent(ref));
  return (
    <PageShell settings={data.settings} bubble>
      {booking ? <BookingStatus booking={booking} content={publicContent(data)} /> : <BookingLookup notFound />}
    </PageShell>
  );
}
