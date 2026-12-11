import { handle, readBody } from "@/lib/api";
import { requireAdmin } from "@/lib/auth";
import { createBooking } from "@/lib/bookings";

export async function POST(request: Request) {
  return handle(async () => {
    await requireAdmin();
    return createBooking(await readBody(request), "admin");
  });
}
