import { handle } from "@/lib/api";
import { requireAdmin } from "@/lib/auth";
import { removePayment } from "@/lib/bookings";

export async function DELETE(_request: Request, context: RouteContext<"/api/admin/bookings/[id]/payments/[paymentId]">) {
  return handle(async () => {
    await requireAdmin();
    const { id, paymentId } = await context.params;
    return removePayment(id, paymentId);
  });
}
