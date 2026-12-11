import { handle } from "@/lib/api";
import { requireAdmin } from "@/lib/auth";
import { AppError } from "@/lib/errors";
import { newId } from "@/lib/ids";
import { putMedia } from "@/lib/store";

const ALLOWED = ["image/jpeg", "image/png", "image/webp", "image/gif"];
const MAX_BYTES = 5 * 1024 * 1024;

/** Stores an uploaded photo (the admin page shrinks it first) and answers with its address. */
export async function POST(request: Request) {
  return handle(async () => {
    await requireAdmin();
    const form = await request.formData().catch(() => {
      throw new AppError("Expected a file upload");
    });
    const file = form.get("file");
    if (!(file instanceof File)) {
      throw new AppError("Choose a photo");
    }
    if (!ALLOWED.includes(file.type)) {
      throw new AppError("Use a JPG, PNG, WebP or GIF photo");
    }
    if (file.size > MAX_BYTES) {
      throw new AppError("The photo is larger than 5 MB");
    }
    const id = newId();
    await putMedia({ id, mime: file.type, data: Buffer.from(await file.arrayBuffer()).toString("base64") });
    return { url: `/api/media/${id}` };
  });
}
