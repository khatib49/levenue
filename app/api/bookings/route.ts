import { handle, readBody } from "@/lib/api";
import { createBooking } from "@/lib/bookings";

export async function POST(request: Request) {
  return handle(async () => {
    const booking = await createBooking(await readBody(request), "online");
    return { ref: booking.ref };
  });
}
