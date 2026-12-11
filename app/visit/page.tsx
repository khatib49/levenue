import type { Metadata } from "next";
import { PageShell } from "@/components/page-shell";
import { VisitForm } from "@/components/visit-form";
import { readData } from "@/lib/store";

export const metadata: Metadata = { title: "Visit the venue" };

export default async function VisitPage() {
  const { settings } = await readData();
  return (
    <PageShell settings={settings} bubble>
      <VisitForm settings={settings} />
    </PageShell>
  );
}
