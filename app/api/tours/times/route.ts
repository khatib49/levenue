import { handle } from "@/lib/api";
import { freeTourTimes } from "@/lib/bookings";
import { readData } from "@/lib/store";

export async function GET(request: Request) {
  return handle(async () => {
    const date = new URL(request.url).searchParams.get("date") ?? "";
    return { times: freeTourTimes(await readData(), date) };
  });
}
