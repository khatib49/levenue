import type { Metadata } from "next";
import { BookingWizard } from "@/components/booking/booking-wizard";
import { PageShell } from "@/components/page-shell";
import { publicContent } from "@/lib/bookings";
import { readData } from "@/lib/store";

export const metadata: Metadata = { title: "Book your date" };

export default async function BookPage({ searchParams }: PageProps<"/book">) {
  const params = await searchParams;
  const value = (key: string) => (typeof params[key] === "string" ? (params[key] as string) : undefined);
  const content = publicContent(await readData());
  return (
    <PageShell settings={content.settings}>
      <BookingWizard content={content} initial={{ date: value("date"), type: value("type"), space: value("space"), package: value("package") }} />
    </PageShell>
  );
}
