import { HomePage } from "@/components/home/home-page";
import { publicContent } from "@/lib/bookings";
import { readData } from "@/lib/store";

export default async function Page() {
  return <HomePage content={publicContent(await readData())} />;
}
