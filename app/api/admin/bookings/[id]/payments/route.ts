import { handle, readBody } from "@/lib/api";
import { requireAdmin } from "@/lib/auth";
import { addPayment } from "@/lib/bookings";

export async function POST(request: Request, context: RouteContext<"/api/admin/bookings/[id]/payments">) {
  return handle(async () => {
    await requireAdmin();
    return addPayment((await context.params).id, await readBody(request));
  });
}
