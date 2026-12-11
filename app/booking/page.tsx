import type { Metadata } from "next";
import { BookingLookup } from "@/components/booking/booking-lookup";
import { PageShell } from "@/components/page-shell";
import { readData } from "@/lib/store";

export const metadata: Metadata = { title: "My booking" };

export default async function BookingLookupPage() {
  const { settings } = await readData();
  return (
    <PageShell settings={settings}>
      <BookingLookup />
    </PageShell>
  );
}
