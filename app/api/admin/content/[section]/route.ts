import { handle } from "@/lib/api";
import { requireAdmin } from "@/lib/auth";
import { saveSection } from "@/lib/content";

export async function PUT(request: Request, context: RouteContext<"/api/admin/content/[section]">) {
  return handle(async () => {
    await requireAdmin();
    return saveSection((await context.params).section, await request.json());
  });
}
