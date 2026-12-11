import { handle, readBody } from "@/lib/api";
import { requireAdmin } from "@/lib/auth";
import { deleteBooking, updateBooking } from "@/lib/bookings";

export async function PATCH(request: Request, context: RouteContext<"/api/admin/bookings/[id]">) {
  return handle(async () => {
    await requireAdmin();
    return updateBooking((await context.params).id, await readBody(request));
  });
}

export async function DELETE(_request: Request, context: RouteContext<"/api/admin/bookings/[id]">) {
  return handle(async () => {
    await requireAdmin();
    await deleteBooking((await context.params).id);
  });
}
