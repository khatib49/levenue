import { handle, readBody } from "@/lib/api";
import { createTour } from "@/lib/bookings";

export async function POST(request: Request) {
  return handle(async () => {
    const tour = await createTour(await readBody(request));
    return { ref: tour.ref, date: tour.date, time: tour.time };
  });
}
