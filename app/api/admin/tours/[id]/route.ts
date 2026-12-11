import { handle, readBody } from "@/lib/api";
import { requireAdmin } from "@/lib/auth";
import { updateTour } from "@/lib/bookings";

export async function PATCH(request: Request, context: RouteContext<"/api/admin/tours/[id]">) {
  return handle(async () => {
    await requireAdmin();
    return updateTour((await context.params).id, await readBody(request));
  });
}
