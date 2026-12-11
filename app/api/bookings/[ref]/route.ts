import { handle } from "@/lib/api";
import { findByRef } from "@/lib/bookings";
import { AppError } from "@/lib/errors";

export async function GET(_request: Request, context: RouteContext<"/api/bookings/[ref]">) {
  return handle(async () => {
    const booking = await findByRef((await context.params).ref);
    if (!booking) {
      throw new AppError("No booking with that reference", 404);
    }
    return booking;
  });
}
